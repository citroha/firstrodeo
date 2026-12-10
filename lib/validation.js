import {safeVisit} from '../public/enquiry-attribution.mjs';
export const services=['Not sure yet — start with an audit','Web development','SEO','Social media marketing','Lead generation','All four'];
export function validate(input,now=Date.now()){
  const clean=(key,max,required=false)=>{if(input[key]!==undefined&&typeof input[key]!=='string')throw new Error(`Invalid ${key}.`);const value=(input[key]||'').trim();if((required&&!value)||value.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value))throw new Error(`Please check your ${key}.`);return value;};
  const name=clean('name',100,true),business=clean('business',160,true),email=clean('email',254,true).toLowerCase(),phone=clean('phone',40),service=clean('service',80,true),message=clean('message',4000);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Please enter a valid email address.');
  if(!services.includes(service))throw new Error('Please choose a service.');
  if(phone&&!/^[+\d\s().-]{5,40}$/.test(phone))throw new Error('Please check your phone number.');
  if(!/^\d{13}_[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(input.requestId||''))throw new Error('Please refresh the page and try again.');
  const started=Number(input.requestId.split('_')[0]);if(started>now+300000||started<now-86400000)throw new Error('Please refresh the page and try again.');
  return {name,business,email,phone,service,message,requestId:input.requestId,attribution:safeVisit(input.attribution)};
}
export function pathname(requestId){const [time,id]=requestId.split('_');return `enquiries/${String(9999999999999-Number(time)).padStart(13,'0')}-${id}.json`;}
