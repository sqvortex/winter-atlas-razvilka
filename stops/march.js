/* Март. 29.03 — 330588, 330590–330594. 30.03 — 331970–331973. */
(() => {
  'use strict';
  const K=window.StopKit, base='media/mar/';
  const verse=['Я московский озорной гуляка,','По всему Тверскому околотку','В переулках каждая собака','Знает мою лёгкую походку.'];
  function proscenium(){
    const stars=[[28,63,4],[53,48,3],[86,42,6],[130,38,3],[183,46,5],[234,36,3],[275,46,5],[325,57,4],[343,72,3]];
    return `<div class="mt-stage">
      <svg class="mt-sky" viewBox="0 0 360 268" aria-hidden="true">
        <defs>
          <linearGradient id="mt-dusk" x2="0" y2="1"><stop stop-color="#20324f"/><stop offset="1" stop-color="#76959a"/></linearGradient>
          <linearGradient id="mt-fold"><stop stop-color="#662138"/><stop offset=".25" stop-color="#ab4452"/><stop offset=".5" stop-color="#ca685c"/><stop offset=".8" stop-color="#923349"/><stop offset="1" stop-color="#591e36"/></linearGradient>
          <pattern id="mt-paper" width="32" height="250" patternUnits="userSpaceOnUse"><rect width="32" height="250" fill="url(#mt-fold)"/><path d="M12 0V250" stroke="#fdd796" opacity=".23"/></pattern>
          <linearGradient id="mt-gilt" x2="0" y2="1"><stop stop-color="#ffdfa1"/><stop offset=".7" stop-color="#c78f4e"/><stop offset="1" stop-color="#976343"/></linearGradient>
        </defs>
        <rect x="3" y="21" width="354" height="228" rx="8" fill="url(#mt-dusk)"/>
        ${stars.map(([x,y,r])=>`<path transform="translate(${x} ${y}) scale(${r/5})" fill="#ffdf9a" d="M0-6 1-1 5 0 1 1 0 6-1 1-5 0-1-1Z"/>`).join('')}
        <path d="M26 237Q95 204 164 229T341 222V250H26Z" fill="#bcc3b3"/>
        <path d="M5 234Q86 215 174 237T356 223V250H5" fill="#ebd5ac"/>
      </svg>
      <div class="mt-poem">
        <img src="${base}verse.png" alt="${verse.join(' ')}">
        <span>Сергей Есенин</span>
      </div>
      <div class="mt-sticker" role="img" aria-label="Стикер Влада с аплодисментами"></div>
      <svg class="mt-front" viewBox="0 0 360 268" aria-hidden="true">
        <defs>
          <g id="mt-wing">
            <path d="M3 25H184Q177 101 164 150Q178 195 183 237Q144 249 112 239Q81 248 47 240Q20 249 3 240Z" fill="url(#mt-paper)"/>
            <path d="M182 25Q175 101 162 150Q176 195 181 234Q144 245 112 235Q81 244 47 236Q20 245 3 236" fill="none" stroke="#eec37f" stroke-width="3"/>
            <path d="M7 139Q81 169 165 146" stroke="#d7a260" stroke-width="9" fill="none"/>
            <path d="M7 139Q81 169 165 146" stroke="#ffe0a6" stroke-dasharray="2 3" stroke-width="4" fill="none"/>
          </g>
        </defs>
        <g class="mt-west"><use href="#mt-wing"/></g>
        <g transform="translate(360 0) scale(-1 1)"><g class="mt-west"><use href="#mt-wing"/></g></g>
        <path d="M1 21Q37 2 96 14L151 9Q180-8 209 9L264 14Q323 2 359 21V42Q317 60 279 34Q222 53 180 28Q138 53 81 34Q43 60 1 42Z" stroke="#804132" fill="#882d43"/>
        <path d="M3 37Q43 55 81 29Q138 48 180 23Q222 48 279 29Q317 55 357 37M4 23Q39 8 96 19L151 14Q180-3 209 14L264 19Q321 8 356 23" stroke="#f1ca87" fill="none" stroke-width="2"/>
        <g fill="#eac286">${[20,40,60,101,121,141,219,239,259,300,320,340].map(x=>`<circle cx="${x}" cy="${x<80||x>280?31:26}" r="1.7"/>`).join('')}</g>
        <circle cx="180" cy="21" r="15" fill="#24364d" stroke="#e9bd7a" stroke-width="2"/>
        <path fill="#ffe2a2" d="M180 10 182 18 190 21 182 23 180 32 178 23 170 21 178 18Z"/>
        <path d="M4 243H356L360 254H0Z" fill="url(#mt-gilt)"/><path d="M0 254H360L353 263H7Z" fill="#7e3c37"/>
        ${Array.from({length:15},(_,i)=>`<circle cx="${12+i*24}" cy="249" r="3" fill="#fff1ba"/>`).join('')}
      </svg>
      <svg class="mt-cord" viewBox="0 0 360 268" aria-hidden="true">
        ${[false,true].map(flip=>`<g transform="${flip?'translate(360 0) scale(-1 1)':'translate(0 0)'}"><g class="mt-pull">
          <path d="M-221 114Q-80 181 163 150" fill="none" stroke="#f9d1a1" stroke-width="5"/>
          <path d="M-221 114Q-80 181 163 150" fill="none" stroke="var(--thread)" stroke-width="3"/>
          <circle cx="163" cy="150" r="5" fill="var(--thread)" stroke="#ffdfa1"/>
        </g></g>`).join('')}
      </svg>
    </div>`;
  }
  function stage(el,sh){
    el.innerHTML=`<div class="scene__pad mt-pad"><div class="mt-play">
      <p class="page__date">29 марта 2026</p>
      <h2>Стихи тебе<br>рассказывать буду</h2>
      ${proscenium()}
      <div class="mt-audio"></div>
      <button type="button" class="mt-action" aria-live="polite">Прочитать без звука</button>
    </div></div>`;
    const box=el.querySelector('.mt-audio'),action=el.querySelector('.mt-action');
    const sticker=el.querySelector('.mt-sticker'),pad=el.querySelector('.mt-pad');
    const rec=K.voice({src:base+'verse',time:'Лиза · 12:54',dur:13.93,
      words:[['Я',.25],['московский',.5],['озорной',1.25],['гуляка…',1.96]]});
    const reply=K.voice({src:base+'bravo',time:'Лиза · 12:56',dur:7.39,
      words:[['Браво,',2.45],['браво!',3.2],['Так',4.98],['вот',5.28],['надо',5.46],['хлопать.',5.82]]});
    box.append(rec.el,reply.el);reply.el.hidden=true;
    const image=new Image();
    const sheet=el.querySelector('.mt-poem img');
    const fallback=()=>{
      const text=document.createElement('p');
      text.className='mt-plain';text.textContent=verse.join('\n');sheet.replaceWith(text);
    };
    sheet.onerror=fallback;
    if(sheet.complete&&!sheet.naturalWidth)fallback();
    let mode='reading',raf=0,dead=false;
    function playSticker(){
      cancelAnimationFrame(raf);
      const start=performance.now();
      function draw(now){
        if(dead)return;
        const i=K.REDUCE?28:Math.min(119,Math.floor((now-start)*.06));
        sticker.style.backgroundPosition=(i%10*100/9)+'% '+(Math.floor(i/10)*100/11)+'%';
        if(i<119&&!K.REDUCE)raf=requestAnimationFrame(draw);
      }
      draw(start);
    }
    const showSticker=()=>{
        if(dead)return;
        sticker.style.backgroundImage='url("'+image.src+'")';
        sticker.classList.remove('mt-loading');
        sticker.textContent='';
        action.textContent='Ещё аплодисменты';
        playSticker();
      };
    const loadSticker=()=>{
      if(dead)return;
      if(image.complete&&image.naturalWidth){showSticker();return;}
      sticker.classList.add('mt-loading');
      sticker.textContent='…';
      image.onload=showSticker;
      image.onerror=()=>{
        if(dead)return;
        sticker.textContent='Стикер не загрузился';
        action.textContent='Загрузить стикер ещё раз';
      };
      if(image.complete)image.src=base+'clap.webp';
    };
    image.src=base+'clap.webp';
    const ready=()=>{
      if(dead||mode!=='reading')return;
      mode='ready';action.textContent='Поаплодировать';
      action.classList.add('mt-ready');
      el.classList.add('mt-wait');
    };
    rec.onEnd=ready;
    rec.audio.addEventListener('play',()=>{
      if(mode==='reading')action.textContent='Перейти к аплодисментам';
    });
    function applaud(){
      if(dead||mode!=='ready')return;
      mode='reply';
      AtlasProgress.earn('applause');
      rec.pause();K.haptic();
      el.classList.add('mt-applause');
      rec.el.hidden=true;reply.el.hidden=false;
      action.classList.remove('mt-ready');
      action.textContent='Ещё аплодисменты';
      loadSticker();
      sh.reading=pad;sh.showNext('30 марта');
    }
    action.onclick=()=>{
      if(mode==='reading'){rec.pause();ready();return;}
      if(mode==='ready')applaud();else loadSticker();
    };
    pad.addEventListener('click',e=>{
      if(e.target.closest('button,.voice'))return;
      if(mode==='ready')applaud();
      else if(mode==='reply'&&e.target.closest('.mt-stage'))loadSticker();
    });
    return {theme:'day',enter(){sh.snow.set(0,true);el.classList.add('mt-open');},
      leave(){dead=true;cancelAnimationFrame(raf);image.onerror=image.onload=null;sheet.onerror=null;rec.onEnd=null;K.stopAllVoices();}};
  }
  function after(el,sh){
    el.innerHTML=`<div class="scene__pad mt-final-pad"><div class="mt-finale">
      <p class="page__date">30 марта 2026</p>
      <svg class="mt-final-rule" viewBox="0 0 280 44" aria-hidden="true"><path d="M0 24Q77 12 103 26T143 21C147 6 127 14 137 24Q146 33 177 23T280 24" fill="none" stroke="var(--thread)" stroke-width="1.7" stroke-linecap="round"/><path d="M215 1 217 11 226 13 217 15 215 25 213 15 204 13 213 11Z" fill="#cb923d"/></svg>
      <div class="slips"></div>
      <svg class="mt-final-thread" viewBox="0 0 400 88" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="1" d="M48 1C10 38 59 64 114 66C149 68 171 58 164 46C157 34 134 45 144 60C155 78 184 84 217 81C270 77 315 55 371 65Q391 68 406 74"/>
      </svg>
      <p class="mt-final-note">Даже в самые обычные дни мне хотелось, чтобы ты была рядом</p>
    </div></div>`;
    const lines=[K.slip('his','19:12',['Я устал','Приходи быстрее']),K.slip('her','19:13',['От чего🥺']),K.slip('his','19:13',['Сидеть тухнуть без тебя'])];
    const cards=lines.map(line=>line.el);
    const thread=el.querySelector('.mt-final-thread path'),note=el.querySelector('.mt-final-note');
    el.querySelector('.slips').append(...cards);
    return {theme:'day',enter(){
      const threadDelay=2300,threadDuration=1050;
      K.reveal(cards,200,760);
      if(!K.REDUCE)thread.animate({strokeDashoffset:[1,0]},{
        delay:threadDelay,duration:threadDuration,easing:'ease-in-out',fill:'backwards'
      });
      K.reveal([note],threadDelay+threadDuration);
      sh.showNext();
    }};
  }
  window.STOP_PAGES[3]={open(onClose){
    const sh=K.Shell({title:'Март 2026',steps:2,onClose});
    K.run(sh,[stage,after]);
  }};
})();
