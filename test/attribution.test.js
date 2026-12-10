import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {captureVisit,safeVisit} from '../public/enquiry-attribution.mjs';
import {validate} from '../lib/validation.js';

const base='https://www.citroha.com',path='/work/chetna-dental-centre';
function memory(){const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};}
test('the original Google landing page survives navigation to the homepage form',()=>{
  const store=memory();
  const first=captureVisit(base+path+'?visitor=private#example','https://www.google.co.in/search?q=private',store);
  assert.deepEqual(first,{source:'Google organic',landingPage:path});
  assert.deepEqual(captureVisit(base+'/#contact',base+path,store),first);
  assert.deepEqual(JSON.parse(store.getItem('citroha.enquiry.visit.v1')),first);
});
test('campaign signals and common referrers produce bounded labels',()=>{
  for(const [query,ref,expected] of [
    ['?utm_medium=email','','Email'],['?utm_medium=paid_social&gclid=123','','Paid social'],
    ['?gclid=123','https://www.google.com','Other paid'],['?utm_medium=cpc','','Paid search'],
    ['','https://www.bing.com','Other organic search'],['','https://www.linkedin.com','Social'],
    ['','https://example.org/private','Referral'],['','','Direct / unavailable']]){
      assert.equal(captureVisit(base+'/'+query,ref,memory()).source,expected);
    }
});
test('unavailable storage and old clients do not block a submission',()=>{
  const blocked={getItem(){throw Error()},setItem(){throw Error()}};
  assert.deepEqual(captureVisit(base+'/',base+path,blocked),{source:'Unknown',landingPage:'Unknown'});
  assert.deepEqual(safeVisit(null),{source:'Unknown',landingPage:'Unknown'});
});
test('API validation ignores unapproved attribution values and incidental data',()=>{
  const data={name:'Test',business:'QA',email:'test@example.invalid',service:'Web development',requestId:Date.now()+'_'+randomUUID()};
  const checked=validate({...data,attribution:{source:'private@example.invalid',landingPage:'/private?q=x',rawReferrer:'sensitive'}});
  assert.deepEqual(checked.attribution,{source:'Unknown',landingPage:'Unknown'});
  assert.deepEqual(validate(data).attribution,checked.attribution);
  assert.throws(()=>validate({...data,email:''}));
});
