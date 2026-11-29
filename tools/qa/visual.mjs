import {createRequire} from 'node:module';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PHOTOLENS_PLAYWRIGHT||'@playwright/test');
const output=resolve('qa-out/visual');mkdirSync(output,{recursive:true});
const base=process.env.PHOTOLENS_QA_URL||'http://127.0.0.1:5173/PhotoLens/dev/qa/';
const browser=await chromium.launch({headless:true,...(process.env.PHOTOLENS_BROWSER?{channel:process.env.PHOTOLENS_BROWSER}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1280,height:1000},deviceScaleFactor:1});
const errors=[];page.on('pageerror',error=>errors.push(error.message));
async function capture(name,params={},selector='#stage'){
 await page.goto(base+'?'+new URLSearchParams(params));
 await page.locator('body[data-ready="true"]').waitFor({timeout:120000});
 await page.locator(selector).screenshot({path:resolve(output,name+'.png'),animations:'disabled',timeout:120000});
 return {name,file:resolve(output,name+'.png')};
}
async function sheet(name,captures,columns=3){
 const tab=await browser.newPage({viewport:{width:columns*330,height:1000},deviceScaleFactor:1});
 await tab.setContent('<style>body{margin:0;background:#172226;color:#fff;font:14px system-ui;display:grid;grid-template-columns:repeat('+columns+',330px)}figure{margin:0;padding:8px}img{width:314px;display:block}</style>'+captures.map(c=>'<figure><img src="data:image/png;base64,'+readFileSync(c.file).toString('base64')+'"><figcaption>'+c.name+'</figcaption></figure>').join(''));
 await tab.locator('img').evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
 await tab.screenshot({path:resolve(output,name+'.png'),fullPage:true});await tab.close();
}
try{
 await capture('catalog',{mode:'catalog'},'#catalog');
 for(const preset of ['reference-a','reference-b','reference-c','reference-d']){
  const captures=[];
  for(const angle of [0,60,120,180,240,300])for(const light of ['studio_neutral','golden','blue'])captures.push(await capture(preset+'-'+angle+'-'+light,{preset,angle:String(angle),light}));
  await sheet('sheet-'+preset,captures);console.log(preset+' inspected-ready sheet generated');
 }
 const outfits=[];
 for(let i=0;i<10;i++)for(const mode of ['2d','3d'])outfits.push(await capture('outfit-'+i+'-'+mode,{outfit:String(i),mode},mode==='2d'?'#two':'#stage'));
 await sheet('sheet-outfits',outfits,4);
 writeFileSync(resolve(output,'report.json'),JSON.stringify({seed:20261129,errors,captures:93,contactSheets:5},null,2));
 if(errors.length)throw Error(errors.join('\n'));
 console.log('Visual artifacts: '+output);
}finally{await browser.close();}
