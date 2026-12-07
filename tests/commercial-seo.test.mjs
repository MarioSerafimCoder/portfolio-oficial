import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {webcrypto} from 'node:crypto';
import {deliveryPayload,briefingText} from '../src/lib/contact.mjs';

function load(file, globals={}, imports={}) {
 const module={exports:{}};
 const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const context={module,exports:module.exports,require:name=>{if(imports[name])return imports[name];throw new Error(name)},URL,TextEncoder,Uint8Array,crypto:webcrypto,Date,Set,...globals};
 vm.runInNewContext(code,context);return module.exports;
}
function storage(){const map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),map};}

test('receipt requires a pending random token, a Google origin and a foreign frame',()=>{
 const window={}, frame={contentWindow:{}}, source={};
 const {trustedContactReceipt}=load('src/lib/lead-receipt.ts',{window},{'@/lib/analytics':{trackEvent(){}}});
 const event={origin:'https://n-abc.googleusercontent.com',source,data:{source:'mario-portfolio-contact',token:'pending-token',status:'sent'}};
 assert.equal(trustedContactReceipt(event,frame,'pending-token'),true);
 for(const changed of [{origin:'https://googleusercontent.com.attacker.test'},{data:{...event.data,token:'wrong'}},{source:window},{source:null}]) assert.equal(trustedContactReceipt({...event,...changed},frame,'pending-token'),false);
 assert.equal(trustedContactReceipt(event,frame,''),false);
});

test('confirmed leads deduplicate repeated receipts and remounts without sending an identifier',async()=>{
 const events=[],sessionStorage=storage();
 const api=load('src/lib/lead-receipt.ts',{sessionStorage},{'@/lib/analytics':{trackEvent:(...args)=>events.push(args)}});
 const key=JSON.stringify({email:'private@example.test',description:'private context'});
 const id=await api.contactRequestId(key);assert.equal(await api.contactRequestId(key),id);
 const fallback=new Set();api.trackConfirmedLead(id,fallback);api.trackConfirmedLead(id,fallback);api.trackConfirmedLead(id,new Set());
 assert.equal(events.length,1);assert.equal(events[0][0],'generate_lead');assert.equal(JSON.stringify(events[0][1]),JSON.stringify({form_id:'contact'}));
 assert.ok(!JSON.stringify([...sessionStorage.map]).includes('private'));
});

test('analytics refuses all collectors when consent is denied or storage fails',()=>{
 let calls=0,allowed=false;
 const window={dispatchEvent(){calls++},plausible(){calls++},gtag(){calls++}};
 const context={window,localStorage:{getItem:()=>allowed?'yes':'no'},CustomEvent:class{}};
 const api=load('src/lib/analytics.ts',context,{'@/lib/privacy-consent':{PRIVACY_CONSENT_KEY:'consent',parsePrivacyConsent:v=>({analytics:v==='yes'})}});
 api.trackEvent('generate_lead');assert.equal(calls,0);allowed=true;api.trackEvent('service_view',{service:'identidade-visual'});assert.equal(calls,3);
 const locked=load('src/lib/analytics.ts',{...context,localStorage:{getItem(){throw new Error('blocked')}}},{'@/lib/privacy-consent':{PRIVACY_CONSENT_KEY:'consent',parsePrivacyConsent(){}}});
 locked.trackEvent('generate_lead');assert.equal(calls,3);
});

test('editorial requests keep their real scope and deadline in the existing backend contract',()=>{
 const data={name:'Test',email:'test@example.test',type:'Design editorial, catálogo ou apresentação',description:'A product catalogue.',deadline:'April',budget:'To discuss'};
 const payload=deliveryPayload(data,'https://marioserafim.com.br/contato');
 assert.equal(payload.type,'Quero entender as possibilidades');
 assert.match(payload.description,/Solicitação: Design editorial, catálogo ou apresentação/);assert.match(payload.description,/Prazo pretendido: April/);
 assert.match(briefingText(data,'en'),/Preferred deadline: April/);assert.match(briefingText(data,'en'),/Editorial design, catalogue or presentation/);
});

test('approved commercial services are released; P2 and Amazonita stay excluded',()=>{
 const api=load('src/content/commercial-services.ts');assert.equal(api.commercialSeoApproved,true);
 assert.equal(Object.keys(api.commercialServices).length,2);assert.ok(!fs.existsSync('src/app/(pt)/servicos/direcao-de-arte/page.tsx'));
 assert.equal(JSON.stringify(api.serviceForProject('rooftop')),JSON.stringify(['identidade-visual','design-editorial']));
 assert.equal(api.serviceForProject('amazonita').length,0);
});

test('full optional context stays within the deployed description limit',()=>{
 const payload=deliveryPayload({name:'Test',email:'test@example.test',type:'Design editorial, catálogo ou apresentação',description:'á'.repeat(750),industry:'x'.repeat(100),budget:'x'.repeat(80),deadline:'x'.repeat(80),whatsapp:'1'.repeat(25)},'https://marioserafim.com.br/contato');
 assert.ok(payload.description.length<=1200);assert.match(payload.description,/Origem: https:\/\/marioserafim.com.br\/contato/);assert.match(payload.description,/Prazo pretendido:/);
});
