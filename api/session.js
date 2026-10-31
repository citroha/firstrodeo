import {authenticated,clientKey,equal,json,payload,sameOrigin,secret,session} from '../lib/security.js';
import {rateLimit} from '../lib/store.js';
export default async function handler(req,res){try{
  if(req.method==='GET')return json(res,authenticated(req)?200:401,{authenticated:authenticated(req)});
  if(!['POST','DELETE'].includes(req.method)){res.setHeader('Allow','GET, POST, DELETE');return json(res,405,{error:'Method not allowed.'});}
  if(!sameOrigin(req))return json(res,403,{error:'Please sign in on this website.'});
  if(req.method==='DELETE'){res.setHeader('Set-Cookie','__Host-citroha_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0');return json(res,200,{ok:true});}
  let input;try{input=payload(req,2048);}catch{return json(res,400,{error:'Invalid request.'});}
  if(typeof input.password!=='string'||input.password.length>256)return json(res,400,{error:'Enter your inbox password.'});
  if(!await rateLimit(clientKey(req),'login',15))return json(res,429,{error:'Too many sign-in attempts. Try again in an hour.'});
  if(!equal(input.password,secret()))return json(res,401,{error:'That password is not correct.'});
  res.setHeader('Set-Cookie',`__Host-citroha_session=${session()}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=43200`);return json(res,200,{ok:true});
}catch(error){console.error('Inbox sign-in failed:',error.name);return json(res,503,{error:'The inbox is temporarily unavailable. Please try again.'});}}
