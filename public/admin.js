const $=id=>document.getElementById(id);let records=[],cursor=null,busy=false;
function showLogin(){records=[];cursor=null;$('enquiry-list').replaceChildren();$('tracking-report').replaceChildren();$('tracking-total').textContent='';$('login-panel').hidden=false;$('inbox-panel').hidden=true;$('logout').hidden=true;}
async function request(path,options={}){const response=await fetch(path,{credentials:'same-origin',cache:'no-store',...options});let data;try{data=await response.json();}catch{throw new Error('The inbox did not respond. Please try again.');}if(response.status===401&&path!=='/api/session'){showLogin();throw new Error('Your session expired. Please sign in again.');}if(!response.ok)throw new Error(data.error||'Unable to load enquiries. Please try again.');return data;}
function element(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;}
function render(){renderTracking();const term=$('search').value.trim().toLowerCase();const filtered=records.filter(r=>[r.name,r.business,r.email,r.phone,r.service,r.message].join(' ').toLowerCase().includes(term));$('count').textContent=`${records.length} ${records.length===1?'enquiry':'enquiries'} loaded${cursor?' · more available':''}`;$('enquiry-list').replaceChildren();$('export').disabled=records.length===0;
  if(!filtered.length){$('enquiry-list').append(element('div','empty',records.length?'No matching enquiries.':'No enquiries yet. New submissions will appear here.'));return;}
  for(const record of filtered){const card=element('details','enquiry'),summary=element('summary'),identity=element('div');identity.append(element('span','lead-name',(record.isTest?'[Test] ':'')+record.name),element('span','lead-business',record.business));const meta=element('div','lead-meta');meta.append(element('span','lead-service',record.service),element('span','',new Date(record.createdAt).toLocaleString()));summary.append(identity,meta);const body=element('div','lead-body'),contact=element('div','contact-row'),email=element('a','',record.email);email.href=`mailto:${encodeURIComponent(record.email)}`;contact.append(email);if(record.phone){const phone=element('span','',record.phone);contact.append(phone);}body.append(contact,element('p','lead-attribution', (record.attribution?.source||'Unknown')+' · First page: '+(record.attribution?.landingPage||'Unknown')),element('p','lead-message',record.message||'No additional message.'),element('span','lead-id',`Reference: ${record.id}`));card.append(summary,body);$('enquiry-list').append(card);}
}
async function load(reset=false){if(busy)return;busy=true;$('refresh').disabled=true;$('load-more').disabled=true;$('inbox-status').textContent='Loading…';try{const page=await request('/api/enquiries'+(!reset&&cursor?'?cursor='+encodeURIComponent(cursor):''));if(reset)records=[];const seen=new Set(records.map(r=>r.id));records.push(...page.enquiries.filter(r=>!seen.has(r.id)));records.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));cursor=page.cursor;$('load-more').hidden=!cursor;render();$('inbox-status').textContent='';}catch(error){$('inbox-status').textContent=error.message;$('login-status').textContent=error.message;}finally{busy=false;$('refresh').disabled=false;$('load-more').disabled=false;}}
async function openInbox(){$('login-panel').hidden=true;$('inbox-panel').hidden=false;$('logout').hidden=false;$('password').value='';await load(true);}
$('login-form').addEventListener('submit',async event=>{event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;$('login-status').textContent='Signing in…';try{await request('/api/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:$('password').value})});$('login-status').textContent='';await openInbox();}catch(error){$('login-status').textContent=error.message;}finally{button.disabled=false;}});
$('logout').addEventListener('click',async()=>{try{await request('/api/session',{method:'DELETE'});showLogin();$('login-status').textContent='Signed out.';}catch(error){$('inbox-status').textContent=error.message;}});
$('refresh').addEventListener('click',()=>load(true));$('load-more').addEventListener('click',()=>load());$('search').addEventListener('input',render);
function csv(value){let text=String(value??'');if(/^[\s]*[=+\-@]/.test(text)||/^[\t\r\n]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"';}
function trackingRows() {
  const groups=new Map();
  for(const r of records){
    if(r.isTest)continue;
    const source=r.attribution?.source||'Unknown',page=r.attribution?.landingPage||'Unknown';
    const key=JSON.stringify([source,page]);
    if(!groups.has(key))groups.set(key,[source,page,0]);
    groups.get(key)[2]++;
  }
  return [...groups.values()].sort((a,b)=>b[2]-a[2]||a[0].localeCompare(b[0])||a[1].localeCompare(b[1]));
}
function renderTracking(){
  const rows=trackingRows(),total=rows.reduce((n,r)=>n+r[2],0),target=$('tracking-report');
  $('tracking-total').textContent=total+' confirmed '+(total===1?'enquiry':'enquiries')+' in loaded records';
  $('tracking-export').disabled=!rows.length;target.replaceChildren();
  if(!rows.length)return;
  const table=element('table'),header=table.createTHead().insertRow();
  for(const title of ['Traffic source','First page','Enquiries']){const th=element('th','',title);th.scope='col';header.append(th);}
  const body=table.createTBody();
  for(const row of rows){const tr=body.insertRow();for(const value of row)tr.insertCell().textContent=value;}
  target.append(table);
}
$('tracking-export').addEventListener('click',()=>{
  const lines=[['Traffic source','First page','Confirmed enquiries'],...trackingRows()].map(r=>r.map(csv).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\ufeff'+lines],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='citroha-enquiry-tracking.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
$('export').addEventListener('click',()=>{const keys=['createdAt','name','business','email','phone','service','message','id','landingPage','source','isTest'];const lines=[keys,...records.map(r=>keys.map(k=>k==='landingPage'||k==='source'?(r.attribution?.[k]||'Unknown'):k==='isTest'?!!r.isTest:r[k]))].map(row=>row.map(csv).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff'+lines],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download=`citroha-enquiries-${new Date().toISOString().slice(0,10)}.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
fetch('/api/session',{cache:'no-store',credentials:'same-origin'}).then(response=>response.ok?openInbox():showLogin()).catch(()=>{$('login-status').textContent='Unable to reach the inbox. Please check your connection.';});
