const button = document.querySelector('.toggle');
const nav = document.getElementById('navigation');
function setOpen(open) {
  nav.classList.toggle('open',open);
  button.setAttribute('aria-expanded',String(open));
}
button.onclick = () => setOpen(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if (!button.contains(e.target)) setOpen(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setOpen(false);
    button.focus();
  }
});
document.addEventListener('focusin',e=>{
  if(!e.target.closest('header'))setOpen(false);
});

function checkBrowser() {
  const features = {
    grid: window.CSS && CSS.supports('display', 'grid'),
    charts: typeof window.SVGSVGElement !== 'undefined',
    details: 'open' in document.createElement('details')
  };
  const missing = Object.keys(features).filter(name => !features[name]);
  if (missing.length) {
    console.warn('browser check: missing ' + missing.join(', '));
  } else {
    console.info('hey, checking the console? 👀 browser check: grid, SVG and details all good.');
  }
}
checkBrowser();

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const studies = document.querySelectorAll('#work details');
const repos = document.querySelectorAll('.source-list a');
const demos = document.querySelectorAll('.experiment');
console.log('loading portfolio...');
console.log('github links loaded:', repos.length, 'projects');
console.log('found', studies.length, 'case studies and', demos.length, 'demos');
console.log('animations:', motionPreference.matches ? 'reduced' : 'on');

for (const item of studies) {
  item.addEventListener('toggle', () => {
    console.log(item.open ? 'opening case study:' : 'closed case study:', item.querySelector('strong').textContent);
  });
}

function expandStudy(hash) {
  const study = document.getElementById(hash.slice(1));
  if (study && study.matches('#work details')) study.open = true;
}
expandStudy(location.hash);
window.addEventListener('hashchange', () => expandStudy(location.hash));

document.addEventListener('click', e => {
  const link=e.target.closest('a');
  if(!link) return;
  const url=link.getAttribute('href');
  const label=link.querySelector('h3')?.textContent || link.getAttribute('aria-label') || link.textContent.trim();
  if(link.hasAttribute('download')) console.log('download clicked:', url);
  else if(url.startsWith('#')) {
    expandStudy(url);
    console.log('going to', label);
  } else if(url.startsWith('mailto:')) console.log('opening email...');
  else if(link.hostname==='github.com') console.log('opening github:', label);
  else if(link.closest('.experiment') || link.classList.contains('deep')) console.log('loading demo:', label);
  else console.log('opening', label);
});
button.addEventListener('click', () => console.log('mobile menu',nav.classList.contains('open')?'open':'closed'));
const portrait=document.querySelector('.portrait');
function photoReady(){ console.log('photo loaded', portrait.naturalWidth, 'x', portrait.naturalHeight); }
if(portrait.complete && portrait.naturalWidth) photoReady();
else portrait.addEventListener('load',photoReady,{once:true});
portrait.addEventListener('error',()=>console.warn('could not load the portrait'),{once:true});

function reveal(element) {
  if(element.matches('.graph')){
    console.log('rendering demo preview:',element.closest('article').querySelector('h3').textContent);
    if(!motionPreference.matches) {
      element.querySelectorAll('rect[rx="2"],circle[r="4.5"]').forEach((mark,i)=>{
        mark.style.setProperty('--lag', (i%14)*26+'ms');
      });
    }
  }
  if(element.matches('#github .eyebrow')) console.log('github section on screen');
  if(!motionPreference.matches) element.classList.add('arrival');
}
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if(!entry.isIntersecting)continue;
      observer.unobserve(entry.target);
      reveal(entry.target);
    }
  },{rootMargin:'0px 0px -4% 0px'});
  document.querySelectorAll('main section[id] .eyebrow, section h2, .graph, .highlights article, .portrait').forEach(node=>observer.observe(node));
}
const art=document.querySelector('.art');
const drawing=art.querySelector('svg');
drawing.querySelectorAll('.wires > path').forEach((line,i)=>{
  const packet=line.cloneNode(false);
  packet.setAttribute('class','packet');
  packet.setAttribute('pathLength','100');
  packet.style.setProperty('--lag',(.45+i*.13)+'s');
  line.after(packet);
});
function resetArt(){
  art.classList.remove('is-active');
  drawing.style.removeProperty('--rx');
  drawing.style.removeProperty('--ry');
}
art.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||motionPreference.matches)return;
  const rect=art.getBoundingClientRect();
  const x=(e.clientX-rect.left)/rect.width-.5;
  const y=(e.clientY-rect.top)/rect.height-.5;
  art.classList.add('is-active');
  drawing.style.setProperty('--rx',(-y*12).toFixed(2)+'deg');
  drawing.style.setProperty('--ry',(x*14).toFixed(2)+'deg');
});
art.addEventListener('pointerleave',resetArt);
motionPreference.addEventListener?.('change',resetArt);
window.addEventListener('pageshow',e=>console.log(e.persisted?'back again!':'page loaded. looks good 👍'));

// Progressive enhancement: refractive glass + spring-driven navigation.
// No framework or network dependencies. The original menu remains usable.
(() => {
  const header = document.querySelector('header');
  const menu = header?.querySelector('nav');
  if (!menu || !window.CSS) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const opaque = matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)');
  const compact = matchMedia('(max-width: 1060px)');
  const links = Array.from(menu.querySelectorAll('a:not(.outline)'));
  const sections = links.map(link => document.querySelector(link.hash));
  const style = document.createElement('style');
  style.textContent = `
    .liquid-nav {
      background:linear-gradient(145deg,rgba(255,255,255,.67),rgba(240,245,255,.45));
      border-color:rgba(176,193,223,.56);
      border-top-color:rgba(255,255,255,.99);
      box-shadow:0 12px 30px -14px #19346253,inset 0 1.5px 2px #fffe,inset 0 -1.5px 2px #c0cbea66;
      -webkit-backdrop-filter:blur(13px) saturate(150%);
      backdrop-filter:blur(13px) saturate(150%);
    }
    .liquid-nav.refractive {
      -webkit-backdrop-filter:blur(1.8px) saturate(150%) url(#portfolio-glass-refraction);
      backdrop-filter:blur(1.8px) saturate(150%) url(#portfolio-glass-refraction);
    }
    .liquid-nav:before {
      content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
      background:radial-gradient(ellipse 145px 90% at var(--glass-x,50%) 0%,#fff9,transparent 100%);
    }
    .liquid-nav .logo,.liquid-nav .toggle {position:relative}
    .liquid-nav nav:not(.open) {position:relative}
    .liquid-nav nav a {position:relative;z-index:1}
    .liquid-nav nav a:not(.outline):hover {background:transparent}
    .liquid-nav nav a[aria-current="location"] {color:#1739bd}
    .nav-lens {
      position:absolute;left:0;top:0;pointer-events:none;z-index:0;
      height:40px;min-width:32px;border-radius:999px;
      background:linear-gradient(150deg,#ffffffe8,#cbd9fc77 66%,#e9efffb3);
      border:1px solid #fdfdff;
      box-shadow:inset 0 1.5px 2px #fff,inset 0 -2px 3px #829ddc40,0 3px 8px #2346a91a;
      opacity:0;
      transition:opacity .2s;
    }
    .liquid-nav .outline:active,.liquid-nav .toggle:active,.liquid-nav nav.open a:active {
      transform:scale(.92);border-radius:18px;
    }
    @media(prefers-reduced-motion:no-preference){
      .liquid-nav .toggle,.liquid-nav nav.open a {transition:transform .38s cubic-bezier(.2,1.6,.4,1),border-radius .38s cubic-bezier(.2,1.6,.4,1)}
      .liquid-nav .outline {transition:transform .38s cubic-bezier(.2,1.6,.4,1),border-radius .38s cubic-bezier(.2,1.6,.4,1)}
      .liquid-nav nav.open {animation:glass-menu .38s cubic-bezier(.2,1.35,.4,1) both;transform-origin:top center}
      @keyframes glass-menu {from{opacity:0;transform:translateY(-6px) scale(.96,.88)}to{opacity:1;transform:none}}
    }
    @media(max-width:1060px){.nav-lens{display:none}}
    @media(prefers-reduced-transparency:reduce),(forced-colors:active){
      .liquid-nav,.liquid-nav.refractive {background:#f8f9fd;backdrop-filter:none;-webkit-backdrop-filter:none}
      .liquid-nav:before {display:none}
      .nav-lens {background:#e0e7fc;box-shadow:none}
    }
  `;
  document.head.append(style);
  header.classList.add('liquid-nav');

  // Generate a neutral RGB displacement map, with outward normals only
  // near the rounded edge. A narrow convex rim bends the backdrop.
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  Object.assign(svg.style, {position:'absolute',pointerEvents:'none'});
  const filter = document.createElementNS(ns, 'filter');
  filter.id = 'portfolio-glass-refraction';
  for (const [key,value] of Object.entries({x:'0%',y:'0%',width:'100%',height:'100%',colorInterpolationFilters:'sRGB',filterUnits:'objectBoundingBox',primitiveUnits:'objectBoundingBox'})) filter.setAttribute(key,value);
  const map = document.createElementNS(ns, 'feImage');
  for (const [key,value] of Object.entries({x:'0',y:'0',width:'1',height:'1',preserveAspectRatio:'none',result:'rim'})) map.setAttribute(key,value);
  const bend = document.createElementNS(ns, 'feDisplacementMap');
  for (const [key,value] of Object.entries({in:'SourceGraphic',in2:'rim',scale:'0.035',xChannelSelector:'R',yChannelSelector:'G'})) bend.setAttribute(key,value);
  // Displacement uses user-space pixel units; the map itself fills that box.
  filter.setAttribute('primitiveUnits','userSpaceOnUse');
  filter.setAttribute('color-interpolation-filters','sRGB');
  bend.setAttribute('scale','36');
  filter.append(map,bend);
  svg.append(filter);
  document.body.append(svg);
  let lastSize = '';
  function updateRefraction() {
    // SVG backdrop displacement is supported by Chromium desktop/Android.
    // Safari and Firefox retain the native translucent blur fallback.
    const chromium = /(?:Chrome|Chromium|Edg)\//.test(navigator.userAgent) && !/iPhone|iPad|iPod/.test(navigator.userAgent);
    if (opaque.matches || !chromium || !CSS.supports('backdrop-filter','url(#portfolio-glass-refraction)')) {
      header.classList.remove('refractive'); return;
    }
    const w = Math.max(2,Math.round(header.clientWidth)), h = Math.max(2,Math.round(header.clientHeight));
    const size = w + 'x' + h;
    if (size !== lastSize) {
      const canvas=document.createElement('canvas');
      canvas.width=w;canvas.height=h;
      const ctx=canvas.getContext('2d');
      if (!ctx) return;
      const image=ctx.createImageData(w,h), radius=h/2, rim=Math.min(21,radius*.7);
      for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
        const dx=x-Math.min(w-radius,Math.max(radius,x)),dy=y-radius;
        const length=Math.hypot(dx,dy),depth=radius-length;
        const power=depth<0||depth>=rim?0:.46*Math.pow(1-depth/rim,1.7);
        const i=(y*w+x)*4;
        image.data[i]=128+255*power*(length?dx/length:0);
        image.data[i+1]=128+255*power*(length?dy/length:0);
        image.data[i+2]=128;image.data[i+3]=255;
      }
      ctx.putImageData(image,0,0);
      map.setAttribute('width',String(w));map.setAttribute('height',String(h));
      map.setAttribute('href',canvas.toDataURL());
      lastSize=size;
    }
    header.classList.add('refractive');
  }

  const lens=document.createElement('span');
  lens.className='nav-lens';lens.setAttribute('aria-hidden','true');
  menu.prepend(lens);
  const state=[0,0,0,0],velocity=[0,0,0,0];
  let target=[0,0,0,0],selected=links[0],hover=null,pressed=false,frame=0,lastTime=0,initialized=false;
  function draw(){
    lens.style.transform='translate3d('+state[0]+'px,'+state[1]+'px,0)';
    lens.style.width=Math.max(32,state[2])+'px';
    lens.style.height=Math.max(32,state[3])+'px';
  }
  function tick(now){
    const dt=Math.min(.032,(now-lastTime)/1000||.016);
    lastTime=now;
    let moving=false;
    for(let i=0;i<state.length;i++){
      velocity[i]+=(260*(target[i]-state[i])-22*velocity[i])*dt;
      state[i]+=velocity[i]*dt;
      if(Math.abs(target[i]-state[i])>.12||Math.abs(velocity[i])>.15)moving=true;
    }
    if(!moving){state.splice(0,state.length,...target);velocity.fill(0);}
    draw();frame=moving?requestAnimationFrame(tick):0;
  }
  function moveLens(){
    const link=hover||selected;
    if(compact.matches||!link){lens.style.opacity='0';return;}
    const box=link.getBoundingClientRect(), navBox=menu.getBoundingClientRect();
    const margin=pressed?1:6;
    target=[box.left-navBox.left-margin,box.top-navBox.top+(pressed?3:-1),box.width+margin*2,box.height+(pressed?-6:2)];
    lens.style.opacity='1';
    if(!initialized||reduced.matches){if(frame)cancelAnimationFrame(frame);frame=0;state.splice(0,state.length,...target);velocity.fill(0);draw();initialized=true;}
    else if(!frame){lastTime=performance.now();frame=requestAnimationFrame(tick);}
  }
  function updateSection(){
    let active=null;
    for(let i=0;i<sections.length;i++)if(sections[i]?.getBoundingClientRect().top<=header.getBoundingClientRect().bottom+135)active=links[i];
    selected=active||links[0];
    for(const link of links)if(link===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
    if(!hover)moveLens();
  }
  links.forEach(link=>{
    link.addEventListener('pointerenter',()=>{hover=link;moveLens();});
    link.addEventListener('focus',()=>{hover=link;moveLens();});
    link.addEventListener('blur',()=>{hover=null;moveLens();});
    link.addEventListener('pointerdown',()=>{pressed=true;moveLens();});
    link.addEventListener('click',()=>{selected=link;hover=null;pressed=false;moveLens();});
  });
  menu.addEventListener('pointerleave',()=>{hover=null;pressed=false;moveLens();});
  window.addEventListener('pointerup',()=>{if(pressed){pressed=false;moveLens();}});
  window.addEventListener('pointercancel',()=>{pressed=false;hover=null;moveLens();});
  header.addEventListener('pointermove',event=>{
    if(reduced.matches||event.pointerType!=='mouse')return;
    const rect=header.getBoundingClientRect();
    header.style.setProperty('--glass-x',Math.max(0,Math.min(100,(event.clientX-rect.left)/rect.width*100))+'%');
  });
  let pending=false;
  window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;updateSection();});}},{passive:true});
  const resize=()=>{updateRefraction();moveLens();};
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(header);
  else window.addEventListener('resize',resize,{passive:true});
  compact.addEventListener?.('change',()=>{initialized=false;hover=null;pressed=false;resize();});
  opaque.addEventListener?.('change',updateRefraction);
  reduced.addEventListener?.('change',moveLens);
  resize();updateSection();
})();
