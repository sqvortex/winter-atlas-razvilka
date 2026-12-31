/* Маленькие действия внутри глав. */
(() => {
  const button = (text,cls='keepsake') => {
    const b=document.createElement('button');
    b.type='button'; b.className=cls; b.textContent=text;
    return b;
  };
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sheet(el,title,done) {
    const d=document.createElement('dialog');
    d.className='memory-sheet';
    d.setAttribute('aria-label',title);
    const close=button('Закрыть','memory-close');
    const page=document.createElement('div');
    page.className='memory-scroll';
    d.append(close,page);
    el.append(d);
    const dismiss=()=>d.close ? d.close() : cleanup();
    const cleanup=()=>{d.remove();done?.();};
    close.onclick=dismiss;
    d.addEventListener('close',cleanup,{once:true});
    d.addEventListener('click',e=>{if(e.target===d) dismiss();});
    return {d,page,open(){
      if(d.showModal) d.showModal(); else d.setAttribute('open','');
      if(!still) page.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
    }};
  }
  function album(el,photos,selected,done) {
    const view=sheet(el,selected.title,done);
    const {d,page}=view;
    d.classList.add('memory-album');
    let idx=photos.indexOf(selected);
    const img=document.createElement('img'), bar=document.createElement('div'), label=document.createElement('p');
    img.draggable=false; img.decoding='async'; bar.className='photo-index';label.setAttribute('aria-live','polite');
    const back=button('‹','photo-arrow'),next=button('›','photo-arrow');
    back.setAttribute('aria-label','Предыдущий снимок');next.setAttribute('aria-label','Следующий снимок');
    bar.append(back,label,next);
    const retry=button('Загрузить снимок ещё раз','retry-picture');
    retry.hidden=true;
    retry.onclick=()=>show(0);
    page.append(img,retry,bar);
    function show(delta){
      idx=(idx+photos.length+delta)%photos.length;
      const item=photos[idx];
      retry.hidden=true;img.hidden=false;img.alt=item.title;
      const caption=photos.length>1 ? (idx+1)+' из '+photos.length+' · '+item.title : item.title;
      label.textContent=caption;
      img.onerror=()=>{
        img.hidden=true;retry.hidden=false;
        label.textContent=caption+' — снимок не загрузился';
      };
      img.onload=()=>{
        if (d.open && !document.hidden && img.naturalWidth) AtlasProgress.view(item.src);
      };
      img.src=item.src;
      d.setAttribute('aria-label',item.title);
      back.hidden=next.hidden=photos.length===1;
      if(delta&&!still) img.animate([{opacity:.3,transform:'translateX('+delta*22+'px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'});
    }
    let from;
    img.onpointerdown=e=>{
      from=null;
      if(!e.isPrimary || e.button!==0 || photos.length<2)return;
      from={id:e.pointerId,x:e.clientX,y:e.clientY};
      img.setPointerCapture(e.pointerId);
    };
    img.onpointerup=e=>{
      if(!from || from.id!==e.pointerId)return;
      const dx=e.clientX-from.x,dy=e.clientY-from.y;
      from=null;
      if(Math.abs(dx)>Math.max(32,Math.abs(dy)*1.3))show(dx<0?1:-1);
    };
    img.onpointercancel=img.onlostpointercapture=()=>{from=null;};
    back.onclick=()=>show(-1);next.onclick=()=>show(1);
    d.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();show(e.key==='ArrowLeft'?-1:1);}};
    show(0);view.open();
  }
  function winter(el){
    const art=el.querySelector('.season-art');
    if(!art)return;
    const b=button('Увидеть остановку без метели');
    art.after(b);b.onclick=()=>{
      const stop={src:'media/jan/stop.jpg',title:'Нижний Новгород · 8 января'};
      album(el,[stop],stop);
    };
  }
  function letter(el){
    const source=el.querySelector('.feb__letter');
    const b=button('Открыть письмо крупнее');
    b.setAttribute('aria-label',b.textContent);
    source.before(b);
    b.onclick=()=>{
      StopKit.stopAllVoices();
      const v=sheet(el,'Письмо от 27 февраля');
      const paper=document.createElement('article');
      paper.className='folio';
      for(const p of source.querySelectorAll('p')){
        const line=document.createElement('p');
        line.className=p.className;line.textContent=p.textContent;paper.append(line);
      }
      v.page.append(paper);v.open();
      AtlasProgress.earn('letter');
    };
  }
  function march(el){
    const pad=el.querySelector('.scene__pad');
    const nav=document.createElement('nav');nav.className='march-tabs';
    nav.setAttribute('aria-label','Перейти к разговору');
    const dates=el.querySelectorAll('.story .datesep');
    if(!dates.length)return;
    dates.forEach(date=>{
      const b=button(date.textContent,'march-date');
      nav.append(b);
      b.onclick=()=>{
        StopKit.takeControl(pad);
        for (const mark of dates) mark.classList.toggle('picked-date',mark===date);
        for (const item of nav.children) item.setAttribute('aria-pressed',String(item===b));
        el.dispatchEvent(new Event("read-date"));
        pad.scrollTo({top:pad.scrollTop+date.getBoundingClientRect().top-pad.getBoundingClientRect().top-10,behavior:still?'instant':'smooth'});
        if(!still) date.animate([{color:'#a11c42',background:'#efc1a8'},{background:'transparent'}],{delay:200,duration:1450});
      };
    });
    el.querySelector('.story .page__h').after(nav);
  }
  function april(el){
    const photos=Array.from(el.querySelectorAll('.apr__collage img'),img=>({src:img.getAttribute('src'),title:img.alt}));
    el.querySelectorAll('.apr__collage img').forEach((img,i)=>{
      const trigger=button('','apr-photo');
      trigger.setAttribute('aria-label','Увеличить фото. '+img.alt);
      img.before(trigger);trigger.append(img);
      trigger.onclick=()=>album(el,photos,photos[i]);
    });
  }
  function surprise(node,big){
    const box=node.getBoundingClientRect();
    const host=node.closest('.bday');
    host.querySelectorAll('.gift-spark').forEach(n=>n.remove());
    const rect=host.getBoundingClientRect();
    const count=still?1:11;
    for(let i=0;i<count;i++){
      const n=document.createElement('span');
      n.className='gift-spark';n.setAttribute('aria-hidden','true');
      n.textContent=big?'♥':'✦';
      n.style.color=big?'#a42947':'#b57822';
      n.style.left=box.left+box.width*.5-rect.left+'px';n.style.top=box.top-rect.top-(still?30:0)+'px';
      n.style.fontSize=still?'24px':(11+i%4*3)+'px';
      host.append(n);
      const dx=(i-5)*10,dy=-42-(i*29%64);
      const frames=still?[{opacity:1},{opacity:0}]:[
        {opacity:0,transform:'scale(.3)'},{opacity:1,offset:.22},
        {opacity:1,transform:'translate('+dx+'px,'+dy+'px) rotate('+dx+'deg)',offset:.7},
        {opacity:0,transform:'translate('+dx*1.1+'px,'+(dy-18)+'px)'}];
      n.animate(frames,{duration:still?800:1250,delay:i*21,fill:'both',easing:'ease-out'}).onfinish=()=>n.remove();
    }
  }
  function mount(el,index,step){
    if(index===1&&step===1)winter(el);
    if(index===2 && el.querySelector('.feb__letter'))letter(el);
    if(index===3)march(el);
    if(index===4 && step===0)april(el);
  }
  window.Moments={mount,album,surprise};
})();
