import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const base=process.env.STAGING_URL || 'http://localhost:4173';
const routes=['/','/services','/iphone-repair','/samsung-repair','/tablet-repair','/computer-repair','/playstation-5-repair','/phone-repair','/products','/about','/contact','/repair-quote','/faq','/privacy','/terms'];
const viewports=[[1920,1080],[1440,900],[1366,768],[768,1024],[390,844],[360,800]];
await fs.mkdir('screenshots/visual-qa',{recursive:true});
const browser=await chromium.launch({headless:true});
const failures=[];
for(const [width,height] of viewports){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1});
 const page=await context.newPage();
 for(const route of routes){
  const response=await page.goto(base+route,{waitUntil:'networkidle',timeout:30000}).catch(()=>null);
  const status=response?.status()||0;
  const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,broken:Array.from(document.images).filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src),h1:document.querySelectorAll('h1').length,nav:!!document.querySelector('.site-header'),footer:!!document.querySelector('footer'),css:Array.from(document.styleSheets).some(s=>s.href&&s.href.includes('/styles.css'))}));
  if(status!==200) failures.push(`${width} ${route}: HTTP ${status}`);
  if(result.overflow) failures.push(`${width} ${route}: horizontal overflow`);
  if(result.broken.length) failures.push(`${width} ${route}: broken images ${result.broken.join(', ')}`);
  if(!result.h1||!result.nav||!result.footer) failures.push(`${width} ${route}: missing h1/nav/footer`);
  if(!result.css) failures.push(`${width} ${route}: stylesheet not loaded`);
  if(width===1920||width===1440||width===390||width===360){
   const name=route==='/'?'home':route.slice(1);
   await page.screenshot({path:`screenshots/visual-qa/${name}-${width}-${height}${route==='/'?'-viewport':''}.png`,fullPage:route!=='/'});
  }
 }
 await context.close();
}
await browser.close();
if(failures.length){console.error(failures.join('\n'));process.exit(1)}
console.log('Visual QA passed across 15 routes at 6 viewport sizes.');
