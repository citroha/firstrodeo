import {createHmac,createHash,randomBytes,timingSafeEqual} from 'node:crypto';
export function secret(){const value=process.env.ENQUIRY_ADMIN_SECRET;if(!value||value.length<32)throw new Error('Inbox access is not configured');return value;}
export function equal(a,b){return timingSafeEqual(createHash('sha256').update(String(a)).digest(),createHash('sha256').update(String(b)).digest());}
export function sign(value){return createHmac('sha256',secret()).update(value).digest('base64url');}
export function session(now=Date.now()){const value=`${now+12*60*60*1000}.${randomBytes(18).toString('base64url')}`;return `${value}.${sign(value)}`;}
export function authenticated(req,now=Date.now()){
  const raw=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('__Host-citroha_session='))?.split('=').slice(1).join('=');
  if(!raw)return false;const [expires,nonce,signature,...extra]=raw.split('.');
  return !extra.length&&/^\d{13}$/.test(expires)&&Number(expires)>now&&Number(expires)<=now+12*60*60*1000&&/^[\w-]{24}$/.test(nonce||'')&&equal(signature,sign(`${expires}.${nonce}`));
}
export function sameOrigin(req){try{return new URL(req.headers.origin).host===req.headers.host&&new URL(req.headers.origin).protocol==='https:';}catch{return false;}}
export function json(res,status,value){res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');return res.status(status).json(value);}
export function payload(req,limit=16384){if(!String(req.headers['content-type']||'').startsWith('application/json'))throw new Error('Send JSON data.');if(Number(req.headers['content-length']||0)>limit)throw new Error('The message is too long.');const value=typeof req.body==='string'?JSON.parse(req.body):req.body;if(!value||Array.isArray(value)||typeof value!=='object'||Buffer.byteLength(JSON.stringify(value))>limit)throw new Error('Invalid request.');return value;}
export function clientKey(req){const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();return sign(`rate:${ip}`).slice(0,28);}
