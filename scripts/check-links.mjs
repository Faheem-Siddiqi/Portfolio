import fs from 'node:fs/promises';
import {load} from 'cheerio';
const origin=process.env.AUDIT_URL||'http://127.0.0.1:3002';
const manifest=JSON.parse(await fs.readFile('mirror/manifest.json','utf8'));
const targets=new Set();const report={pages:[],broken:[],branding:[],internalLinks:0};
for(const p of manifest.pages){const response=await fetch(origin+p);const html=await response.text();const $=load(html);$('script,style').remove();if(response.status!==(p==='/404'?404:200))report.broken.push({path:p,status:response.status});if(/ClearPath|hello@world\.com|hello@clearpath\.com|Get this template|Join Our\s*Newsletter/.test($('body').text()))report.branding.push(p);$('a[href]').each((i,e)=>{const target=new URL($(e).attr('href'),origin+p);if(target.origin===origin){report.internalLinks++;targets.add(target.pathname+target.search+target.hash);}});report.pages.push({path:p,status:response.status});}
for(const t of targets){const r=await fetch(origin+t);if(r.status!==(new URL(origin+t).pathname==='/404'?404:200))report.broken.push({target:t,status:r.status});}
await fs.writeFile('mirror/link-verification.json',JSON.stringify(report,null,2));console.log(JSON.stringify({pages:report.pages.length,internalLinkInstances:report.internalLinks,uniqueDestinations:targets.size,broken:report.broken,oldBranding:report.branding},null,2));if(report.broken.length||report.branding.length)process.exitCode=1;
