import fs from 'node:fs/promises';
import path from 'node:path';
import {parse} from '@babel/parser';
import traverseModule from '@babel/traverse';
import {personalizeText} from '../lib/personal-copy.js';
const traverse=traverseModule.default||traverseModule;
const base='public/assets/framerusercontent.com/sites/6K7B6IyoNaiKRAgbPLwRU';
const literal=node=>node?.type==='StringLiteral'?node.value:node?.type==='TemplateLiteral'&&node.expressions.length===0?node.quasis[0].value.cooked:undefined;
const prop=(obj,key)=>obj.properties.find(p=>p.type==='ObjectProperty'&&(p.key.name||literal(p.key))===key);
const value=(obj,key)=>literal(prop(obj,key)?.value);
for(const name of await fs.readdir(base)){
 if(!name.endsWith('.mjs'))continue;
 const filename=path.join(base,name),backup=path.join('.content-source',filename);
 let source;try{source=await fs.readFile(backup,'utf8');}catch{source=await fs.readFile(filename,'utf8');await fs.mkdir(path.dirname(backup),{recursive:true});await fs.writeFile(backup,source);}
 const edits=[];
 const urlEdits=[];
 traverse(parse(source,{sourceType:'module'}),{NewExpression(p){if(p.node.callee.type==='Identifier'&&p.node.callee.name==='URL'&&p.node.arguments.length===1){urlEdits.push(p.node.arguments[0].end);}}});
 for(const end of urlEdits.sort((a,b)=>b-a))source=source.slice(0,end)+',globalThis.location?.href'+source.slice(end);
 if(['Q41ObAp12.DWCpS_Vw.mjs','toplevel-deps.kAAZTzx5.mjs','script_main.BiZuaNG7.mjs'].includes(name)){
  const ast=parse(source,{sourceType:'module'});
  traverse(ast,{CallExpression(p){const args=p.node.arguments;const first=args[0];if(name.startsWith('script_main')&&first?.type==='CallExpression'&&first.callee?.property?.name==='getElementById'&&literal(first.arguments[0])==='__framer-badge-container'){edits.push({start:p.node.start,end:p.node.end,text:'null'});p.skip();return;}const obj=args[1];if(obj?.type!=='ObjectExpression')return;const cls=value(obj,'className')||'';const children=prop(obj,'children');
   if(name.startsWith('Q41')&&cls==='framer-1yegtnk'){
    const code='(globalThis.__SHAF_CONFIG__?.pricing.plans||[]).map((plan,index)=>c(P,{height:500,width:`max(${l?.width||`100vw`} - 16px, 280px)`,children:c(x,{className:`framer-1lzztwy-container shafaq-plan-container`,layoutDependency:F,layoutId:`shafaq-plan-${plan.id}`,nodeId:`shafaq-plan-${plan.id}`,rendersWithMotion:!0,scopeId:`xwSdnFAGG`,children:c(Y,{AjsIE6wqz:Math.round(plan.price*globalThis.__SHAF_CONFIG__.pricing.yearlyUnits*(1-globalThis.__SHAF_CONFIG__.pricing.yearlyDiscountPercent/100)),bhW9_p9oA:`https://wa.me/${globalThis.__SHAF_CONFIG__.whatsapp}?text=${encodeURIComponent(`Hello Shafaq, I would like to enquire about ${plan.name}. ${y===`eOYBGb7Ju`?`Yearly plan: PKR ${Math.round(plan.price*globalThis.__SHAF_CONFIG__.pricing.yearlyUnits*(1-globalThis.__SHAF_CONFIG__.pricing.yearlyDiscountPercent/100)).toLocaleString(`en-PK`)} for ${globalThis.__SHAF_CONFIG__.pricing.yearlyUnits} ${plan.unit===`hour`?`one hour sessions`:`weeks`}, including ${globalThis.__SHAF_CONFIG__.pricing.yearlyDiscountPercent}% off.`:`Rate: PKR ${plan.price.toLocaleString(`en-PK`)} per ${plan.unit}.`} Please share availability and booking details.`)}`,CewtCo4zm:plan.features[2],CwgTnytV_:plan.features[1],Dwi5hpUCX:plan.description,FxOTdCdw8:plan.features[0],height:`100%`,id:`shafaq-${plan.id}`,IXvH4BOA7:plan.price,layoutId:`shafaq-${plan.id}`,style:{width:`100%`},variant:Q(y===`eOYBGb7Ju`?`o1DOOqFTg`:`E8OrhfQ0B`),width:`100%`,yhGUtvehE:plan.features[3],yueGzYl4F:plan.name,"data-shafaq-unit":plan.unit,"data-shafaq-plan":plan.id,"data-shafaq-billing":y===`eOYBGb7Ju`?`year`:`unit`})})},plan.id))';
    edits.push({start:children.value.start,end:children.value.end,text:code});p.skip();
   }
   if(name.startsWith('toplevel')){
    if(['framer-azep56','framer-e6kwu9-container','framer-mjhimt-container','framer-1fzbu87-container','framer-1ilekqw'].some(name=>cls.split(' ').includes(name))||value(obj,'id')==='template-overlay') {edits.push({start:p.node.start,end:p.node.end,text:'null'});p.skip();return;}
    if(cls==='framer-7edq71'){
     edits.push({start:p.node.start,end:p.node.end,text:'m(`div`,{className:`shafaq-footer-contact`,children:[m(`p`,{children:[m(`small`,{children:`Visit the practice`}),globalThis.__SHAF_CONFIG__.address]}),m(`p`,{children:[m(`small`,{children:`Opening hours`}),globalThis.__SHAF_CONFIG__.hours]}),m(`a`,{href:`mailto:${globalThis.__SHAF_CONFIG__.email}`,children:globalThis.__SHAF_CONFIG__.email}),m(`a`,{href:`https://wa.me/${globalThis.__SHAF_CONFIG__.whatsapp}`,target:`_blank`,rel:`noopener noreferrer`,children:`WhatsApp ${globalThis.__SHAF_CONFIG__.phone}`})]})'});p.skip();
    }
   }
  }});
 }
 for(const edit of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
 if(name.startsWith('Q41')){
  source=source.replace('Xe=e=>typeof e==`string`?e:String(e)','Xe=e=>typeof e==`number`?e.toLocaleString(`en-PK`):String(e)');
  source=source.replace('children:`$`','children:`₨`').replace('children:`/ month`','children:N===`o1DOOqFTg`?`/ year`:`/ ${e["data-shafaq-unit"]||"hour"}`');
  source=source.replaceAll('children:`Monthly`','children:`Per session`').replaceAll('`(20% OFF)`','`(${globalThis.__SHAF_CONFIG__.pricing.yearlyDiscountPercent}% OFF)`');
  // The original card supplies its hover variants and price transition unchanged.
  source=source.replace('children:[/*#__PURE__*/ s(m.div,{className:`framer-srrpzx`','children:[c(m.div,{className:`shafaq-popular`,children:`MOST POPULAR`}),/*#__PURE__*/ s(m.div,{className:`framer-srrpzx`');
  source=source.replace('yhGUtvehE:plan.features[3]','yhGUtvehE:y===`eOYBGb7Ju`?`${globalThis.__SHAF_CONFIG__.pricing.yearlyUnits} ${plan.unit===`hour`?`one hour sessions`:`weeks`} · ${globalThis.__SHAF_CONFIG__.pricing.yearlyDiscountPercent}% off`:plan.features[3]');
 }
 if(name.startsWith('W5v'))source=source.replace('lr=({query:e,pageSize:t,children:n})=>n(re(e))','lr=({query:e,pageSize:t,children:n})=>n([...(re(e)||[]),...(globalThis.__SHAF_CONFIG__?.faqs||[]).map((item,index)=>({id:`shafaq-faq-${index}`,vytsVjBAW:!1,XyXYs3HGw:item.question,ljA9_v7HA:d(g.p,{children:item.answer}),pD8x0Ru4m:`shafaq-question-${index}`}))])');
 source=source.replaceAll('Anna Keller','Shafaq Iqbal').replaceAll('ClearPath','ShafaqIqbal').replaceAll('Therapist & Founder of ShafaqIqbal','Psychologist').replaceAll('clear—path','ShafaqIqbal').replaceAll('hello@world.com','shafaq97@gmail.com').replaceAll('hello@clearpath.com','shafaq97@gmail.com').replaceAll('https://framer.link/drukarov','https://wa.me/923336120008');
 source=source.replaceAll('Join Our','A Little Space').replaceAll('Newsletter.','For Yourself.').replaceAll('We share occasional insights on personal growth, emotional well-being, and practical tools to navigate life with more clarity and\\xA0balance.','Pause for a gentle breath. You do not need to have every answer to take the next step. There is space here for you.');
 // Rewrite editorial dashes inside string literals only, leaving animation calculations intact.
 const ast=parse(source,{sourceType:'module'});const texts=[];traverse(ast,{StringLiteral(p){const value=personalizeText(p.node.value);if(value!==p.node.value)texts.push({start:p.node.start,end:p.node.end,text:JSON.stringify(value)});},TemplateElement(p){const raw=p.node.value.raw;const value=personalizeText(raw);if(value!==raw)texts.push({start:p.node.start,end:p.node.end,text:value});}});
 for(const edit of texts.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
 if(name.startsWith('script_main')){
  source=source.replace('`framerHydrateV2`in e.dataset?G(!0,e):G(!1,e)','!globalThis.__SHAF_NEXT_MANAGED__&&e&&(`framerHydrateV2`in e.dataset?G(!0,e):G(!1,e))');
  source+='\nexport async function mountExperience(element, options, onReady) { let live = true; const routeId=I(K,options.routeId); const tree = await U({...options,routeId,shouldResolveInitialRouteContentState:true}); await ee(); const root = g(element); function ReadySignal(){u(()=>{if(live)onReady?.();},[]);return null;} root.render(d(r,null,tree,d(ReadySignal))); return ()=>{live=false;root.unmount();};}\n';
 }
 await fs.writeFile(filename,source);
}
console.log('Updated branding, original pricing components, footer, and animated FAQs.');
