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
(function cartFlight(){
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
