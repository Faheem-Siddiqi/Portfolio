import React from 'react';
import {createRoot} from 'react-dom/client';
import {Toaster,toast} from 'sonner';
const config=window.__SHAF_CONFIG__;
const feedback=document.createElement('div');feedback.id='shafaq-feedback';document.body.append(feedback);
createRoot(feedback).render(React.createElement(Toaster,{position:'top-right',richColors:true,closeButton:true,duration:6000,toastOptions:{style:{fontFamily:'Inter, sans-serif',borderRadius:'16px'}}}));
const storageKey='shafaq-email-next-send';
let nextSend=0;try{nextSend=Number(localStorage.getItem(storageKey))||0;}catch{}
const wa=()=>`https://wa.me/${config.whatsapp}?text=${encodeURIComponent('Hello Shafaq, I would like to enquire about an appointment.')}`;
function cooldown(){return Math.max(0,Math.ceil((nextSend-Date.now())/1000));}
function status(form){let el=form.querySelector('[data-form-status]');if(!el){el=document.createElement('p');el.dataset.formStatus='';el.className='shafaq-form-status';el.setAttribute('role','status');el.setAttribute('aria-live','polite');form.append(el);}return el;}
function updateButtons(){document.querySelectorAll('form[data-framer-form]').forEach(form=>{if(form.closest('footer'))return;const seconds=cooldown();const pending=form.dataset.submitting==='true';const button=form.querySelector('button[type="submit"],input[type="submit"]');if(button){button.disabled=pending||seconds>0;button.setAttribute('aria-busy',String(pending));}if(seconds>0&&!pending)status(form).textContent=`You can send another message in ${seconds} seconds.`;else if(form.dataset.cooldown==='true'){status(form).textContent='You can send another message now.';delete form.dataset.cooldown;}if(seconds>0)form.dataset.cooldown='true';});}
function brandText(root){const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);for(const node of nodes){if(node.parentElement?.closest('script,style,#shafaq-feedback'))continue;const old=node.nodeValue;const value=old.replace(/ClearPath|clear[\u2014\u2013-]path/gi,config.brand).replaceAll('Anna Keller','Shafaq Iqbal').replaceAll('Therapist & Founder of ShafaqIqbal','Psychologist').replace(/hello@(?:world|clearpath)\.com|shafaq97@gmail\.com/g,config.email).replace(/\s*[\u2014\u2013]\s*/g,', ');if(value!==old)node.nodeValue=value;}}
function enhance(root){if(!(root instanceof Element))return;brandText(root);root.querySelectorAll('a[href^="mailto:"]').forEach(a=>{if(a.getAttribute('href')!==`mailto:${config.email}`)a.href=`mailto:${config.email}`;});root.querySelectorAll('img[alt]').forEach(image=>{if(/ClearPath/i.test(image.alt))image.alt=config.brand;});root.querySelectorAll('a[href^="https://wa.me/923336120008"]').forEach(a=>{const link=new URL(a.href);link.pathname='/'+config.whatsapp;a.href=link.href;});root.querySelectorAll('textarea[name="Name"]').forEach(t=>t.name='Message');}
enhance(document.body);let scheduled=false;const observer=new MutationObserver(records=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;for(const record of records){for(const node of record.addedNodes)if(node.nodeType===1)enhance(node);}});});observer.observe(document.getElementById('main'),{childList:true,subtree:true});
setInterval(updateButtons,1000);window.addEventListener('storage',event=>{if(event.key===storageKey){nextSend=Number(event.newValue)||0;updateButtons();}});
window.addEventListener('submit',async event=>{
 const form=event.target;if(!(form instanceof HTMLFormElement))return;
 event.preventDefault();event.stopImmediatePropagation();
 if(form.dataset.submitting==='true')return;
 if(cooldown()>0){toast.info('Please give your message a moment.',{description:`You can send another in ${cooldown()} seconds.`});updateButtons();return;}
 if(!form.reportValidity()){toast.error('A few details are missing.',{description:'Please check the highlighted fields and try again.'});return;}
 const value=selector=>form.querySelector(selector)?.value.trim()||'';
 const payload={type:'booking',name:value('input[name="Name"]'),email:value('input[type="email"]'),phone:value('input[type="tel"]'),pronouns:value('select[name="Pronouns"]'),message:value('textarea'),source:value('select[name="Location"]'),services:[...form.querySelectorAll('input[type="checkbox"]:checked')].filter(i=>i.name!=='Newsletter').map(i=>i.name),newsletter:!!form.querySelector('input[name="Newsletter"]:checked'),website:value('input[name="website"]')};
 form.dataset.submitting='true';updateButtons();status(form).textContent='Sending your message...';
 const id=toast.loading('Sending your message...',{description:'This will only take a moment.'});
 try{const response=await fetch('/api/forms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const result=await response.json();
 if(!response.ok){if(response.status===429){nextSend=Date.now()+(result.retryAfter||60)*1000;try{localStorage.setItem(storageKey,String(nextSend));}catch{}}throw new Error(result.error||'Please try again in a moment.');}
 nextSend=Date.now()+(result.cooldown||60)*1000;try{localStorage.setItem(storageKey,String(nextSend));}catch{}
 toast.success('Your message has been sent.',{id,description:'Thank you for reaching out. Shafaq will reply to the details you shared.'});status(form).textContent=result.message;form.reset();
 }catch(error){toast.error('Your message could not be sent.',{id,description:error.message,action:{label:'Use WhatsApp',onClick:()=>window.open(wa(),'_blank','noopener,noreferrer')}});status(form).textContent=error.message;}
 finally{delete form.dataset.submitting;updateButtons();}
},true);
