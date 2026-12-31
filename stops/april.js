(() => {
  'use strict';
  const K = window.StopKit;
  const M = 'media/apr/';

  // Telegram, апрель 2026. Локальное время исходных сообщений (UTC+3).
  const MORNING_WISHES = [
    [1, "07:22:32", "Доброго утра)"],
    [2, "08:52:44", "Доброго утречка🙃"],
    [3, "13:03:47", "Доброго утречка🙃"],
    [4, "09:01:52", "Доброго утра😊"],
    [5, "07:19:58", "Доброго утра))"],
    [7, "07:39:53", "Доброго утра"],
    [8, "09:05:51", "Доброго утра))"],
    [9, "07:25:12", "Доброго утречка)"],
    [11, "10:32:52", "Доброго утра)"],
    [12, "07:28:10", "Доброго утра))"],
    [13, "07:10:59", "Доброго утречка))"],
    [14, "11:26:46", "Доброго утречка))"],
    [15, "07:11:33", "Доброго утра😊"],
    [16, "07:24:35", "Доброго утра😊"],
    [17, "08:10:46", "Доброго утра😊"],
    [18, "06:24:22", "Доброго утра 😊"],
    [19, "07:24:03", "Доброго утра😊"],
    [20, "06:38:31", "Доброго утра💓"],
    [21, "07:43:25", "Доброго утра💓"],
    [22, "07:12:44", "Доброго утра💓"],
    [23, "07:04:33", "Доброго утра)💓"],
    [24, "06:42:07", "Доброго утра💓"],
    [25, "06:46:10", "Доброго утра😊"],
    [26, "09:42:43", "Доброго утра😊"],
    [27, "07:07:46", "Доброго утра💓"],
    [28, "08:07:20", "Доброго утреца💓"],
    [29, "10:44:35", "Доброго утра🥰"],
    [30, "08:43:52", "Доброго утра🥰"],
  ];

  function collage(el, sh) {
    const rows = MORNING_WISHES.map(([day, clock, text]) => {
      const date = `2026-04-${String(day).padStart(2, '0')}`;
      const marked = day === 20 && clock === '06:38:31';
      return `<li${marked ? ' class="is-mark"' : ''}><span>${text}</span><small><time datetime="${date}T${clock}+03:00">${day} апреля, ${clock.slice(0, 5)}</time></small></li>`;
    }).join('');
    el.innerHTML = `<div class="scene__pad"><div class="page apr">
      <div class="apr__head">
        <p class="page__date">Апрель 2026 · Утро</p>
        <h2 class="page__h">${MORNING_WISHES.length} утренних пожеланий Лизы и&nbsp;31 «сладких снов»</h2>
      </div>
      <div class="apr__diary">
        <details class="apr__archive"><summary>Утренние пожелания Лизы</summary><ol class="apr__rows">${rows}</ol></details>
        <div class="slips apr__why"></div>
      </div>
      <div class="apr__collage">
        <figure class="print apr__p1" style="--r:-3deg"><img src="${M}zakat.jpg" alt="Закат"></figure>
        <figure class="print apr__p2" style="--r:4deg"><img src="${M}ikarus.jpg" alt="Скриншот из Icarus"><figcaption>Icarus</figcaption></figure>
      </div>
      <div class="page__sec apr__map"><p class="page__date">3 апреля, ты смотришь на карту</p><div class="slips"></div></div>
    </div></div>`;
    const cd = K.coda('Мне нравилось думать, что ты ещё спишь, а моё «доброго утра» тебя уже ждёт.');
    el.querySelector('.apr').appendChild(cd);
    const why = K.slip('his', '10 апреля, 18:10', ['Привязался к балбесику сильно', 'Что даже в 7 просыпаюсь чтоб написать доброе утро']);
    el.querySelector('.apr__why').appendChild(why.el);
    const map = [K.slip('her', '16:34', ['А так мы рядышком', 'Сейчас']), K.slip('his', '16:35', ['Две Беларуси вдоль', 'Рядышком']), K.slip('her', '16:35', ['За недельку дойти можно', 'Пешочком'])];
    map.forEach((m) => el.querySelector('.apr__map .slips').appendChild(m.el));
    [why, ...map].forEach((m) => { m.el.style.opacity = 1; });
    const blocks = [el.querySelector('.apr__head'), el.querySelector('.apr__collage'), el.querySelector('.apr__diary')];
    const mapSec = el.querySelector('.apr__map');
    anime.utils.set([...blocks, mapSec], { opacity: 0 });
    return {
      theme: 'day',
      enter() {
        sh.root.classList.remove('on-photo', 'is-night'); sh.snow.set(0, true);
        K.reveal(blocks, 150, 0);
        K.reveal([mapSec], 600, 0);
        K.codaIn(cd, null, 1250);
        const archive=el.querySelector('.apr__archive');
        let stitched=false;
        archive.ontoggle=()=>{
          if(sh.closed||!el.classList.contains('is-active'))return;
          if(archive.open&&!stitched){
            stitched=true;K.stitchUnder(archive.querySelector('.is-mark span'),0,1100);
          }
          sh.reading=el.querySelector('.scene__pad');
          if(sh.next.classList.contains('is-on'))sh.showNext('К вечеру');
        };
        sh.showNext('К вечеру');
      },
    };
  }

  // Бумажная панорама, 12 и 19 апреля. Нить проходит от подоконника до окна в мансарде.
  function windowView(){
    const bloom=(x,y,n,k)=>`<g transform="translate(${x} ${y}) scale(${k})">${Array.from({length:n},(_,i)=>{
      const a=i*2.4,r=Math.sqrt(i)*5;
      return `<circle cx="${Math.cos(a)*r}" cy="${Math.sin(a)*r*.7}" r="${4+i%5}" fill="${['#df917d','#efb6a0','#f4cbb2','#ffe0c5','#cb7977'][i%5]}"/>`;
    }).join('')}</g>`;
    const house=(x,y,w,body,shade,roof,cols)=>`<g transform="translate(${x} ${y})">
      <path fill="${body}" d="M0 0h${w}v102H0Z"/><path fill="${shade}" d="M${w} 0l17-4v102l-17 4Z"/>
      <path fill="${roof}" d="M-5 2 6-19H${w-4}L${w+5} 2Z"/><path d="M${w-4}-19l9 21 17-5-14-16Z" fill="#53485b"/>
      <path d="M7-11v-14h7v14" fill="${shade}"/><path d="M-2 2H${w+3}M0 26H${w}" stroke="#e8b99a" stroke-width="2"/>
      ${Array.from({length:cols*3},(_,i)=>`<g transform="translate(${(i%cols+.5)*w/cols-4} ${9+Math.floor(i/cols)*23})"><path d="M0 12V1Q4-2 8 1V12Z" fill="${(i+x)%4?'#5c5264':'#ffc782'}"/><path d="M-1 13H9M4 0V12M0 4H8" fill="none" stroke="${shade}" stroke-width="1"/></g>`).join('')}
    </g>`;
    const panel=`<g class="aw-drape">
      <path d="M0 8H184C178 67 199 135 183 193Q174 228 190 288Q173 298 152 288Q133 300 110 290Q91 300 72 287Q48 301 27 289L0 294Z" fill="url(#aw-linen)" stroke="#d6b798" stroke-width="1.5"/>
      <path d="M0 263Q43 276 91 266T187 268M0 269Q43 282 91 272T188 274" fill="none" stroke="#be8c78" stroke-width="1.5"/>
      <path d="M3 278Q43 291 91 281T189 283" fill="none" stroke="#fff9dc" stroke-width="4" stroke-dasharray="2 6"/>
      <path d="M181 10Q192 137 181 199T189 284" fill="none" stroke="#fff6de" stroke-width="4"/>
    </g>`;
    return `<svg viewBox="0 0 360 334" class="aw-view" aria-hidden="true">
      <defs>
        <linearGradient id="aw-sky" x2="0" y2="1"><stop stop-color="#616593"/><stop offset=".44" stop-color="#c394a7"/><stop offset=".75" stop-color="#fbb592"/><stop offset="1" stop-color="#fce2ac"/></linearGradient>
        <linearGradient id="aw-road" x2=".28" y2="1"><stop stop-color="#f8c198"/><stop offset="1" stop-color="#847280"/></linearGradient>
        <linearGradient id="aw-fold"><stop stop-color="#bb9d8b"/><stop offset=".24" stop-color="#eddac0"/><stop offset=".52" stop-color="#fff5da"/><stop offset=".84" stop-color="#f8dfbf"/><stop offset="1" stop-color="#c9ab93"/></linearGradient>
        <pattern id="aw-linen" width="36" height="96" patternUnits="userSpaceOnUse">
          <path fill="url(#aw-fold)" d="M0 0H36V96H0Z"/>
          <path d="M17 0V96M22 0V96" stroke="#fff" opacity=".35"/>
          <g fill="none" stroke="#bf927b" stroke-width="1" opacity=".65"><path d="M18 54Q19 37 25 32M18 49Q8 47 10 39Q16 41 18 49M20 43Q29 36 29 44Q26 47 20 43"/><circle cx="25" cy="31" r="2"/></g>
        </pattern>
        <radialGradient id="aw-glow"><stop stop-color="#ffedac" stop-opacity=".95"/><stop offset="1" stop-color="#ffad58" stop-opacity="0"/></radialGradient>
        <clipPath id="aw-frame"><path d="M17 302V34Q180-10 343 34V302Z"/></clipPath>
        <g id="aw-lantern"><path d="M0 0V-48M-4 0H4M-2-2V-10H2V-2" stroke="#443f50" stroke-width="2.5"/><circle cy="-53" r="23" fill="url(#aw-glow)"/><path d="M-6-58H6L4-47H-4Z" fill="#fff1b3" stroke="#573d48"/><path d="M-8-58 0-64 8-58Z" fill="#47374a"/></g>
      </defs>
      <path d="M7 302V26Q180-21 353 26V302" fill="#ac785e" stroke="#875648" stroke-width="2"/>
      <path d="M13 302V30Q180-16 347 30V302" fill="#f3cf9f"/>
      <g clip-path="url(#aw-frame)">
        <path d="M0 0H360V195H0Z" fill="url(#aw-sky)"/>
        <path class="aw-night" d="M0 0H360V195H0Z" fill="#383c71"/>
        <path d="M82 42a18 18 0 1 0 23 22Q82 68 82 42" fill="#ffeac1"/>
        ${Array.from({length:29},(_,i)=>`<circle cx="${23+i*83%306}" cy="${22+i*61%83}" r="${i%5?0.86:1.55}" fill="#fff7d9"/>`).join('')}
        <path d="M30 109Q91 97 108 101Q130 79 168 104L204 109ZM184 79Q202 71 225 72Q248 58 282 77Z" fill="#ffe0bf" opacity=".37"/>
        <path d="M0 160H94V133H120V158H145V139H159V122L168 108L177 122V151H192V143H222V128H303V211H0" fill="#836d80"/>
        ${house(92,156,46,'#c08879','#94636c','#775469',3)}
        ${house(29,125,61,'#dfa382','#96666a','#714c60',3)}
        ${house(209,143,54,'#cf8d78','#94636c','#664254',3)}
        ${house(257,118,63,'#e1ac88','#a2726c','#734959',3)}
        <path d="M210 145 236 114 262 145" fill="#f0bd91" stroke="#694452" stroke-width="4"/>
        <path d="M229 147V132Q236 125 243 132V147Z" fill="#55475e" stroke="#a36a57" stroke-width="2"/>
        <g class="aw-lit"><circle cx="236" cy="138" r="44" fill="url(#aw-glow)"/><path d="M229 147V132Q236 125 243 132V147Z" fill="#fff4af"/></g>
        <path d="M236 129V147M229 136H243" stroke="#956552" stroke-width="1.3"/>
        <path d="M0 224L160 179H198L360 221V313H0Z" fill="#69616a"/>
        <path d="M160 179C197 194 117 198 88 227L25 308H318Q199 221 190 220C132 203 216 199 183 179Z" fill="url(#aw-road)"/>
        <path d="M160 179C197 194 117 198 88 227L25 308M183 179C216 199 132 203 190 220Q199 221 318 308" stroke="#f8d3a9" stroke-width="2" fill="none"/>
        <path d="M101 240H136M155 230H177M140 259H197M145 214H159M172 190H178" stroke="#ffdfa1" opacity=".65" stroke-linecap="round"/>
        <use href="#aw-lantern" transform="translate(113 211) scale(.6)"/><use href="#aw-lantern" transform="translate(220 242)"/>
        <path d="M303 287Q290 187 329 86M303 212Q309 133 267 103M308 171Q328 140 352 132M66 259Q68 194 33 129M53 175Q74 138 107 135" fill="none" stroke="#604552" stroke-width="6" stroke-linecap="round"/>
        ${[[59,137,32,1.1],[107,128,22,.86],[43,105,19,1],[310,103,34,1.34],[272,98,25,.82],[321,141,25,1.1],[340,74,27,1.2]].map(a=>bloom(...a)).join('')}
        ${Array.from({length:10},(_,i)=>`<ellipse class="aw-petal" cx="${58+i*61%236}" cy="${105+i*47%114}" rx="2.6" ry="1.45" fill="#ffd7bf" style="animation-delay:-${i*.83}s"/>`).join('')}
        <path d="M179 11V299M17 87H343" stroke="#704942" stroke-width="11"/>
        <path d="M177 11V299M17 85H343" stroke="#ffdcaa" stroke-width="7"/>
        <path d="M171 13V300M20 80H340" stroke="#fff5d5" stroke-width="2"/>
      </g>
      <path d="M6 291H354L360 309H0Z" fill="#f7d6a5"/><path d="M0 309H360V317H0Z" fill="#ac7458"/><path d="M5 319H355L346 328H14" fill="#e2bb8a"/>
      ${panel}<g transform="translate(360 0) scale(-1 1)">${panel}</g>
      <path d="M6 11H354" stroke="#845041" stroke-width="6" stroke-linecap="round"/><path d="M6 10H354" stroke="#f3cc89" stroke-width="2"/>
      ${Array.from({length:18},(_,i)=>`<ellipse cx="${10+i*20}" cy="13" rx="3" ry="6" stroke="#926744" fill="none" stroke-width="2"/>`).join('')}
      <g transform="translate(69 298)">
       <ellipse rx="39" ry="5" fill="#8f5841" opacity=".32"/>
       <path d="M-19-24H19L15-1Q1 4-15-1Z" fill="#ac604b"/><path d="M-22-29H22V-22H-22Z" fill="#dc8964"/>
       <path d="M-3-29Q-43-32-37-61Q-16-56-3-29M2-28Q45-36 37-54Q16-51 2-28M0-29Q-17-62 4-68Q16-45 0-29" fill="#557263"/>
       <path d="M0-28Q15-67 25-71M-4-29Q-8-57-23-73" fill="none" stroke="#65794f" stroke-width="3"/>
       ${bloom(24,-73,8,.72)}${bloom(-23,-72,9,.7)}
      </g>
      <g transform="translate(284 296)">
        <ellipse rx="40" ry="6" fill="#8f5841" opacity=".33"/>
        <path d="M-32-1H32L20 4H-19Z" fill="#fff8d9"/>
        <path d="M16-25Q42-31 31-15Q26-9 13-9" fill="none" stroke="#fff7da" stroke-width="5"/>
        <path d="M-23-30H23Q21-6 10-2H-10Q-21-6-23-30" fill="#fffae5"/>
        <ellipse cy="-30" rx="22" ry="3" fill="#8a493b" stroke="#fff1cc" stroke-width="2"/>
        <path d="M-20-19Q0-13 20-19" fill="none" stroke="#7497a3" stroke-width="3"/>
        <path class="aw-steam" d="M-5-39C-24-54 9-54-4-72M5-39C-6-48 18-56 9-63" stroke="#fff9df" fill="none" stroke-width="2.3" stroke-linecap="round"/>
      </g>
      <circle cx="109" cy="271" r="42" fill="url(#aw-glow)"/>\n      <g transform="translate(109 292)">
        <path d="M-9 5H9L4-1H-4Z" fill="#935b37"/><path d="M0 0V-25" stroke="#996040" stroke-width="3"/>
        <path d="M-16-15 -9-35H9L16-15Z" fill="#ffe2a0" stroke="#c07d46" stroke-width="1.5"/>
        <ellipse cy="-15" rx="16" ry="3" fill="#fff5c3"/>
      </g>
      <g class="aw-link">
        <circle cx="109" cy="292" r="40" fill="url(#aw-glow)"/>
        <path class="aw-string" pathLength="1" fill="none" stroke="var(--thread)" stroke-width="2.5" stroke-linecap="round" d="M109 292C163 320 225 279 198 247C177 222 157 263 195 262C286 261 301 169 236 139"/>
        <circle cx="109" cy="292" r="4" fill="var(--thread)"/>
      </g>
    </svg>`;
  }
  function evening(el,sh){
    el.innerHTML=`<div class="scene__pad aw-pad">
      <article class="aw-body">
        <p class="page__date aw-date">12 апреля · 17:07</p>
        <div class="aw-call" aria-live="polite">
          <div class="aw-intro"><span>Зову</span> <span>Тебя</span><br><span>В окошко выгляни</span> <span>Гулять</span></div>
          <div class="aw-reply" hidden><p>Нет никого</p><p>Тогда в дискорд<br>Заходи</p></div>
          <div class="aw-voice" hidden></div>
        </div>
        <div class="aw-frame">${windowView()}</div>
        <div class="aw-bottom">
          <button type="button" class="aw-open">Раздвинь занавески или коснись окна</button>
          <button type="button" class="aw-week" hidden>Через неделю</button>
          <div class="aw-invite" hidden><span>Жду</span> <span>Заходи</span><small>Лиза · 18:59</small></div>
        </div>
        <div class="aw-end" hidden><p>За тысячу километров от меня жила девочка, которая иногда звала меня гулять.</p><p>И каждый раз я выходил. <em>В Дискорд</em></p></div>
      </article>
    </div>`;
    const get=s=>el.querySelector('.aw-'+s), frame=get('frame'),pad=get('pad'),openBtn=get('open'),week=get('week');
    const v=K.voice({src:M+'walk',time:'Лиза · 18:57',dur:2.55,words:[['А',.62],['Владик',.75],['выйдет',1.23],['погулять?',1.62]]});
    get('voice').append(v.el);
    let touch=null,phase=0,dead=false,progress=0;
    const timers=[];
    const later=(fn,ms)=>timers.push(setTimeout(()=>{if(!dead)fn();},K.REDUCE?0:ms));
    function pull(t){
      progress=Math.min(1,Math.max(0,t));
      frame.style.setProperty('--aw-scale',1-.873*progress);
    }
    let readUntil=0,queued=false;
    function openWindow(){
      if(phase!==0||dead||queued)return;
      // Remember an early tap or pull, but let the last word settle before opening.
      const remaining=readUntil-performance.now();
      if(remaining>0){
        queued=true;
        later(revealStreet,remaining);
      }else revealStreet();
    }
    function revealStreet(){
      if(phase!==0||dead)return;
      phase=1;touch=null;
      AtlasProgress.earn('window');
      frame.classList.remove('aw-held');
      pull(1);el.classList.add('aw-empty');openBtn.hidden=true;
      later(()=>{
        get('intro').hidden=true;get('reply').hidden=false;
        later(()=>{week.hidden=false;phase=2;},1450);
      },900);
    }
    frame.onpointerdown=e=>{
      if(phase!==0||queued||!e.isPrimary||e.button!==0)return;
      touch={x:e.clientX,y:e.clientY,id:e.pointerId};
      frame.setPointerCapture(e.pointerId);frame.classList.add('aw-held');
    };
    frame.onpointermove=e=>{
      if(e.pointerId!==touch?.id)return;
      pull(Math.abs(e.clientX-touch.x)/(frame.clientWidth*.41));
    };
    function release(e){
      if(e.pointerId!==touch?.id)return;
      const tap=e.type==='pointerup'&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)<9;
      touch=null;frame.classList.remove('aw-held');
      if(e.type==='pointerup'&&(tap||progress>.32))openWindow();
      else pull(0);
    }
    frame.onpointerup=frame.onpointercancel=frame.onlostpointercapture=release;
    openBtn.onclick=openWindow;
    function finish(){
      if(dead||phase!==3)return;
      phase=4;get('invite').hidden=false;
      later(()=>el.classList.add('aw-joined'),630);
      later(()=>{
        get('end').hidden=false;
        later(()=>{sh.reading=pad;sh.showNext();},1150);
      },2860);
    }
    week.onclick=()=>{
      if(dead||phase!==2)return;
      phase=3;week.hidden=true;
      get('reply').hidden=true;get('date').textContent='19 апреля · вечер';
      get('voice').hidden=false;
      el.classList.add('aw-week-later');
      v.onEnd=finish;
      v.play();
      later(finish,4200);
    };
    return {
      theme:'day',enter(){sh.snow.set(0,true);el.classList.add('aw-active');
        readUntil=K.REDUCE?0:performance.now()+2800;},
      leave(){dead=true;touch=null;timers.forEach(clearTimeout);v.onEnd=null;v.pause();}
    };
  }

  function open(onClose) {
    const sh = K.Shell({ title: 'Апрель 2026', steps: 2, onClose });
    K.run(sh, [collage, evening]);
  }
  window.STOP_PAGES[4] = { open };
})();
