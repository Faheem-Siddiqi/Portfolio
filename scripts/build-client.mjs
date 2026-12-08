import { build } from 'esbuild';
await build({entryPoints:['client/site.jsx'],bundle:true,minify:true,format:'iife',target:['es2020'],outfile:'public/site.js',define:{'process.env.NODE_ENV':'"production"'}});
