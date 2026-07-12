/* SIMELYS — interactions front (placeholder avant Shopify) */
(function(){
  // Menu mobile
  const nav = document.querySelector('.nav');
  const burger = document.querySelector('.burger');
  if(burger){ burger.addEventListener('click',()=>nav.classList.toggle('open')); }

  // Panier factice + toast
  let count = parseInt(localStorage.getItem('sim_cart')||'0',10);
  const badge = document.querySelector('.cart-count');
  const render = ()=>{ if(badge){ badge.textContent = count; badge.style.visibility = count? 'visible':'hidden'; } };
  render();

  const toast = document.createElement('div');
  toast.className='toast';
  document.body.appendChild(toast);
  let t;
  function notify(msg){ toast.textContent=msg; toast.classList.add('show'); clearTimeout(t); t=setTimeout(()=>toast.classList.remove('show'),2600); }

  document.addEventListener('click',e=>{
    const b = e.target.closest('[data-add]');
    if(!b) return;
    count++; localStorage.setItem('sim_cart',count); render();
    notify('« '+b.dataset.add+' » ajouté au panier');
  });

  // Accordéons fiche produit
  document.querySelectorAll('.acc-head').forEach(h=>{
    h.addEventListener('click',()=>h.closest('.acc-item').classList.toggle('open'));
  });
})();

/* ---------- Curseur oiseau (desktop) ---------- */
(function birdCursor(){ return; // curseur classique demandé

  if(!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const b=document.createElement('div'); b.id='birdcursor';
  b.innerHTML='<svg viewBox="0 0 120 96" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M40 40C40 28 50 21 61 22 72 23 78 31 82 39 86 47 92 49 99 47 95 55 86 57 80 55 82 62 80 70 74 74 70 63 62 60 55 60 46 60 39 54 37 46 36 43 37 41 40 40Z"/><path d="M40 40C36 38 32 39 29 42l9 2"/><path d="M55 42C62 40 70 42 76 47"/><path d="M74 74C80 78 88 80 96 79"/><circle cx="46" cy="36" r="2.4" fill="currentColor" stroke="none"/></svg>';
  document.body.appendChild(b);
  let x=innerWidth/2,y=innerHeight/2,cx=x,cy=y;
  addEventListener('mousemove',e=>{x=e.clientX;y=e.clientY;});
  (function loop(){ cx+=(x-cx)*.22; cy+=(y-cy)*.22; b.style.left=cx+'px'; b.style.top=cy+'px'; requestAnimationFrame(loop); })();
  const hot='a,button,.card,.add,input,textarea,[data-add],.link-underline,.acc-head,.quiz-opt';
  document.addEventListener('mouseover',e=>{ if(e.target.closest(hot)) b.classList.add('hover'); });
  document.addEventListener('mouseout',e=>{ if(e.target.closest(hot)) b.classList.remove('hover'); });
  addEventListener('mousedown',()=>b.classList.add('down'));
  addEventListener('mouseup',()=>b.classList.remove('down'));
  addEventListener('mouseleave',()=>b.style.opacity='0');
  addEventListener('mouseenter',()=>b.style.opacity='.92');
})();

/* ---------- Fondus au scroll ---------- */
(function fades(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const sel='section .container > *, .products-grid .card, .split-media, .split-body, .full-figure, .sets .set, .values .value, .proof-item, .pdp-media, .pdp-body > *, .quote, .pagehead .container > *';
  const els=[...document.querySelectorAll(sel)].filter(e=>!e.closest('.hero, .site-header, .announce, nav'));
  els.forEach((e,i)=>{ e.classList.add('fx'); const n=(i%3)+1; if(n>1) e.classList.add('fx-'+ (n-1===1?1:2)); });
  // léger décalage pour les cartes d'une même grille
  document.querySelectorAll('.products-grid, .sets, .values').forEach(g=>{
    [...g.children].forEach((c,i)=>{ if(c.classList.contains('fx')){ c.classList.remove('fx-1','fx-2'); if(i%3===1)c.classList.add('fx-1'); if(i%3===2)c.classList.add('fx-2'); } });
  });
  if(!('IntersectionObserver' in window)){ els.forEach(e=>e.classList.add('in')); return; }
  const io=new IntersectionObserver(en=>{ en.forEach(x=>{ if(x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target); } }); },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  els.forEach(e=>io.observe(e));
})();

/* ---------- Produits : défilement horizontal (molette + glisser) ---------- */
(function productScroll(){
  document.querySelectorAll('.products-grid').forEach(row=>{
    // indice visuel
    if(row.scrollWidth > row.clientWidth + 8){
      const hint=document.createElement('div'); hint.className='scroll-hint'; hint.textContent='Faites défiler';
      row.parentNode.insertBefore(hint,row);
    }
    // molette verticale -> défilement horizontal (libère la page aux extrémités)
    row.addEventListener('wheel',e=>{
      const max=row.scrollWidth-row.clientWidth; if(max<=0) return;
      const atStart=row.scrollLeft<=0, atEnd=row.scrollLeft>=max-1;
      if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){
        if((e.deltaY<0&&atStart)||(e.deltaY>0&&atEnd)) return;
        row.scrollLeft+=e.deltaY; e.preventDefault();
      }
    },{passive:false});
    // glisser-déposer
    let down=false,sx=0,sl=0;
    row.addEventListener('pointerdown',e=>{ down=true;sx=e.clientX;sl=row.scrollLeft;row.dataset.moved='0';row.classList.add('dragging'); });
    row.addEventListener('pointermove',e=>{ if(!down)return; const d=e.clientX-sx; if(Math.abs(d)>6)row.dataset.moved='1'; row.scrollLeft=sl-d; });
    const up=()=>{ down=false;row.classList.remove('dragging'); };
    addEventListener('pointerup',up); addEventListener('pointercancel',up);
    row.addEventListener('click',e=>{ if(row.dataset.moved==='1'){ e.preventDefault();e.stopPropagation(); } },true);
  });
})();

/* ---------- Remplace le dessin par le VRAI oiseau (dès que le fichier existe) ---------- */
(function realBird(){
  const candidates=['assets/img/emblem-bird.png','assets/img/emblem-bird.jpg','assets/img/oiseau.png','assets/img/emblem-bird.webp'];
  (function tryNext(i){
    if(i>=candidates.length) return;
    const probe=new Image();
    probe.onload=()=>swap(candidates[i]);
    probe.onerror=()=>tryNext(i+1);
    probe.src=candidates[i];
  })(0);
  function swap(src){
    document.querySelectorAll('svg.emblem, svg.loader-emblem').forEach(svg=>{
      const im=document.createElement('img');
      im.src=src; im.alt='SIMELYS'; im.setAttribute('aria-hidden','true');
      im.className=(svg.getAttribute('class')||'')+' emblem-img';
      const st=svg.getAttribute('style'); if(st) im.setAttribute('style',st);
      svg.replaceWith(im);
    });
    const bc=document.querySelector('#birdcursor svg'); // curseur aussi
  }
})();

/* ---------- Produits : défilement continu (marquee) + pause au survol ---------- */
(function productMarquee(){
  document.querySelectorAll('.products-grid').forEach(row=>{
    const cards=[...row.children].filter(c=>c.classList.contains('card'));
    if(cards.length<2) return;
    cards.forEach(c=>c.classList.remove('fx')); // rangée toujours visible
    // duplique le jeu de crèmes pour un défilement sans fin
    const clones=cards.map(c=>{ const cl=c.cloneNode(true); cl.classList.remove('fx'); cl.setAttribute('aria-hidden','true'); return cl; });
    clones.forEach(cl=>row.appendChild(cl));
    row.style.scrollSnapType='none';
    let firstWidth=0;
    const gap=()=>parseFloat(getComputedStyle(row).columnGap||getComputedStyle(row).gap||'0')||0;
    const measure=()=>{ firstWidth=cards.reduce((s,c)=>s+c.getBoundingClientRect().width,0)+gap()*cards.length; };
    measure(); addEventListener('resize',()=>{ measure(); });
    const speed=0.5;
    (function tick(){
      if(firstWidth>0 && !row.matches(':hover')){
        row.scrollLeft+=speed;
        if(row.scrollLeft>=firstWidth) row.scrollLeft-=firstWidth;
      }
      requestAnimationFrame(tick);
    })();
  });
})();

/* ---------- Transitions de page (fondu discret) ---------- */
(function pageTransitions(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const fade=document.createElement('div'); fade.className='page-fade'; document.body.appendChild(fade);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a'); if(!a) return;
    const href=a.getAttribute('href')||'';
    if(!href || href[0]==='#' || a.target==='_blank' || a.hasAttribute('download')) return;
    if(/^(https?:|mailto:|tel:)/i.test(href)) return;
    if(!/\.html(\?|#|$)/.test(href)) return;      // seulement navigation interne .html
    e.preventDefault(); fade.classList.add('show');
    setTimeout(()=>{ location.href=href; }, 420);
  });
})();

/* ---------- Oiseau qui vole à l'entrée de certaines sections ---------- */
(function flyingBird(){
  const bird='assets/img/emblem-bird.png';
  document.querySelectorAll('.divider').forEach(div=>{
    if(div.previousElementSibling && div.previousElementSibling.classList.contains('flybird')) return;
    const f=document.createElement('span'); f.className='flybird';
    f.innerHTML='<img src="'+bird+'" alt="" aria-hidden="true">';
    div.parentNode.insertBefore(f,div);
  });
  const birds=document.querySelectorAll('.flybird');
  if(!('IntersectionObserver' in window)){ birds.forEach(b=>b.classList.add('fly')); return; }
  const io=new IntersectionObserver(en=>en.forEach(x=>{ if(x.isIntersecting){ x.target.classList.add('fly'); io.unobserve(x.target);} }),{threshold:.6});
  birds.forEach(b=>io.observe(b));
})();

/* ---------- Liens footer vers les nouvelles pages ---------- */
(function footerLinks(){
  document.querySelectorAll('.footer-col').forEach(col=>{
    const h=col.querySelector('h4');
    if(h && /La Maison/i.test(h.textContent) && !col.querySelector('a[href="pharmacien.html"]')){
      const a1=document.createElement('a'); a1.href='pharmacien.html'; a1.textContent='Le pharmacien';
      const a2=document.createElement('a'); a2.href='actifs.html'; a2.textContent='Glossaire des actifs';
      col.appendChild(a1); col.appendChild(a2);
    }
  });
})();

/* ---------- Oiseau : révélations (footer perche + sceau qui s'imprime) ---------- */
(function birdReveals(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  if(!('IntersectionObserver' in window)) return;
  const io=new IntersectionObserver(en=>en.forEach(x=>{
    if(!x.isIntersecting) return;
    if(x.target.matches('.wax')) x.target.classList.add('stamp');
    if(x.target.matches('footer.site-footer')){ const e=x.target.querySelector('.emblem-img'); if(e) e.classList.add('perch'); }
    io.unobserve(x.target);
  }),{threshold:.35});
  setTimeout(()=>document.querySelectorAll('.wax, footer.site-footer').forEach(el=>io.observe(el)),300);
})();

/* ---------- C7 : un oiseau s'envole du bouton vers le panier ---------- */
(function cartFlight(){ return; // remplacé par le moteur organique

  if(matchMedia('(prefers-reduced-motion:reduce)').matches || !Element.prototype.animate) return;
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-add]'); if(!b) return;
    const dest=document.querySelector('.cart-count'); if(!dest) return;
    const r1=b.getBoundingClientRect(), r2=dest.getBoundingClientRect();
    const sx=r1.left+r1.width/2, sy=r1.top+r1.height/2, ex=r2.left+r2.width/2, ey=r2.top+r2.height/2;
    const fly=document.createElement('div'); fly.className='cart-bird';
    fly.innerHTML='<img src="assets/img/emblem-bird.png" alt="">'; document.body.appendChild(fly);
    const midX=(sx+ex)/2, peak=Math.min(sy,ey)-150;
    fly.animate([
      {transform:`translate(${sx}px,${sy}px) translate(-50%,-50%) scale(.6) rotate(-12deg)`,opacity:1,offset:0},
      {transform:`translate(${midX}px,${peak}px) translate(-50%,-50%) scale(1) rotate(10deg)`,opacity:1,offset:.5},
      {transform:`translate(${ex}px,${ey}px) translate(-50%,-50%) scale(.14) rotate(0)`,opacity:.15,offset:1}
    ],{duration:950,easing:'cubic-bezier(.5,0,.3,1)'}).onfinish=()=>{ fly.remove();
      dest.animate([{transform:'scale(1)'},{transform:'scale(1.6)'},{transform:'scale(1)'}],{duration:420,easing:'ease'}); };
  });
})();

/* ---------- D10 : plumes qui tombent sur le hero ---------- */
(function feathers(){
  const hero=document.querySelector('.hero'); if(!hero) return;
  const F='<svg viewBox="0 0 40 92" fill="currentColor" aria-hidden="true"><path d="M20 3 C31 26 31 58 22 87 C24 70 24 40 20 20 C16 40 16 70 18 87 C9 58 9 26 20 3Z"/><rect x="19.2" y="10" width="1.6" height="72" rx="1"/></svg>';
  [{l:'18%',dur:'14s',delay:'2s'},{l:'72%',dur:'17s',delay:'8s'}].forEach(o=>{
    const f=document.createElement('span'); f.className='feather';
    f.style.left=o.l; f.style.setProperty('--dur',o.dur); f.style.setProperty('--delay',o.delay);
    f.innerHTML=F; hero.appendChild(f);
  });
})();

/* ---------- D11 : parallax d'envol (le hero réagit à la souris) ---------- */
(function heroParallax(){
  if(matchMedia('(pointer:coarse)').matches) return;
  const hero=document.querySelector('.hero'); const inner=hero&&hero.querySelector('.hero-inner');
  if(!inner) return;
  hero.addEventListener('mousemove',e=>{ const r=hero.getBoundingClientRect();
    const dx=(e.clientX-r.left)/r.width-.5, dy=(e.clientY-r.top)/r.height-.5;
    inner.style.transform=`translate(${dx*16}px,${dy*11}px)`; });
  hero.addEventListener('mouseleave',()=>{ inner.style.transform=''; });
})();

/* =========================================================
   MOTEUR DE VOL ORGANIQUE + 2e vague d'animations
   ========================================================= */
(function birdEngine(){
  const REDUCE=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const BIRD='assets/img/emblem-bird.png';
  const canWAAPI=!!Element.prototype.animate;

  // --- Moteur : fait voler un oiseau le long d'une courbe de Bézier ---
  function fly({x0,y0,x1,y1,arc=140,dur=1000,size=30,onEnd,cream=false}){
    if(REDUCE||!canWAAPI){ onEnd&&onEnd(); return; }
    const el=document.createElement('div'); el.className='bird-fly'; el.style.width=size+'px';
    el.innerHTML='<img class="bird-flap" src="'+BIRD+'" alt="">';
    if(cream) el.querySelector('img').style.filter='brightness(0) invert(1)';
    document.body.appendChild(el);
    const mx=(x0+x1)/2,my=(y0+y1)/2, ang=Math.atan2(y1-y0,x1-x0);
    const cx=mx+Math.cos(ang-Math.PI/2)*arc, cy=my+Math.sin(ang-Math.PI/2)*arc;
    const N=32, frames=[]; let px=x0,py=y0;
    for(let i=0;i<=N;i++){ const t=i/N;
      const bx=(1-t)*(1-t)*x0+2*(1-t)*t*cx+t*t*x1, by=(1-t)*(1-t)*y0+2*(1-t)*t*cy+t*t*y1;
      const rot=Math.atan2(by-py,bx-px)*180/Math.PI*.5; px=bx; py=by;
      frames.push({transform:`translate(${bx}px,${by}px) translate(-50%,-50%) rotate(${rot}deg)`, offset:t});
    }
    frames[0].opacity=0; frames[1].opacity=1; frames[N].opacity=.85;
    el.animate(frames,{duration:dur,easing:'cubic-bezier(.42,.02,.34,1)'}).onfinish=()=>{ el.remove(); onEnd&&onEnd(); };
  }

  // --- C7/nid : « Ajouter » → l'oiseau s'envole vers le panier ---
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-add]'); if(!b) return;
    const dest=document.querySelector('.cart-count'); if(!dest) return;
    const r1=b.getBoundingClientRect(), r2=dest.getBoundingClientRect();
    const ex=r2.left+r2.width/2, ey=r2.top+r2.height/2;
    fly({x0:r1.left+r1.width/2,y0:r1.top+r1.height/2,x1:ex,y1:ey,arc:150,dur:950,size:32,onEnd:()=>{
      const p=document.createElement('div'); p.className='nest-pulse'; p.style.left=ex+'px'; p.style.top=ey+'px';
      p.style.animation='nestPulse .6s ease-out forwards'; document.body.appendChild(p); setTimeout(()=>p.remove(),650);
      dest.animate&&dest.animate([{transform:'scale(1)'},{transform:'scale(1.6)'},{transform:'scale(1)'}],{duration:420,easing:'ease'});
    }});
  });

  // --- Vol de transition : un oiseau traverse à l'arrivée sur la page ---
  function crossing(){
    const w=innerWidth,h=innerHeight;
    fly({x0:-60,y0:h*0.28,x1:w+60,y1:h*0.16,arc:90,dur:1500,size:30,cream:false});
  }

  // --- Nuée : petite volée de temps en temps ---
  function flock(){
    const w=innerWidth,h=innerHeight,n=3+Math.floor(Math.random()*3);
    for(let i=0;i<n;i++){ const y=h*(0.1+Math.random()*0.25);
      setTimeout(()=>fly({x0:-50,y0:y,x1:w+50,y1:y-30-Math.random()*40,arc:60+Math.random()*40,dur:5200+Math.random()*1800,size:16+Math.random()*10}), i*260); }
  }

  // --- Barre de lecture = oiseau qui avance ---
  (function readBird(){
    if(REDUCE) return;
    const el=document.createElement('div'); el.className='readbird';
    el.innerHTML='<img src="'+BIRD+'" alt="" aria-hidden="true">'; document.body.appendChild(el);
    let ticking=false;
    function upd(){ const st=scrollY, max=document.documentElement.scrollHeight-innerHeight;
      const p=max>0?st/max:0; el.style.left=(p*innerWidth)+'px'; el.classList.toggle('show',p>0.05&&p<0.99); ticking=false; }
    addEventListener('scroll',()=>{ if(!ticking){ requestAnimationFrame(upd); ticking=true; } },{passive:true}); upd();
  })();

  // --- Réveil au premier scroll ---
  (function wake(){
    if(REDUCE) return;
    const once=()=>{ const e=document.querySelector('.hero .emblem-img'); if(e){ e.classList.add('ruffle'); } removeEventListener('scroll',once); };
    addEventListener('scroll',once,{once:true,passive:true});
  })();

  // --- Messager : à l'inscription newsletter, l'oiseau s'envole ---
  document.querySelectorAll('.news-form, .xform').forEach(form=>{
    form.addEventListener('submit',e=>{ e.preventDefault();
      const btn=form.querySelector('button')||form; const r=btn.getBoundingClientRect();
      fly({x0:r.left+r.width/2,y0:r.top+r.height/2,x1:innerWidth+80,y1:-80,arc:180,dur:1400,size:30});
      const t=document.querySelector('.toast')||(()=>{const d=document.createElement('div');d.className='toast';document.body.appendChild(d);return d;})();
      t.textContent='Merci — à très vite ✦'; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'),2600);
    });
  });

  // --- Easter egg : 3 clics sur le logo → tour d'écran ---
  (function egg(){
    const brand=document.querySelector('.brand'); if(!brand) return; let c=0,tm;
    brand.addEventListener('click',()=>{ c++; clearTimeout(tm); tm=setTimeout(()=>c=0,1400);
      if(c>=3){ c=0; const w=innerWidth,h=innerHeight;
        fly({x0:w*.5,y0:h*.2,x1:w*.5,y1:h*.2,arc:Math.min(w,h)*.42,dur:2600,size:40});
        setTimeout(()=>fly({x0:-40,y0:h*.5,x1:w+40,y1:h*.4,arc:120,dur:2200,size:26}),300);
      }
    });
  })();

  // --- Golden hour : le soir, hero plus chaud ---
  (function golden(){ const h=new Date().getHours(); if(h>=18||h<7) document.body.classList.add('golden'); })();

  // --- Intro pré-générique (accueil, 1x par session) ---
  (function intro(){ if(!REDUCE) setTimeout(crossing,900); return;
    const isHome=/(\/|index\.html)$/.test(location.pathname);
    if(!isHome || sessionStorage.getItem('simIntro')){ setTimeout(crossing,600); return; }
    sessionStorage.setItem('simIntro','1');
    const o=document.createElement('div'); o.id='intro';
    o.innerHTML='<div><span class="ib"><img src="'+BIRD+'" alt=""></span><div class="iw">Simelys</div></div>';
    document.body.appendChild(o);
    setTimeout(()=>{ o.classList.add('done'); setTimeout(()=>o.remove(),1000); }, REDUCE?600:2300);
  })();

  // --- Nuée périodique + arrivée ---
  if(!REDUCE){ setInterval(()=>{ if(scrollY < innerHeight*0.8) flock(); }, 32000); }
})();
