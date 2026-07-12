/* SIMELYS — expérience animée (vanilla, sans dépendance obligatoire) */
document.documentElement.classList.add('has-js');

/* ---------- Préchargeur ---------- */
(function loader(){
  const el = document.getElementById('loader');
  if(!el){ return; }
  document.body.classList.add('locked');
  const num = el.querySelector('.loader-count b');
  const bar = el.querySelector('.loader-bar');
  let p = 0;
  const tick = setInterval(()=>{
    p += Math.max(1, Math.round((100-p)*0.06));
    if(p>=100){ p=100; clearInterval(tick); setTimeout(end, 350); }
    if(num) num.textContent = p;
    if(bar) bar.style.width = p+'%';
  }, 90);
  function end(){
    el.classList.add('done');
    document.body.classList.remove('locked');
    startHero();
  }
  // Filet de sécurité : libère le scroll quoi qu'il arrive
  setTimeout(()=>{ el.classList.add('done'); document.body.classList.remove('locked'); }, 5200);
})();

/* ---------- Hero : découpe le mot en lettres animées ---------- */
function startHero(){
  document.querySelectorAll('.xhero__word[data-split]').forEach(w=>{
    if(w.dataset.done) return; w.dataset.done=1;
    const t=w.textContent.trim(); w.textContent='';
    [...t].forEach((c,i)=>{
      const s=document.createElement('span');
      s.textContent=c; s.style.animationDelay=(0.05*i)+'s';
      w.appendChild(s);
    });
  });
}

/* ---------- Curseur personnalisé ---------- */
(function cursor(){
  const c=document.getElementById('cursor');
  if(!c || matchMedia('(pointer:coarse)').matches) return;
  let x=innerWidth/2,y=innerHeight/2,cx=x,cy=y;
  addEventListener('mousemove',e=>{x=e.clientX;y=e.clientY;});
  (function loop(){ cx+=(x-cx)*.2; cy+=(y-cy)*.2; c.style.transform=`translate(${cx}px,${cy}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
  document.addEventListener('mouseover',e=>{ if(e.target.closest('a,button,.cream,[data-cursor]')) c.classList.add('grow'); });
  document.addEventListener('mouseout',e=>{ if(e.target.closest('a,button,.cream,[data-cursor]')) c.classList.remove('grow'); });
})();

/* ---------- Révélations au scroll ---------- */
(function reveals(){
  const els=document.querySelectorAll('.reveal, .line, .showcase__media');
  if(!('IntersectionObserver' in window)){ els.forEach(e=>e.classList.add('in')); return; }
  const io=new IntersectionObserver((ents)=>{
    ents.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target);} });
  },{threshold:.18, rootMargin:'0px 0px -8% 0px'});
  els.forEach(e=>io.observe(e));
})();

/* ---------- Compteurs ---------- */
(function counters(){
  const els=document.querySelectorAll('[data-count]');
  const io=new IntersectionObserver((ents)=>{
    ents.forEach(en=>{
      if(!en.isIntersecting) return; io.unobserve(en.target);
      const node=en.target, end=parseFloat(node.dataset.count), suffix=node.dataset.suffix||'', dur=1400;
      let t0=null;
      function step(ts){ if(!t0)t0=ts; const k=Math.min(1,(ts-t0)/dur); const e=1-Math.pow(1-k,3);
        node.textContent=(Math.round(end*e))+suffix; if(k<1)requestAnimationFrame(step); }
      requestAnimationFrame(step);
    });
  },{threshold:.5});
  els.forEach(e=>io.observe(e));
})();

/* ---------- Parallax léger ---------- */
(function parallax(){
  const els=[...document.querySelectorAll('[data-para]')];
  if(!els.length) return;
  let ticking=false;
  function upd(){
    const vh=innerHeight;
    els.forEach(el=>{
      const r=el.getBoundingClientRect();
      const speed=parseFloat(el.dataset.para)||0.15;
      const off=((r.top+r.height/2)-vh/2)*-speed;
      el.style.transform=`translate3d(0,${off.toFixed(1)}px,0)`;
    });
    ticking=false;
  }
  addEventListener('scroll',()=>{ if(!ticking){ requestAnimationFrame(upd); ticking=true; } },{passive:true});
  upd();
})();

/* ---------- Boutons magnétiques ---------- */
(function magnetic(){
  if(matchMedia('(pointer:coarse)').matches) return;
  document.querySelectorAll('[data-magnet]').forEach(b=>{
    b.addEventListener('mousemove',e=>{ const r=b.getBoundingClientRect();
      b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`; });
    b.addEventListener('mouseleave',()=>{ b.style.transform=''; });
  });
})();

/* ---------- Panier factice + toast ---------- */
(function cart(){
  const toast=document.createElement('div'); toast.className='toast'; document.body.appendChild(toast);
  let t; document.addEventListener('click',e=>{ const b=e.target.closest('[data-add]'); if(!b)return;
    toast.textContent='« '+b.dataset.add+' » ajouté'; toast.classList.add('show');
    clearTimeout(t); t=setTimeout(()=>toast.classList.remove('show'),2400); });
})();

/* ---------- Smooth scroll optionnel (Lenis) ---------- */
(function smooth(){
  if(typeof window.Lenis!=='function' || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const lenis=new window.Lenis({lerp:.09,wheelMultiplier:1});
  function raf(t){ lenis.raf(t); requestAnimationFrame(raf); } requestAnimationFrame(raf);
})();
