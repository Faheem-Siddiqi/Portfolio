import {readFile} from 'node:fs/promises';
import path from 'node:path';

export const runtime='nodejs';
const cache=new Map();

/** The motion CMS requests concatenated byte ranges with a 200 response. */
export async function GET(request,{params}){
  const {path:parts}=await params;
  if(!parts?.length||parts.some(part=>!/^[a-zA-Z0-9_.-]+$/.test(part)||part==='..'))return new Response(null,{status:404});
  const key=parts.join('/');
  try{
    let bytes=cache.get(key);
    if(!bytes){bytes=await readFile(path.join(process.cwd(),'data','cms',...parts));cache.set(key,bytes);}
    const range=new URL(request.url).searchParams.get('range');
    let result=bytes;
    if(range){
      const sections=range.split(',');
      if(sections.length>100)return new Response(null,{status:416});
      const slices=[];
      for(const section of sections){
        const match=/^(\d+)-(\d+)$/.exec(section);
        if(!match)return new Response(null,{status:416});
        const start=Number(match[1]),end=Number(match[2]);
        if(start>end||end>=bytes.length)return new Response(null,{status:416});
        slices.push(bytes.subarray(start,end+1));
      }
      result=Buffer.concat(slices);
    }
    return new Response(result,{headers:{'Content-Type':'application/octet-stream','Content-Length':String(result.length),'Cache-Control':'public, max-age=31536000, immutable'}});
  }catch{return new Response(null,{status:404});}
}
