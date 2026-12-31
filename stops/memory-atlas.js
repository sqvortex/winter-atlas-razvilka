/* Индексы совпадают с картой. Август остаётся изгибом пути без отдельного значка. */
(() => {
  const motifs = [
    ['Первое сообщение','M4 5h16v11h-8l-5 4v-4H4z M7 9h10M7 12h6'],
    ['Огонёк в метель','M12 21C4 20 4 14 8 9l1 4c3-4 3-7 2-10 10 7 11 17 1 18Z M12 20q-4-3 1-7q4 5-1 7'],
    ['Письмо','M3 6h18v13H3z M3 6l9 8 9-8M3 19l6-7m6 0 6 7'],
    ['Разговор в марте','M6 4h12v15H6z M9 2v4m6-4v4M6 8h12M12 12c-3-3-5 1 0 4 5-3 3-7 0-4'],
    ['Доброе утро','M3 16h18M7 19h10M7 15a5 5 0 0 1 10 0M12 3v4M4 7l3 2m10 0 3-2'],
    ['Подарки','M4 11h16v9H4z M3 7h18v4H3zM12 7v13M12 7C1 7 8-3 12 7c4-10 11 0 0 0'],
    ['Наш дом','M3 11l9-8 9 8M6 9v11h12V9M10 20v-6h4v6'],
    ['Цветы в тумане','M12 21V10C9 10 6 7 7 3l3 2 2-3 2 3 3-2q1 7-5 7M12 19q-6 0-8-6 6 0 8 6Zm0-2q6 0 8-6-6 0-8 6Z'],
    null,
    ['30 сентября','M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 3'],
    ['Ночь на 15 октября','M14 3a9 9 0 1 0 7 12A9 9 0 0 1 14 3ZM18 4v6m-3-3h6'],
    ['Первый сон на звонке','M5 4h4l1 5-2 2q2 4 6 5l2-2 5 1v4q-1 3-7 1Q4 16 3 7q0-3 2-3ZM17 2v8m-4-4h8']
  ];
  function stitch(index, pin, knot) {
    if(!motifs[index] || pin.classList.contains('has-memory'))return;
    const [title,path]=motifs[index];
    const icon=`<svg class="memory-pin" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#fffaf0" stroke="#ad8056" stroke-width=".95"/>
      <circle cx="16" cy="16" r="12.8" fill="none" stroke="#be9566" stroke-width=".8" stroke-dasharray="2.6 2"/>
      <path d="${path}" transform="translate(4 4)" stroke="var(--thread)" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
    for(const button of [pin,knot]){
      button.classList.add('has-memory');
      button.setAttribute('aria-label',button.getAttribute('aria-label')+'. Пройдено. '+title);
      button.insertAdjacentHTML('beforeend',icon);
    }
  }

  // Полупрозрачные акварельные поля под маршрутом. Толщина и цвет красной нити независимы от света.
  const palettes=[
    ['winter','#abccdf','#fff9ec','#92b5d2','#526e87'],
    ['spring','#c5dabe','#fff8db','#efaaa9','#667e54'],
    ['summer','#9fcab4','#fff4ba','#e3b65e','#627b49'],
    ['autumn','#edb276','#fff1db','#b77260','#8c583d']
  ];
  const branch='M-6 78Q48 69 102 2M29 66Q45 50 42 21M53 51Q76 43 109 46M71 33Q80 13 78 1';
  function sprig(i){
    const shapes=[
      '<path d="M0 0v-22M-7-7 0-3l7-4M-6-13 0-9l6-4M-5-19 0-15l5-4"/><circle cx="-4" cy="0" r="2.5" fill="#a24a4b" stroke="none"/>',
      '<path d="M0 0C-22 2-14-14-4-7C-9-24 8-24 4-7C15-16 21 3 0 0Z" fill="#fae2dc" stroke="#a36260"/><circle cy="-4" r="2" fill="#ba824a"/>',
      '<path d="M0 0Q-13-13 1-29Q14-11 0 0ZM0 0V-24M0-12l5-6M0-7l-6-7" fill="#aec489"/>',
      '<path d="M0 0-10-6l4-2-8-10 9 2 4-11 5 11 10-2-7 10 3 2Z M0 2v-22M0-6l7-7M0-8l-8-6" fill="#d79156"/>'
    ];
    return '<path d="'+branch+'"/>'+[[12,73,-36],[31,63,14],[43,36,-43],[49,54,-8],[62,44,55],[82,45,110],[78,22,-24],[93,13,60]].map(([x,y,r],j)=>
      `<g transform="translate(${x} ${y}) rotate(${r}) scale(${j%2 ? .74 : 1})">${shapes[i]}</g>`).join('');
  }
  function light(map,defs,anchor){
    const ns='http://www.w3.org/2000/svg';
    const layer=document.createElementNS(ns,'g');
    layer.setAttribute('pointer-events','none');
    layer.setAttribute('aria-hidden','true');
    map.insertBefore(layer,anchor);
    for(const [i,[name,sky,paper,sun,ink]] of palettes.entries()){
      const grad=document.createElementNS(ns,'linearGradient');
      grad.id='atlas-'+name;grad.setAttribute('x2','.74');grad.setAttribute('y2','1');
      grad.innerHTML=`<stop stop-color="${sky}" stop-opacity=".76"/><stop offset=".46" stop-color="${paper}" stop-opacity=".23"/><stop offset="1" stop-color="${sun}" stop-opacity=".68"/>`;
      defs.append(grad);
      const g=document.createElementNS(ns,'g');
      g.setAttribute('class','season-wash');
      g.innerHTML=`<rect width="1000" height="1000" fill="url(#atlas-${name})"/><g class="map-sprig" stroke="${ink}" stroke-width="1.1" fill="none" opacity=".8" stroke-linecap="round" stroke-linejoin="round">${sprig(i)}</g>`;
      layer.append(g);
    }
    let lastSize='';
    return (x,y,w,h,scale)=>{
      layer.setAttribute('transform',`translate(${x} ${y}) scale(${w/1000} ${h/1000})`);
      const key=(w*scale).toFixed(1)+' '+(h*scale).toFixed(1);
      if(key===lastSize)return;
      lastSize=key;
      for(const sprig of layer.querySelectorAll('.map-sprig')){
        const k=Math.min(1,w*scale/420);
        sprig.setAttribute('transform',`scale(${1000*k/(w*scale)} ${1000*k/(h*scale)})`);
      }
    };
  }
  function season(app,index){
    const key=index<3?0:index<6?1:index<10?2:3;
    app.dataset.mapSeason=palettes[key][0];
    app.classList.toggle('map-mist',index===7 || index===9);
    window.BGM?.season(index===9 ? 7 : index);
  }
  window.MemoryAtlas={stitch,light,season};
})();
