import test from 'node:test';import assert from 'node:assert/strict';
import {enc,sign,verifySignature,ipAllowed,checkoutFields,money} from '../worker/payfast.js';
test('urlencode matches PHP style',()=>{assert.equal(enc("a b!'()*~&"),'a+b%21%27%28%29%2A%7E%26')});
test('signature is deterministic md5 and ignores signature field',()=>{const e=[['a','1'],['b','x y']];const s=sign(e,'pass');assert.match(s,/^[0-9a-f]{32}$/);assert.equal(s,sign([...e,['signature','zzz']],'pass'))});
test('ITN verification accepts valid and rejects tampering',()=>{const e=[['m_payment_id','o1'],['amount_gross','100.00'],['payment_status','COMPLETE']];const ok=[...e,['signature',sign(e,'pp')]];assert.ok(verifySignature(ok,'pp'));assert.ok(!verifySignature(ok.map(([k,v])=>k==='amount_gross'?[k,'1.00']:[k,v]),'pp'));assert.ok(!verifySignature(ok,'wrong'))});
test('ip allow list',()=>{assert.ok(ipAllowed('197.97.145.150'));assert.ok(!ipAllowed('8.8.8.8'));assert.ok(!ipAllowed('not-an-ip'))});
test('checkout fields skip blanks, are signed and in order',()=>{const f=checkoutFields({env:{PAYFAST_MERCHANT_ID:'1',PAYFAST_MERCHANT_KEY:'k',PAYFAST_PASSPHRASE:'p',SITE_URL:'https://s',API_URL:'https://a'},pkg:{name:'Business',monthlyCents:34900},billingDate:'2027-01-09',order:{id:'o1',checkoutRef:'r',dueTodayCents:284900,customer:{firstName:'A',lastName:'B',email:'a@b.co'}}});
 const m=Object.fromEntries(f);assert.equal(m.amount,'2849.00');assert.equal(m.recurring_amount,'349.00');assert.equal(f.at(-1)[0],'signature');assert.equal(m.signature,sign(f,'p',true));assert.equal(money(19900),'199.00')});
