import nodemailer from 'nodemailer';
import { createHash } from 'node:crypto';
import { mkdir, open, readFile, unlink, stat } from 'node:fs/promises';
import path from 'node:path';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function mailSettings() {
  const gmail=Boolean(process.env.GMAIL_USER);
  return {host:gmail?'smtp.gmail.com':process.env.SMTP_HOST, port:gmail?465:Number(process.env.SMTP_PORT||465), secure:gmail||process.env.SMTP_SECURE==='true', auth:{user:gmail?process.env.GMAIL_USER:process.env.SMTP_USER,pass:gmail?process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g,''):process.env.SMTP_PASS},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:15000};
}
export async function reserveEmailSlot(email, ip) {
  const directory=path.join(process.cwd(),'.data','email-limits');
  await mkdir(directory,{recursive:true});
  const seconds=Math.max(60,Number(process.env.EMAIL_RATE_LIMIT_SECONDS)||60);
  const acquired=[];
  for(const identity of ['email:'+email.toLowerCase(),...(ip&&ip!=='local'?['ip:'+ip]:[])]) {
    const file=path.join(directory,createHash('sha256').update(identity).digest('hex')+'.json');
    try {
      let handle;
      try { handle=await open(file,'wx'); }
      catch(error) {
        if(error.code!=='EEXIST')throw error;
        let previous;try{previous=JSON.parse(await readFile(file,'utf8'));}catch{previous={};}
        const expiresAt=previous.expiresAt||((await stat(file)).mtimeMs+seconds*1000);
        if(expiresAt>Date.now()) {
          await Promise.all(acquired.map(p=>unlink(p).catch(()=>{})));
          return {allowed:false,retryAfter:Math.max(1,Math.ceil((expiresAt-Date.now())/1000))};
        }
        await unlink(file).catch(()=>{});
        try { handle=await open(file,'wx'); } catch(error) {
          if(error.code!=='EEXIST')throw error;
          await Promise.all(acquired.map(p=>unlink(p).catch(()=>{})));
          return {allowed:false,retryAfter:seconds};
        }
      }
      await handle.writeFile(JSON.stringify({expiresAt:Date.now()+seconds*1000}));
      await handle.close();acquired.push(file);
    } catch(error) { await Promise.all(acquired.map(p=>unlink(p).catch(()=>{})));throw error; }
  }
  return {allowed:true,release:()=>Promise.all(acquired.map(p=>unlink(p).catch(()=>{})))};
}
export async function deliverEnquiry({name,email,phone,pronouns,message,services,source,newsletter}) {
  const recipient=process.env.EMAIL_TO;
  const settings=mailSettings();
  const sender=process.env.GMAIL_USER||process.env.EMAIL_FROM||process.env.SMTP_USER;
  if(process.env.EMAIL_ENABLED==='false'||!settings.host||!settings.auth.user||!settings.auth.pass||!emailPattern.test(recipient||'')||!emailPattern.test(sender||'')) {
    const error=new Error('Email is not configured');error.code='MAIL_NOT_CONFIGURED';throw error;
  }
  const transporter=nodemailer.createTransport(settings);
  try {
    const info=await transporter.sendMail({
      from:{name:process.env.EMAIL_FROM_NAME||'Shafaq Iqbal website',address:sender},
      to:recipient,replyTo:{name,address:email},
      subject:'New appointment enquiry from '+name.replace(/[\r\n]/g,' ').slice(0,100),
      text:['A new appointment enquiry was submitted on the Shafaq Iqbal website.','',`Name: ${name}`,`Email: ${email}`,`Phone: ${phone||'Not provided'}`,`Pronouns: ${pronouns||'Not provided'}`,`Services: ${services.join(', ')||'Not specified'}`,`How they found us: ${source||'Not provided'}`,`Email updates requested: ${newsletter?'Yes':'No'}`,'','Message:',message||'No additional message.'].join('\n'),
      disableFileAccess:true,disableUrlAccess:true,
    });
    if(!info.accepted?.length)throw new Error('No recipient accepted');
    // The enquiry is already delivered; a receipt failure must not invite duplicate bookings.
    try {
      const receipt=await transporter.sendMail({
        from:{name:process.env.EMAIL_FROM_NAME||'Shafaq Iqbal',address:sender},
        to:email,replyTo:recipient,
        subject:'We received your appointment enquiry — Shafaq Iqbal',
        text:`Hello ${name},\n\nThank you for contacting Shafaq Iqbal. We received your appointment enquiry and will contact you to discuss availability. Your session is not confirmed yet.\n\nKind regards,\nShafaq Iqbal`,
        disableFileAccess:true,disableUrlAccess:true,
      });
      if(!receipt.accepted?.length)throw new Error('Receipt rejected');
    } catch(error) { console.error('Booking confirmation email failed:',error.code||'DELIVERY_FAILED'); }
    return info;
  } finally {transporter.close();}
}
