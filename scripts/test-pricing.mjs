import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parse} from '@babel/parser';
import traverseModule from '@babel/traverse';
const traverse=traverseModule.default||traverseModule;
const config={pricing:JSON.parse(fs.readFileSync('data/pricing.json','utf8')),whatsapp:'923336120008'};
globalThis.__SHAF_CONFIG__=config;
const source=fs.readFileSync('public/assets/framerusercontent.com/sites/6K7B6IyoNaiKRAgbPLwRU/Q41ObAp12.DWCpS_Vw.mjs','utf8');
let expression;
traverse(parse(source,{sourceType:'module'}),{ObjectExpression(p){const cls=p.node.properties.find(v=>v.key?.name==='className');if(cls?.value.type==='TemplateLiteral'&&cls.value.quasis[0].value.cooked==='framer-1yegtnk'){const children=p.node.properties.find(v=>v.key?.name==='children');expression=source.slice(children.value.start,children.value.end);}}});
assert.ok(expression);
const render=new Function('y','c','P','x','Y','F','l','Q',`return ${expression}`);
for(const mode of ['IL2R73XPa','eOYBGb7Ju']){
 const cards=render(mode,(type,props)=>({type,props}),'Layout','Wrapper','Card','test',{width:'1100px'},v=>v);
 assert.equal(cards.length,6);
 cards.forEach((node,i)=>{const props=node.props.children.props.children.props;const plan=config.pricing.plans[i];assert.equal(props.yueGzYl4F,plan.name);assert.equal(props.IXvH4BOA7,plan.price);assert.equal(props.AjsIE6wqz,Math.round(plan.price*52*.8));assert.equal(props.variant,mode==='eOYBGb7Ju'?'o1DOOqFTg':'E8OrhfQ0B');const link=new URL(props.bhW9_p9oA);assert.equal(link.pathname,'/923336120008');const message=link.searchParams.get('text');assert.ok(message.includes(plan.name));if(mode==='eOYBGb7Ju'){assert.ok(message.includes('52'));assert.ok(message.includes('20% off'));assert.ok(message.includes(props.AjsIE6wqz.toLocaleString('en-PK')));}else assert.ok(message.includes(plan.price.toLocaleString('en-PK')));});
}
console.log('PASS: six original card instances; all base prices; all 52 unit yearly totals; 20% discount; correct WhatsApp recipient and package details in both billing modes.');
