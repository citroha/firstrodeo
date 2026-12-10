import {authenticated,clientKey,json,payload,sameOrigin} from '../lib/security.js';
import {validate,pathname} from '../lib/validation.js';
import {read,save,inbox,rateLimit,fingerprint,stripRecord} from '../lib/store.js';
function receipt(record){return {ok:true,id:record.id,attribution:record.attribution||{landingPage:'Unknown',source:'Unknown'}};}
export default async function handler(req,res){
  try{
    if(req.method==='GET'){
      if(!authenticated(req))return json(res,401,{error:'Please sign in.'});
      const cursor=typeof req.query.cursor==='string'?req.query.cursor:undefined;if(cursor&&cursor.length>2048)return json(res,400,{error:'Invalid page.'});
      return json(res,200,await inbox(cursor));
    }
    if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return json(res,405,{error:'Method not allowed.'});}
    if(!sameOrigin(req))return json(res,403,{error:'Please submit using the website form.'});
    let input,data;try{input=payload(req);if(input.website_url)return json(res,400,{error:'Unable to accept this submission.'});data=validate(input);}catch(error){return json(res,400,{error:error.message});}
    const existing=await read(pathname(data.requestId));
    if(existing){if(fingerprint(stripRecord(existing.data))!==fingerprint(stripRecord(data)))return json(res,409,{error:'Please refresh the form before sending a new enquiry.'});return json(res,200,receipt(existing.data));}
    if(!await rateLimit(clientKey(req),'enquiry',5)){res.setHeader('Retry-After','3600');return json(res,429,{error:'Too many enquiries from this connection. Please try again in an hour.'});}
    const record=await save(data);return json(res,201,receipt(record));
  }catch(error){console.error('Enquiry operation failed:',error.name);return json(res,503,{error:'We could not save your enquiry right now. Your details are still in the form; please try again.'});}
}
