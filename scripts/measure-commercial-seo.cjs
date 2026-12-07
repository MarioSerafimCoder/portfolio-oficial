const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async()=>{
 const phase=process.argv[2], base=process.argv[3]||'http://127.0.0.1:3003';
 const paths=['/','/contato','/projetos/eduardo-noronha','/projetos/amanda-araujo','/projetos/rooftop','/blog/o-novo-logo-da-caixa-e-a-pressa-de-ter-razao','/en','/en/contact'];
 if(phase==='after')paths.push('/servicos/identidade-visual','/servicos/design-editorial');
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const results=[];
 for(const path of paths)for(let run=1;run<=3;run++){
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const page=await context.newPage();
  await page.route(/google|plausible|buttondown|wa.me/,r=>r.abort());
  const cdp=await context.newCDPSession(page);
  await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750});
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await page.addInitScript(()=>{window.__perf={lcp:0,cls:0,tbt:0};new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__perf.lcp=e.startTime)).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.__perf.cls+=e.value})).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__perf.tbt+=Math.max(0,e.duration-50))).observe({type:'longtask',buffered:true})});
  const response=await page.goto(base+path,{waitUntil:'load',timeout:90000});await page.waitForTimeout(6000);
  const metrics=await page.evaluate(()=>({...window.__perf,transfer:performance.getEntriesByType('resource').reduce((s,e)=>s+e.transferSize,0),js:performance.getEntriesByType('resource').filter(e=>e.initiatorType==='script').reduce((s,e)=>s+e.transferSize,0),overflow:document.documentElement.scrollWidth>innerWidth}));
  results.push({phase,path,run,status:response.status(),...metrics});fs.writeFileSync(`docs/seo-fase3/performance-${phase}.json`,JSON.stringify(results,null,2));console.log(phase,path,run,JSON.stringify(metrics));await context.close();
 }
 await browser.close();
})();
