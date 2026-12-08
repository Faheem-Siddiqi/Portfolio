'use client';

import {useEffect,useRef,useState} from 'react';
import LoadingScreen from '../loading/LoadingScreen';
import {mountMotionExperience} from '../../lib/client/motion-runtime';

/** Next owns the shell; the retained animation engine owns only the empty island. */
export default function SiteExperience({route,config,children}) {
  const island=useRef(null);
  const readyOnce=useRef(false);
  const [ready,setReady]=useState(false);
  const [loading,setLoading]=useState(true);
  const [failure,setFailure]=useState(false);
  const [dismissed,setDismissed]=useState(false);

  useEffect(()=>{
    let cancelled=false,dispose,observer,timer,bootTimer;
    let target=null;
    setReady(false);setLoading(true);setFailure(false);setDismissed(false);
    readyOnce.current=false;
    const complete=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(cancelled)return;
      readyOnce.current=true;setReady(true);setLoading(false);target=null;
    }));
    bootTimer=setTimeout(()=>{
      if(cancelled)return;
      mountMotionExperience(island.current,route.options,config,complete)
        .then(cleanup=>{if(cancelled)cleanup();else dispose=cleanup;})
        .catch(error=>{if(!cancelled){console.error('Motion experience failed to load',error);setFailure(true);setLoading(false);}});
    },0);

    const onNavigate=event=>{
      if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      const anchor=event.target.closest?.('a[href]');if(!anchor||anchor.target==='_blank'||anchor.download)return;
      const destination=new URL(anchor.href,window.location.href);
      if(destination.origin!==window.location.origin||destination.pathname===window.location.pathname)return;
      target=destination.pathname;setDismissed(false);setLoading(true);
      clearTimeout(timer);timer=setTimeout(()=>{setLoading(false);target=null;},20000);
    };
    const onPopState=()=>{target=window.location.pathname;setLoading(true);};
    window.addEventListener('click',onNavigate,true);
    window.addEventListener('popstate',onPopState);
    observer=new MutationObserver(()=>{
      if(target&&window.location.pathname===target&&island.current?.querySelector('h1,h2')){
        clearTimeout(timer);complete();
      }
    });
    observer.observe(island.current,{childList:true,subtree:true});
    return ()=>{cancelled=true;clearTimeout(bootTimer);clearTimeout(timer);observer.disconnect();dispose?.();window.removeEventListener('click',onNavigate,true);window.removeEventListener('popstate',onPopState);};
  },[route,config]);

  return <>
    <LoadingScreen active={loading&&!dismissed} onContinue={()=>setDismissed(true)}/>
    {!ready&&<div className="site-server-content" aria-busy={loading}>{children}</div>}
    <div id="main" ref={island} className={ready?'site-motion-content':'site-motion-content site-motion-content--preparing'} aria-hidden={!ready}/>
    {failure&&<div className="site-load-notice" role="status">The page is here. Its motion is taking a moment to load. <button onClick={()=>window.location.reload()}>Try again</button></div>}
  </>;
}
