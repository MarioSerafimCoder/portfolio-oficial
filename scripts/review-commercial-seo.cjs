const fs=require('node:fs');const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base=process.env.REVIEW_BASE_URL || 'http://127.0.0.1:3013';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const results=[];const paths=['/','/contato','/servicos/identidade-visual','/servicos/design-editorial','/projetos/eduardo-noronha','/projetos/amanda-araujo','/projetos/rooftop','/blog/o-novo-logo-da-caixa-e-a-pressa-de-ter-razao','/en','/en/contact'];
 if(!process.argv.includes('--events-only'))for(const size of ['desktop','mobile'])for(const path of paths){
  const context=await browser.newContext({viewport:size==='desktop'?{width:1440,height:1000}:{width:390,height:844},reducedMotion:'reduce'});
  await context.route(/https:\/\/(?:[^/]*google[^/]*|plausible.io|buttondown.com)\//,r=>r.abort());
  await context.addInitScript(()=>localStorage.setItem('ms-privacy-consent-v1',JSON.stringify({essential:true,analytics:false,consentGiven:true,updatedAt:new Date().toISOString()})));
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto(base+path,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(500);
  await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'});const axe=await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
  const info=await page.evaluate(()=>({title:document.title,h1:[...document.querySelectorAll('h1')].map(e=>e.textContent),overflow:document.documentElement.scrollWidth>innerWidth,canonical:document.querySelector('[rel=canonical]')?.href,robots:document.querySelector('[name=robots]')?.content,lang:document.documentElement.lang,brokenImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)}));
  for(let y=0;y<await page.evaluate(()=>document.body.scrollHeight);y+=600){await page.evaluate(y=>window.scrollTo(0,y),y);await page.waitForTimeout(50)}
  await page.waitForTimeout(500);await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(300);
  const name=(path==='/'?'home':path.slice(1).replaceAll('/','-'))+'-'+size;
  await page.screenshot({path:`docs/seo-fase3/${name}.png`,fullPage:true});
  results.push({path,size,status:response.status(),...info,errors,violations:axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});
  console.log(name,JSON.stringify(results.at(-1)));fs.writeFileSync('docs/seo-fase3/visual-accessibility.json',JSON.stringify(results,null,2));await context.close();
 }
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await context.route('https://www.googletagmanager.com/**',r=>r.fulfill({contentType:'application/javascript',body:''}));
 await context.route(/https:\/\/[^/]*google-analytics.com\//,r=>r.abort());
 await context.addInitScript(()=>{localStorage.setItem('ms-privacy-consent-v1',JSON.stringify({essential:true,analytics:true,consentGiven:true,updatedAt:new Date().toISOString()}));window.__events=[];window.addEventListener('portfolio:analytics',e=>{window.__events.push(e.detail);const history=JSON.parse(sessionStorage.getItem('__auditEvents')||'[]');history.push(e.detail);sessionStorage.setItem('__auditEvents',JSON.stringify(history));});});
 let responseStatus='sent', posts=0;
 await context.route('https://script.google.com/**',async r=>{posts++;const token=new URLSearchParams(r.request().postData()).get('token');const msg={source:'mario-portfolio-contact',token,status:responseStatus};await r.fulfill({contentType:'text/html',body:`<script>setTimeout(()=>{window.top.postMessage(${JSON.stringify(msg)},'*');window.top.postMessage(${JSON.stringify(msg)},'*')},100)</script>`});});
 const page=await context.newPage();await page.goto(base+'/servicos/identidade-visual');await page.waitForTimeout(700);
 assert.equal((await page.evaluate(()=>window.__events)).filter(e=>e.event==='service_view').length,1);
 await page.getByRole('link',{name:'Conversar sobre minha identidade visual ↗',exact:true}).click();
 await page.getByRole('button',{name:/^Continuar/}).click();
 await page.getByRole('textbox',{name:'Nome',exact:true}).fill('Private Tester');await page.getByRole('textbox',{name:'E-mail',exact:true}).fill('private@example.test');
 await page.getByLabel('Prazo pretendido opcional').fill('Private deadline');await page.getByLabel('Orçamento aproximado opcional').fill('Private budget');
 await page.getByRole('button',{name:'Enviar solicitação ↗'}).click();await page.getByRole('heading',{name:'Sua mensagem chegou.'}).waitFor();
 const events=await page.evaluate(()=>window.__events);assert.equal(events.filter(e=>e.event==='generate_lead').length,1);assert.equal(events.filter(e=>e.event==='form_start').length,1);
 assert.ok(!JSON.stringify(events).includes('Private'));assert.ok(!JSON.stringify(events).includes('@example'));assert.equal(posts,1);
 const dataLayer=await page.evaluate(()=>window.dataLayer.map(a=>Array.from(a)));assert.ok(!JSON.stringify(dataLayer).includes('private@'));assert.ok(dataLayer.filter(a=>a[0]==='event'&&a[1]==='generate_lead').length===1);
 responseStatus='invalid';await page.goto(base+'/contato');await page.getByRole('radio',{name:/Design editorial/}).focus();await page.keyboard.press('Space');await page.getByRole('button',{name:/^Continuar/}).click();await page.getByRole('textbox',{name:'Nome',exact:true}).fill('Private Tester');await page.getByRole('textbox',{name:'E-mail',exact:true}).fill('private@example.test');await page.getByRole('button',{name:'Enviar solicitação ↗'}).click();await page.getByRole('status').filter({hasText:'Não foi possível enviar'}).waitFor();assert.equal((await page.evaluate(()=>window.__events)).filter(e=>e.event==='generate_lead').length,0);
 await page.goto(base+'/blog/o-novo-logo-da-caixa-e-a-pressa-de-ter-razao');await page.waitForTimeout(700);await page.getByRole('link',{name:'um projeto de identidade visual ↗'}).click();
 const all=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('__auditEvents')||'[]'));assert.equal(all.filter(e=>e.event==='blog_to_service').length,1);
 fs.writeFileSync('docs/seo-fase3/contact-analytics-validation.json',JSON.stringify({transport:'intercepted; no emails or GA requests sent',checks:['service_view once','contact CTA context','form_start once','confirmed success once for repeated receipts','error without lead','blog_to_service once','no visitor fields in events or dataLayer'],events,dataLayer},null,2));
 await context.close();await browser.close();
})();
