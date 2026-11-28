(() => {
  const entries = [...document.querySelectorAll('.pcg-entry')];
  const open = (entry, updateHash = true) => {
    for (const item of entries) {
      const button = item.querySelector('.pcg-toggle');
      const panel = item.querySelector('.pcg-panel');
      const active = item === entry;
      button.setAttribute('aria-expanded', String(active));
      panel.hidden = !active;
    }
    if (updateHash) {
      const url = entry ? '#' + entry.querySelector('.pcg-panel').id : location.pathname + location.search;
      history.replaceState(null, '', url);
    }
  };
  for (const entry of entries) {
    entry.querySelector('.pcg-toggle').addEventListener('click', () => {
      const active = entry.querySelector('.pcg-toggle').getAttribute('aria-expanded') === 'true';
      open(active ? null : entry);
    });
  }
  const requested = entries.find(entry => '#' + entry.querySelector('.pcg-panel').id === location.hash);
  if (requested) open(requested, false);
  else if (entries.length) open(entries[0], false);
  for (const img of document.querySelectorAll('.pcg-article img')) {
    img.addEventListener('error', () => {
      const figure = img.closest('figure');
      if (figure) figure.hidden = true;
    });
  }
})();
(()=>{const items=document.querySelectorAll('.pcg-article img');if(!items.length)return;const modal=document.createElement('div');modal.className='pcg-photo-viewer';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.innerHTML='<div class="pcg-photo-toolbar"><span></span><button data-z="out" aria-label="Zoom out">−</button><button data-z="in" aria-label="Zoom in">+</button><button data-z="fit">Fit</button><button data-z="close">Close ×</button></div><div class="pcg-photo-stage"><img alt="" draggable="false"></div><div class="pcg-photo-hint">Pinch or scroll to zoom · Drag to pan</div>';document.body.append(modal);const stage=modal.querySelector('.pcg-photo-stage'),img=stage.querySelector('img');let scale=1,fit=1,x=0,y=0,focus=null,pts=new Map(),dist=0;function draw(){const w=img.naturalWidth*fit*scale,h=img.naturalHeight*fit*scale;x=Math.max(-Math.max(0,(w-stage.clientWidth)/2),Math.min(Math.max(0,(w-stage.clientWidth)/2),x));y=Math.max(-Math.max(0,(h-stage.clientHeight)/2),Math.min(Math.max(0,(h-stage.clientHeight)/2),y));img.style.width=img.naturalWidth*fit+'px';img.style.height=img.naturalHeight*fit+'px';img.style.transform='translate(calc(-50% + '+x+'px),calc(-50% + '+y+'px)) scale('+scale+')'}function reset(){if(!img.naturalWidth)return;fit=Math.min(stage.clientWidth/img.naturalWidth,stage.clientHeight/img.naturalHeight);scale=1;x=y=0;draw()}function zoom(f,cx=stage.clientWidth/2,cy=stage.clientHeight/2){const old=scale;scale=Math.min(8,Math.max(1,scale*f));const k=scale/old;x=(x-cx+stage.clientWidth/2)*k+cx-stage.clientWidth/2;y=(y-cy+stage.clientHeight/2)*k+cy-stage.clientHeight/2;draw()}function close(){modal.classList.remove('is-open');document.body.style.overflow='';pts.clear();focus?.focus()}for(const el of items){el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label','Expand '+el.alt);const open=()=>{focus=el;img.src=el.src;img.alt=el.alt;modal.querySelector('.pcg-photo-toolbar span').textContent=el.alt;modal.classList.add('is-open');document.body.style.overflow='hidden';img.onload=reset;if(img.complete&&img.naturalWidth)reset();modal.querySelector('[data-z="close"]').focus()};el.addEventListener('click',open);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}})}modal.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{const z=b.dataset.z;if(z==='close')close();if(z==='fit')reset();if(z==='in')zoom(1.5);if(z==='out')zoom(1/1.5)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('is-open'))close()});stage.addEventListener('wheel',e=>{e.preventDefault();const r=stage.getBoundingClientRect();zoom(e.deltaY<0?1.2:1/1.2,e.clientX-r.left,e.clientY-r.top)},{passive:false});stage.addEventListener('pointerdown',e=>{stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2){const p=[...pts.values()];dist=Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y)}});stage.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const prev=pts.get(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===1){x+=e.clientX-prev.x;y+=e.clientY-prev.y;draw()}else if(pts.size===2){const p=[...pts.values()],d=Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y),r=stage.getBoundingClientRect();if(dist)zoom(d/dist,(p[0].x+p[1].x)/2-r.left,(p[0].y+p[1].y)/2-r.top);dist=d}});function end(e){pts.delete(e.pointerId);dist=0}stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);stage.addEventListener('dblclick',e=>{const r=stage.getBoundingClientRect();zoom(scale>1?1/scale:2,e.clientX-r.left,e.clientY-r.top)});window.addEventListener('resize',()=>{if(modal.classList.contains('is-open'))reset()})})();
