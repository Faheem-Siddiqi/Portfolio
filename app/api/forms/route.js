import { deliverEnquiry, reserveEmailSlot } from '../../../lib/mail.js';
export const runtime='nodejs';
const response=(body,status=200,headers={})=>Response.json(body,{status,headers:{'Cache-Control':'no-store',...headers}});
const clean=(value,max=200)=>typeof value==='string'?value.trim().slice(0,max):'';
export async function POST(request) {
  const origin=request.headers.get('origin');
  // Browsers report same-origin even when a reverse proxy rewrites the URL.
  const fetchSite=request.headers.get('sec-fetch-site');
  const allowedOrigins=(process.env.SITE_ORIGIN||'').split(',').map(value=>value.trim()).filter(Boolean);
  if(origin&&origin!==new URL(request.url).origin&&fetchSite!=='same-origin'&&!allowedOrigins.includes(origin))return response({error:'Please send your message from this website.'},403);
  if(Number(request.headers.get('content-length')||0)>20000)return response({error:'Please keep your message under 4,000 characters.'},413);
  let body;
  try {const text=await request.text();if(text.length>20000)return response({error:'Please keep your message under 4,000 characters.'},413);body=JSON.parse(text);}catch{return response({error:'We could not read your message. Please try again.'},400);}
  if(!body||typeof body!=='object')return response({error:'Please check your details and try again.'},400);
  if(body.website)return response({ok:true,message:'Thank you for getting in touch.'});
  const name=clean(body.name,100),email=clean(body.email,254).toLowerCase();
  if(!name||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||/[\r\n]/.test(email))return response({error:'Please enter your name and a valid email address.'},400);
  const enquiry={name,email,phone:clean(body.phone,40),pronouns:clean(body.pronouns,80),message:clean(body.message,4000),services:Array.isArray(body.services)?body.services.slice(0,8).map(v=>clean(v,100)):[],source:clean(body.source,200),newsletter:body.newsletter===true};
  // Trust forwarded IPs only when a deployment's trusted proxy explicitly supplies them.
  const ip=process.env.TRUST_PROXY==='true'?(request.headers.get('x-forwarded-for')?.split(',')[0].trim()||'unknown'):'local';
  let slot;
  try {
    slot=await reserveEmailSlot(email,ip);
    if(!slot.allowed)return response({error:`Your message was sent recently. Please wait ${slot.retryAfter} seconds before sending another.`,retryAfter:slot.retryAfter},429,{'Retry-After':String(slot.retryAfter)});
    await deliverEnquiry(enquiry);
    return response({ok:true,message:'Your message is on its way to Shafaq. She will reply using the contact details you provided.',cooldown:Math.max(60,Number(process.env.EMAIL_RATE_LIMIT_SECONDS)||60)});
  }catch(error){
    if(slot?.allowed)await slot.release();
    console.error('Appointment email failed:',error.code||'DELIVERY_FAILED');
    return response({error:'We could not send your message right now. Please try again or contact Shafaq on WhatsApp.'},503);
  }
}
