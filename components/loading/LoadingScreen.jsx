'use client';

import {useEffect,useRef,useState} from 'react';

/** A breathing landscape, shown only when the page needs a little more time. */
export default function LoadingScreen({active=true, onContinue}) {
  const [visible,setVisible]=useState(false);
  const [leaving,setLeaving]=useState(false);
  const [slow,setSlow]=useState(false);
  const shownAt=useRef(0);
  const visibleRef=useRef(false);

  useEffect(()=>{
    let showTimer,leaveTimer,removeTimer,slowTimer;
    if(active){
      setLeaving(false);
      showTimer=setTimeout(()=>{shownAt.current=Date.now();visibleRef.current=true;setVisible(true);},650);
      slowTimer=setTimeout(()=>setSlow(true),8000);
    } else if(visibleRef.current){
      leaveTimer=setTimeout(()=>{
        setLeaving(true);
        removeTimer=setTimeout(()=>{visibleRef.current=false;setVisible(false);setSlow(false);},420);
      },Math.max(0,350-(Date.now()-shownAt.current)));
    }
    return ()=>{clearTimeout(showTimer);clearTimeout(leaveTimer);clearTimeout(removeTimer);clearTimeout(slowTimer);};
  },[active]);

  useEffect(()=>{
    if(!visible)return;
    const previous=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return ()=>{document.body.style.overflow=previous;};
  },[visible]);

  if(!active&&!visible)return null;
  const phase=leaving?'leaving':visible?'visible':'waiting';
  return <div className="breathing-loader" data-phase={phase} role="status" aria-live="polite"
    onPointerMove={event=>{
      if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const bounds=event.currentTarget.getBoundingClientRect();
      event.currentTarget.style.setProperty('--loader-x',`${(event.clientX/bounds.width-.5)*12}px`);
      event.currentTarget.style.setProperty('--loader-y',`${(event.clientY/bounds.height-.5)*12}px`);
    }}>
    <div className="breathing-loader__grain" aria-hidden="true" />
    <div className="breathing-loader__signature"><i aria-hidden="true"/>Shafaq Iqbal<span>Psychologist</span></div>
    <div className="breathing-loader__invitation" aria-hidden="true">A little stillness.<br/>A little room for you.</div>
    <div className="breathing-loader__scene" aria-hidden="true">
      <div className="breathing-loader__halo" />
      <div className="breathing-loader__orb"><div/><span/></div>
      <svg className="breathing-loader__landscape" viewBox="0 0 480 360" fill="none">
        <defs><linearGradient id="loader-sage" x1="60" y1="0" x2="400" y2="340" gradientUnits="userSpaceOnUse"><stop stopColor="#aac0ae"/><stop offset="1" stopColor="#587d6b"/></linearGradient></defs>
        <circle className="breathing-loader__sun" cx="240" cy="136" r="39" fill="#e4c9a9"/>
        <path className="breathing-loader__contour contour-one" pathLength="1" d="M62 248C126 248 130 124 210 124S290 248 418 248" stroke="url(#loader-sage)" strokeWidth="1.4"/>
        <path className="breathing-loader__contour contour-two" pathLength="1" d="M52 265C132 265 142 146 216 146S304 265 428 265" stroke="#8ba592" strokeWidth="1.1"/>
        <path className="breathing-loader__contour contour-three" pathLength="1" d="M44 282C140 282 158 168 226 168S320 282 436 282" stroke="#b2c3af" strokeWidth="1"/>
        <path className="breathing-loader__path" pathLength="1" d="M238 304C180 274 300 270 250 239S219 208 241 190" stroke="#567a67" strokeWidth="1.5" strokeLinecap="round"/>
        <g className="breathing-loader__seed"><circle cx="241" cy="190" r="4" fill="#567a67"/><circle cx="241" cy="190" r="11" stroke="#8ba592" strokeOpacity=".5"/></g>
      </svg>
      <span className="breathing-loader__annotation annotation-one">pause</span>
      <span className="breathing-loader__annotation annotation-two">find your rhythm</span>
    </div>
    <div className="breathing-loader__copy">
      <h2><span>Space to</span><em>breathe.</em></h2>
      <p>{slow?'A little longer. Your space is on its way.':'Preparing a calm space for you.'}</p>
      {slow&&onContinue&&<button onClick={onContinue}>Keep browsing while it loads</button>}
    </div>
    <div className="breathing-loader__footer" aria-hidden="true"><div className="breathing-loader__rhythm"><i/><span className="rhythm-in">Breathe in gently</span><span className="rhythm-out">Let it go slowly</span></div><span>At your own pace.</span></div>
  </div>;
}
