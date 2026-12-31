/* Пейзажи вдоль нити. Только локальные векторные рисунки. */
(() => {
  const tones = [
    ['#b2c9db','#ffdfb4','#7594aa','#345875','#fcf8ed'],
    ['#a1bbd1','#faddbd','#7194b1','#364d69','#f9f8ef'],
    ['#bcbdde','#ffd3bf','#8e8da9','#524e70','#fff7e7'],
    ['#bfd8de','#fae5c4','#859d96','#445f58','#e5e6cf'],
    ['#f2c5b3','#ffe8a6','#9ea589','#51695c','#dfdfb5'],
    ['#f6c2bf','#ffdfb5','#b19394','#62516b','#f4e3d2'],
    ['#90cadd','#fff1bb','#85aa8b','#306661','#bed7ac'],
    ['#c5ced4','#f8efe2','#98a9af','#536572','#e7e6d9'],
    ['#f0c7a6','#ffdeb1','#ac8169','#6e4144','#f7dec5'],
    ['#bbbcd7','#fbd5bb','#938998','#474765','#efe8de']
  ];
  const names = ['Декабрь','Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Октябрь','Ноябрь'];
  const seq = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  function art(month) {
    const [sky,haze,far,ink,ground] = tones[month];
    const winter = month<3 || month===9;
    const sun = [245,99,262,118,202,271,120,207,96,274][month];
    const id = 'view'+month;
    const pine = (x,y,h) => {
      const foliage = month===8 ? '#ae572c' : month===5 ? '#b6757c' : ink;
      return '<g transform="translate('+x+' '+y+') scale('+h/40+')"><path d="M0 1V-36" stroke="'+ink+'" stroke-width="1.6"/>'+
        (winter || month===6 || month===7 ? seq(5,i=>'<path transform="translate(0 '+(-40+i*6)+')" fill="'+ink+'" d="M0 0 L'+(4+i*1.6)+' 11 1 9 0 11 -2 9 -'+(5+i*1.5)+' 12Z"/><path transform="translate(0 '+(-40+i*6)+')" d="M0 1l-'+(4+i*1.4)+' 10 5 -4" fill="'+ground+'" opacity=".65"/>') :
         '<path fill="'+foliage+'" d="M-1 -5Q-17 -5 -12 -20Q-11 -37 -1 -43Q7 -42 10 -24Q16 -3 -1 -5"/><path d="M0 0V-32M0 -12L-7 -23M0 -17L6 -28" stroke="'+ground+'" fill="none" opacity=".66"/>')+'</g>';
    };
    const house = (x,y,k) => `<g transform="translate(${x} ${y}) scale(${k})">
      <path d="M-19 0v-17l10 -11 10 11V0" fill="${ink}"/><path d="M1 0v-17h24V0" fill="${far}"/>
      <path d="M-10 -30h25l13 14H1Z" fill="${winter?ground:'#ad5243'}"/><path d="M-21 -16l11 -14 12 14h26" fill="none" stroke="${ink}" stroke-width="2"/>
      <path d="M9 -25v-10h4v11" fill="${ink}"/><g fill="#ffe392" class="window-light"><path d="M-13 -15h7v8h-7ZM5 -13h5v7H5ZM15 -13h5v7h-5Z"/></g>
      <path stroke="${ink}" d="M-10 -15v8m-3 -4h7"/><path d="M11 -37q-8 -5 1 -11t2 -10" class="smoke" fill="none" stroke="#fff9e8" stroke-linecap="round" stroke-width="3"/>
    </g>`;
    const detail = {
      1: '<path d="M197 85V42h22v43m-22-27h22" stroke="#483843" stroke-width="2" fill="#6a6e78"/><path d="M199 44h18v12h-18Z" fill="#fae39e"/><path d="M203 51h10m-9 -2v3m8 -3v3" stroke="#543e42" stroke-width="2"/>',
      2: '<g class="paper-letter" transform="translate(178 35) rotate(-12)"><path fill="#fff5df" stroke="#8f6257" d="M0 0h36v22H0Z"/><path d="M0 0l18 13L36 0M0 22l13-12m10 0 13 12" fill="none" stroke="#8f6257"/><circle cx="18" cy="13" r="3" fill="#a02a42"/></g>',
      3: '<path d="M36 98Q50 56 93 47M64 60l3 -25M54 73l40 -7" stroke="#714b42" stroke-width="2" fill="none"/>'+seq(5,i=>`<path fill="#c17d79" d="M${[66,88,92,81,57][i]} ${[39,50,67,68,61][i]}q-6 -5 1 -11q8 6 -1 11"/>`),
      4: '<g class="sun-rays" fill="none" stroke="#fff1bc" stroke-width="1.4">'+seq(13,i=>`<path d="M202 29v-13" transform="rotate(${i*15-90} 202 54)"/>`)+'</g>',
      5: seq(12,i=>`<path fill="#fff0eb" class="petal" style="animation-delay:-${i*.69}s" d="M${50+i*24} ${30+(i*19)%45}q-2 -6 6 -6q0 7 -6 6"/>`),
      6: '<g shape-rendering="crispEdges"><path fill="#73503e" d="M88 85V52h54v33Z"/><path fill="#97593d" d="M80 53v-7h9v-7h10v-7h31v7h10v7h10v7Z"/><path fill="#efdb95" d="M93 60h11v11H93Zm33 0h11v11h-11Z"/><path fill="#463231" d="M110 64h10v21h-10Z"/><path stroke="#624333" d="M98 60v11m-5 -6h11m27 -5v11m-5 -6h11"/></g>',
      9: '<path d="M142 68Q195 52 241 67M147 88V39M235 89V39" stroke="#474765" stroke-width="1.8" fill="none"/><g stroke="#99445b" stroke-linecap="round">'+seq(17,i=>`<path d="M${156+i*4} 46v${[3,6,9,15,7,5,11,14,19,10,5,3,7,10,4,3,2][i]}" stroke-width="2"/>`)+'</g>'
    }[month] || '';
    return `<svg class="season-art" aria-hidden="true" viewBox="0 0 380 110" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".73" stop-color="${haze}"/></linearGradient>
      <clipPath id="${id}cut"><path d="M0 39Q180 -27 380 39V95Q187 118 0 95Z"/></clipPath></defs>
      <g clip-path="url(#${id}cut)">
      <path fill="url(#${id})" d="M0 0H380V110H0Z"/>
      <circle class="season-sun" cx="${sun}" cy="${month===4?54:39}" r="19" fill="#fff6cd"/>
      <g class="cloud" opacity=".6" fill="#fff6e3"><path d="M19 48q47 -5 55 -9t35 -1l49 5Zm163 -20 36 -4 13 -4 23 3 55 5Zm56 25 64 -9 62 8Z"/></g>
      <path d="M0 71 Q58 ${month*3+28} 142 62T268 56Q340 31 380 64V110H0" fill="${far}" opacity=".57"/>
      <g fill="${far}">${seq(52,i=>`<path d="M${7*i} 81l5 -${9+(i*79+month*23)%17} 6 22v9h-11Z"/>`)}</g>
      <path d="M0 62Q122 96 205 78T380 61V110H0" fill="${ground}"/>
      <path d="M220 74Q137 86 205 91T179 112H93Q231 98 170 93T220 74" fill="${sky}"/>
      <path d="M155 88h38m-22 8h26m-56 7h43" fill="none" stroke="#fff5d5" stroke-width="1.4"/>
      ${month===6 ? '' : house(month%2?282:94,77,.61)}${month===6 ? '' : house(month%2?248:126,81,.97)}
      ${seq(12,i=>pine(i<6?6+i*12:373-(i-6)*11,86+(i*7)%11,31+(i*13+month*4)%31))}
      <path d="M0 85Q84 86 151 110H0ZM380 83Q296 91 236 110H380" fill="${ink}" opacity=".84"/>
      ${winter ? seq(26,i=>`<circle class="flake" cx="${(i*67)%373}" cy="${(i*31)%83}" r="${i%3*.45+.65}" fill="#fff" style="animation-delay:-${i*.47}s"/>`) : '<path class="birds" d="M161 30q5 -2 8 3 3 -6 8 -6m-2 14q4 -2 6 1 2 -4 6 -4" fill="none" stroke="'+ink+'" stroke-width="1.4"/>'}
      ${detail}
      </g>
      <path class="season-thread" pathLength="1" fill="none" stroke="#a12f43" stroke-width="1.6" d="M0 95Q60 90 132 102T216 102C228 93 214 88 209 99S223 113 228 104Q292 92 380 96"/>
    </svg>`;
  }
  window.seasonPage = (root, el, step) => {
    const month = root.getAttribute('aria-label').split(' ')[0];
    // У сентябрьской сцены остались палитра и звуковой акцент третьего листа «Тумана».
    const index = names.indexOf(month === 'Сентябрь' ? 'Июль' : month);
    if (month === 'Сентябрь') step = 2;
    if(index<0) return;
    root.dataset.season = index;
    root.dataset.leaf = step;
    root.classList.toggle('album', !(index === 1 && step===0));
    const [sky,haze] = tones[index];
    root.style.setProperty('--sky-tint',sky);
    root.style.setProperty('--sun-tint',haze);
    const page = el.querySelector('.page');
    if(index===0 && step===3) el.querySelector('.dec3__msgs')?.insertAdjacentHTML('beforeend',art(0));
    if(page && !page.matches('.nov3,.oct')) page.insertAdjacentHTML('afterbegin',art(index));
    else if(index===9 && !step || index===1 && step===1) {
      const pad = el.querySelector('.scene__pad');
      if(pad) pad.insertAdjacentHTML('afterbegin',art(index));
    }
    // Первый такт каждого листа. Разговоры оставляют больше места голосам.
    const levels = [[.82,.96,.64,.53],[.33,.68],[.72,.83,.48],[.56,.69],[.93,.65],[.66,.94],[.88],[.67,.13],[.93],[.76,.52,.65]];
    window.BGM?.cue(root, levels[index][step] ?? .8, 1450);
    Moments.mount(el,index,step);
  };
})();
