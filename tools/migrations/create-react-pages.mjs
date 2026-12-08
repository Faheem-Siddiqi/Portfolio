// One-time conversion of the reference DOM into native React page components.
// The live application does not read HTML files or use this migration tool.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {gzipSync} from 'node:zlib';
import HTMLtoJSX from 'htmltojsx';
import {load} from 'cheerio';
import postcss from 'postcss';
import {getSiteConfig} from '../../lib/site-config.js';
import {renderPage} from '../../lib/render-page.js';
import {personalizeText} from '../../lib/personal-copy.js';

const converter=new HTMLtoJSX({createClass:false});
const config=getSiteConfig();
const manifest=JSON.parse(await fs.readFile('mirror/manifest.json','utf8'));
const archive={};const routes={};const css=new Map();const definitions=new Map();
const names={'/':'Home','/services':'Services','/about':'About','/book-a-session':'Booking','/stories':'Stories','/journal':'Journal','/404':'NotFound'};
const toName=value=>value.split(/[^a-zA-Z0-9]+/).filter(Boolean).map(word=>word[0].toUpperCase()+word.slice(1)).join('');
const camel=key=>key.startsWith('--')?key:key.replace(/^-ms-/, 'ms-').replace(/-([a-z])/g,(_,letter)=>letter.toUpperCase());

function convert(markup){
 const $=load(markup,{xmlMode:false},false);const styles=[];
 $('[style]').each((i,e)=>{const style={};const raw=$(e).attr('style');
   postcss.parse(`node{${raw}}`).first.each(decl=>{if(decl.type==='decl')style[camel(decl.prop)]=decl.value;});
   const index=styles.push(style)-1;$(e).removeAttr('style').attr('data-react-style',String(index));
 });
 $('script,noscript').remove();
 $('input[value=""]').removeAttr('value');
 $('option[selected]').removeAttr('selected');
 let jsx=converter.convert($.html());
 jsx=jsx.replace(/data-react-style=(?:"(\d+)"|\{(\d+)\})/g,(_,quoted,numeric)=>`style={${JSON.stringify(styles[Number(quoted??numeric)])}}`);
 jsx=jsx.replace(/=\{(0\d+)\}/g,(_,value)=>`={${JSON.stringify(value)}}`);
 jsx=jsx.replace(/fetchpriority=/g,'fetchPriority=').replace(/\bautocapitalize=/g,'autoCapitalize=');
 return jsx;
}

let pricingCard;
for(const pathname of manifest.pages){
 const source=await fs.readFile(path.join('mirror',pathname==='/'?'index.html':pathname.slice(1)+'.html'),'utf8');
 archive[pathname]=source;
 const original=load(source);const options=JSON.parse(original('#main').attr('data-framer-hydrate-v2'));
 const $=load(renderPage(source,config));
 $('style').each((i,e)=>{const text=$(e).text();css.set(crypto.createHash('sha1').update(text).digest('hex'),text);});
 $('#svg-templates').children().each((i,e)=>definitions.set($(e).attr('id'),$(e).prop('outerHTML')));
 const root=$('#main');
 root.find('script,noscript').remove();
 root.find('*').contents().each((i,node)=>{if(node.type==='text')node.data=personalizeText(node.data);});
 root.find('img[alt]').each((i,e)=>$(e).attr('alt',personalizeText($(e).attr('alt'))));
 root.find('a[href]').each((i,e)=>{const href=$(e).attr('href');if(href.startsWith('./'))$(e).attr('href',new URL(href,'https://reference.test'+pathname).pathname);});
 root.find('textarea[name="Name"]').attr('name','Message');
 root.find('a[href^="mailto:"]').attr('href','__MAILTO__');
 root.find('*').contents().each((i,node)=>{if(node.type==='text')node.data=node.data.replaceAll(config.email,'__CONTACT_EMAIL__');});
 root.find('.shafaq-footer-contact').replaceWith('<shafaq-contact />');
 root.find('.framer-1yegtnk').each((i,e)=>{
   if(!pricingCard){const card=$(e).children('div').first().clone();
    card.find('a').first().attr({href:'__WHATSAPP__','data-shafaq-unit':'__PLAN_UNIT__','data-shafaq-plan':'__PLAN_ID__'});
    card.find('.framer-1su8wzc h3').text('__PLAN_NAME__');card.find('.framer-2tjxst p').text('__PLAN_DESCRIPTION__');
    card.find('h2').last().text('__PLAN_PRICE__');card.find('.framer-okkvn4 p').text('__PLAN_UNIT_LABEL__');
    ['framer-lr0pal','framer-17ex374','framer-1stcge','framer-1ei27sk'].forEach((cls,index)=>card.find('.'+cls+' p').text(`__PLAN_FEATURE_${index}__`));
    pricingCard=convert(card.prop('outerHTML'));
   }
   $(e).empty().append('<shafaq-pricing />');
 });
 const name=names[pathname]||toName(pathname);
 let jsx=convert(root.html());
 jsx=jsx.replace(/<shafaq-contact\s*\/>/g,'<FooterContact config={config} />').replace(/<shafaq-contact>\s*<\/shafaq-contact>/g,'<FooterContact config={config} />');
 jsx=jsx.replace(/<shafaq-pricing\s*\/>/g,'<PricingPreview config={config} />').replace(/<shafaq-pricing>\s*<\/shafaq-pricing>/g,'<PricingPreview config={config} />');
 jsx=jsx.replaceAll('href="__MAILTO__"','href={`mailto:${config.email}`}').replaceAll('__CONTACT_EMAIL__','{config.email}');
 await fs.writeFile(`content/pages/${name}.jsx`,`import FooterContact from '../../components/content/FooterContact';\nimport PricingPreview from '../../components/content/PricingPreview';\n\n/** The reference DOM is expressed as React to preserve its exact layout. */\nexport default function ${name}Content({config}) {\n return (\n${jsx}\n );\n}\n`);
 routes[pathname]={name,pathname,options,title:original('title').text(),description:personalizeText(original('meta[name="description"]').attr('content')||'')};
}
const tokens={__PLAN_NAME__:'plan.name',__PLAN_DESCRIPTION__:'plan.description',__PLAN_PRICE__:'plan.price.toLocaleString("en-PK")',__PLAN_UNIT_LABEL__:'`/ ${plan.unit}`'};
for(const [token,expression]of Object.entries(tokens))pricingCard=pricingCard.replaceAll(token,`{${expression}}`);
for(let i=0;i<4;i++)pricingCard=pricingCard.replaceAll(`__PLAN_FEATURE_${i}__`,`{plan.features[${i}]}`);
pricingCard=pricingCard.replaceAll('href="__WHATSAPP__"','href={whatsappUrl(plan, config)}').replaceAll('data-shafaq-unit="__PLAN_UNIT__"','data-shafaq-unit={plan.unit}').replaceAll('data-shafaq-plan="__PLAN_ID__"','data-shafaq-plan={plan.id}');
await fs.writeFile('components/content/PricingPreview.jsx',`function whatsappUrl(plan, config) { return \`https://wa.me/\${config.whatsapp}?text=\${encodeURIComponent(\`Hello Shafaq, I would like to enquire about \${plan.name}. Rate: PKR \${plan.price.toLocaleString('en-PK')} per \${plan.unit}. Please share availability and booking details.\`)}\`; }\nfunction Card({plan,config}) { return (${pricingCard}); }\nexport default function PricingPreview({config}) { return <>{config.pricing.plans.map(plan=><Card key={plan.id} plan={plan} config={config}/>)}</>; }\n`);
await fs.writeFile('content/routes.json',JSON.stringify(routes,null,2));
await fs.writeFile('content/page-components.js',Object.values(routes).map(route=>`import ${route.name} from './pages/${route.name}';`).join('\n')+'\nexport default {'+Object.values(routes).map(route=>route.name).join(',')+'};\n');
await fs.writeFile('styles/reference.css',[...css.values()].join('\n'));
await fs.writeFile('components/site/SvgDefinitions.jsx',`export default function SvgDefinitions(){return (${convert('<div id="svg-templates" aria-hidden="true" style="position:absolute;overflow:hidden;width:0;height:0;contain:strict">'+[...definitions.values()].join('')+'</div>')});}\n`);
await fs.writeFile('tools/migrations/reference-source.json.gz',gzipSync(JSON.stringify(archive)));
console.log(`Converted ${Object.keys(routes).length} pages to React. Extracted ${css.size} unique style blocks and ${definitions.size} SVG definitions.`);
