// Keep form submissions on this application rather than the template owner's account.
window.addEventListener('submit', async function (event) {
  const form=event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();event.stopImmediatePropagation();
  if (!form.reportValidity() || form.dataset.submitting) return;
  form.dataset.submitting='true';
  const submit=form.querySelector('button[type="submit"],input[type="submit"]');
  if(submit) submit.disabled=true;
  let status=form.querySelector('[data-local-status]');
  if(!status){status=document.createElement('p');status.dataset.localStatus='';status.setAttribute('role','status');status.style.cssText='font:inherit;margin-top:16px;color:inherit;';form.append(status);}
  status.textContent='Sending…';
  const fields=[...new FormData(form).entries()].filter(([name])=>!['website','company','message','subject','description','feedback','notes','details','remarks','comments','framer-noscript'].includes(name));
  const email=fields.find(([name])=>name.toLowerCase()==='email')?.[1];
  const type=form.querySelector('textarea')?'booking':'newsletter';
  try{const response=await fetch('/api/forms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type,email,fields})});const result=await response.json();if(!response.ok)throw Error(result.error);status.textContent=result.message;form.reset();}
  catch(error){status.textContent=error.message||'Please try again.';}
  finally{delete form.dataset.submitting;if(submit)submit.disabled=false;}
},true);
