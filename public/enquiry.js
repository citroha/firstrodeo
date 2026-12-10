import {visit} from './enquiry-attribution.mjs';
const form=document.querySelector('#leadForm'),status=document.querySelector('#formStatus');
let requestId=`${Date.now()}_${crypto.randomUUID()}`;
form.addEventListener('submit',async event=>{
  event.preventDefault();if(!form.reportValidity())return;
  const button=form.querySelector('button[type="submit"]');if(button.disabled)return;
  button.disabled=true;form.setAttribute('aria-busy','true');status.className='form-status';status.textContent='Saving your enquiry…';
  try{
    const data=Object.fromEntries(new FormData(form));data.requestId=requestId;data.attribution=visit;
    const response=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(25000)});
    const result=await response.json();if(!response.ok||!result.ok)throw new Error(result.error||'We could not save your enquiry. Please try again.');
    form.reset();requestId=`${Date.now()}_${crypto.randomUUID()}`;status.className='form-status ok';status.textContent='Thanks — your enquiry has been received. The CitRoha team will get back to you using the details you provided.';
  }catch(error){status.className='form-status err';status.textContent=['TimeoutError','TypeError'].includes(error.name)?'The connection was interrupted. Your details are still here; please try again.':error.message;}
  finally{button.disabled=false;form.removeAttribute('aria-busy');}
});
