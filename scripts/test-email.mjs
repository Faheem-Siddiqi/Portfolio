import assert from 'node:assert/strict';
import nodemailer from 'nodemailer';
import {mkdtemp,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {POST} from '../app/api/forms/route.js';
const previousCwd=process.cwd();const directory=await mkdtemp(path.join(os.tmpdir(),'shafaq-mail-test-'));
const saved={...process.env};const originalTransport=nodemailer.createTransport;let sent;let receipt;
try{
 process.chdir(directory);
 Object.assign(process.env,{SMTP_HOST:'smtp.example.test',SMTP_PORT:'465',SMTP_SECURE:'true',SMTP_USER:'sender@example.test',SMTP_PASS:'test-only',EMAIL_FROM:'sender@example.test',EMAIL_TO:'shafaq97@gmail.com'});
 nodemailer.createTransport=options=>{assert.equal(options.secure,true);return{sendMail:async message=>{if(message.to===process.env.EMAIL_TO)sent=message;else receipt=message;return{accepted:['shafaq97@gmail.com']};},close(){}};};
 const enquiry={name:'Website Test',email:'visitor@example.test',phone:'03001234567',message:'Appointment enquiry',services:['Individual Therapy']};
 const request=(payload=enquiry)=>new Request('http://localhost/api/forms',{method:'POST',headers:{'Content-Type':'application/json','Origin':'http://localhost'},body:JSON.stringify(payload)});
 let result=await POST(request());assert.equal(result.status,200);assert.equal(sent.to,'shafaq97@gmail.com');assert.equal(sent.replyTo.address,enquiry.email);assert.ok(sent.text.includes('Individual Therapy'));assert.ok(sent.text.includes('Appointment enquiry'));
 assert.equal(receipt.to,enquiry.email);assert.ok(receipt.text.includes('not confirmed yet'));
 result=await POST(request());assert.equal(result.status,429);assert.ok(Number(result.headers.get('Retry-After'))>0);
 result=await POST(request({...enquiry,email:'invalid'}));assert.equal(result.status,400);
 result=await POST(new Request('http://localhost/api/forms',{method:'POST',headers:{Origin:'https://other.example'},body:'{}'}));assert.equal(result.status,403);
 const proxied=new Request('http://internal:3002/api/forms',{method:'POST',headers:{Origin:'https://practice.example','sec-fetch-site':'same-origin'},body:JSON.stringify({...enquiry,email:'proxy@example.test'})});
 result=await POST(proxied);assert.equal(result.status,200,'Same-origin booking behind a proxy should succeed');
 // Use a separate rate limit directory to check a rejected delivery and retry.
 await rm(path.join(directory,'.data'),{recursive:true,force:true});
 nodemailer.createTransport=()=>({sendMail:async()=>{const error=new Error('SMTP rejected');error.code='EAUTH';throw error;},close(){}});
 result=await POST(request());assert.equal(result.status,503);
 nodemailer.createTransport=()=>({sendMail:async()=>({accepted:['shafaq97@gmail.com']}),close(){}});
 result=await POST(request());assert.equal(result.status,200,'Failed delivery should allow a retry');
 await rm(path.join(directory,'.data'),{recursive:true,force:true});
 let deliveries=0;nodemailer.createTransport=()=>({sendMail:async()=>{deliveries++;await new Promise(r=>setTimeout(r,50));return{accepted:['shafaq97@gmail.com']};},close(){}});
 const concurrent=await Promise.all([POST(request()),POST(request())]);assert.deepEqual(concurrent.map(r=>r.status).sort(),[200,429]);assert.equal(deliveries,2);
 console.log('PASS: recipient, Reply-To, message content, success, SMTP failure, retry, validation, origin check, cooldown, concurrent send protection. No external email was sent.');
}finally{process.chdir(previousCwd);nodemailer.createTransport=originalTransport;process.env=saved;await rm(directory,{recursive:true,force:true});}
