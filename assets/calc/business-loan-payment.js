(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./finance'));else{root.MMMBusinessLoan=factory(root.MMMCalc);root.MMMBusinessLoan.bind(root.document);}})(typeof window!=='undefined'?window:this,function(F){
'use strict';
function parse(raw){if(typeof raw==='number')return Number.isFinite(raw)?raw:NaN;if(typeof raw!=='string'||!(/^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/).test(raw.trim()))return NaN;return Number(raw.trim().replace(/,/g,''));}
function calculate(input){input=input||{};var p=parse(input.amount),r=parse(input.rate),n=parse(input.term),errors={};
if(!Number.isFinite(p)||p<1||p>100000000)errors.amount='Enter principal from $1 to $100,000,000.';
if(!Number.isFinite(r)||r<0||r>100)errors.rate='Enter an annual fixed interest rate from 0% to 100%.';
if(!Number.isInteger(n)||n<1||n>480)errors.term='Enter a whole number of months from 1 to 480.';
if(Object.keys(errors).length)return{ok:false,errors:errors};
var monthly=F.amortizingPayment(p,r,n),i=r/1200;
if(i>0&&r<0.0001)monthly=p*i/-Math.expm1(-n*Math.log1p(i));
var total=monthly*n;return{ok:true,monthlyPayment:monthly,totalPayments:total,totalInterest:Math.max(0,total-p)};}
function money(n){return Number.isFinite(n)?n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}):'–';}
function bind(doc){if(!doc)return;var el=doc.getElementById('business-loan-calc');if(!el||el.getAttribute('data-calculator-bound')==='true')return;el.setAttribute('data-calculator-bound','true');
var keys=['amount','rate','term'],get=function(k){return doc.getElementById('bl-'+k);};
function update(){var values={};keys.forEach(function(k){values[k]=get(k).value;});var result=calculate(values);
keys.forEach(function(k){var err=result.ok?'':result.errors[k]||'';get(k+'-err').textContent=err;get(k).setAttribute('aria-invalid',err?'true':'false');get(k).closest('.input').classList.toggle('is-invalid',!!err);});
[['payment','monthlyPayment'],['total','totalPayments'],['interest','totalInterest']].forEach(function(pair){get(pair[0]).textContent=result.ok?money(result[pair[1]]):'–';});
get('note').textContent=result.ok?'Monthly installments; fees excluded.':'Check the highlighted fields to see an estimate.';}
el.addEventListener('input',update);el.addEventListener('change',update);get('reset').addEventListener('click',function(){['60,000','12','24'].forEach(function(v,i){get(keys[i]).value=v;});update();});update();return update;}
return{calculate:calculate,money:money,bind:bind};});
