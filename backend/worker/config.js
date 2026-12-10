// SERVER-SIDE source of truth for prices (keep in sync with js/config.js). Never trust prices sent by the browser.
export const PACKAGES={
 starter:{name:'Starter',setupCents:79900,monthlyCents:19900,pages:5,edits:1,mailboxes:1},
 business:{name:'Business',setupCents:119900,monthlyCents:39900,pages:8,edits:3,mailboxes:2},
 professional:{name:'Professional',setupCents:169900,monthlyCents:69900,pages:12,edits:6,mailboxes:5}};
export const PAYFAST_HOSTS={live:'www.payfast.co.za',sandbox:'sandbox.payfast.co.za'};
// PayFast source IP ranges: CONFIRM against current PayFast documentation before go-live.
export const PAYFAST_CIDRS=['197.97.145.144/28','41.74.179.192/27','102.216.36.0/28','102.216.36.128/28','144.126.193.139/32'];
export const POLICY={retryDays:[1,3,7],graceDays:14,retainDays:90};
