import fs from 'node:fs';
import path from 'node:path';
const issues=[];let imports=0;let files=0;
function walk(p){for(const d of fs.readdirSync(p,{withFileTypes:true})){const f=path.join(p,d.name);if(d.isDirectory())walk(f);else if(/\.(mjs|js)$/.test(f)){files++;const s=fs.readFileSync(f,'utf8');for(const m of s.matchAll(/(?:from\s*|import\s*\(|import\s*)["'`]([^"'`]+)["'`]/g)){const u=m[1];imports++;if(u.startsWith('.')&&!fs.existsSync(path.resolve(path.dirname(f),u)))issues.push({file:f,url:u});if(u.startsWith('/assets/')&&!fs.existsSync('public'+u))issues.push({file:f,url:u});}}}}
walk('public/assets');console.log(JSON.stringify({files,imports,issues},null,2));if(issues.length)process.exitCode=1;
