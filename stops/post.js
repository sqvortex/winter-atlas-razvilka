/* Миниатюры почтового атласа. Общая рамка и отдельная гравюра для каждой главы. */
(() => {
  const motifs = {
    dec: ['#203851', '#cd4650', 'XII', `
      <path d="M37 9C42 27 23 25 25 42Q20 39 21 32C4 61 47 76 52 49Q54 41 47 29L45 37Q48 20 37 9Z" fill="#ed6453"/>
      <path d="M33 59C17 51 35 41 35 33C48 45 45 58 33 59" fill="#ffca7e"/>
      <path d="M14 62Q20 56 26 63T40 63T58 63" class="cut"/>`],
    jan: ['#355573','#ca5645','I',`
      <path d="M0 50Q26 45 45 51T75 50V70H0Z" fill="#e2eceb"/>
      <path d="M7 30H43V51H7Z" fill="#638197"/><path d="M4 28H46M8 32V54M42 32V54M23 32V46M15 44H34" class="cut" stroke-width="2.4"/>
      <path d="M55 19V53M51 53H59" stroke="#1b364c" stroke-width="2"/>
      <circle cx="55" cy="19" r="7" fill="#f2bc6e"/><circle cx="55" cy="19" r="4" fill="#fff3d4"/>
      <path d="M15 60L38 53M30 64L54 56" stroke="#90a5b8"/>`],
    feb: ['#823444','#f8c992','II',`
      <path d="M12 32L34 16L56 32V57H12Z" fill="#c28970"/>
      <path d="M19 38V12H48V44Z" fill="#ffedcf"/>
      <path d="M24 19H43M24 24H38M24 29H42" stroke="#9e7662" stroke-width="1.3"/>
      <path d="M12 32L34 46L56 32V57H12Z" fill="#e4b99c"/>
      <path d="M12 57L34 41L56 57Z" fill="#fff0d6"/><circle cx="34" cy="43" r="4" fill="#ae3042"/>`],
    mar: ['#366065','#e1b478','III',`
      <path d="M10 56Q24 38 32 37Q49 25 52 10M32 37Q30 25 21 15M41 30Q53 30 60 22" class="cut" stroke-width="1.5"/>
      <g fill="#f9edcd"><ellipse cx="22" cy="17" rx="4" ry="7" transform="rotate(-36 22 17)"/><ellipse cx="47" cy="20" rx="4" ry="7" transform="rotate(-15 47 20)"/><ellipse cx="57" cy="23" rx="3" ry="6" transform="rotate(49 57 23)"/></g>
      <path d="M8 46Q20 28 30 38T53 49T48 36Q39 35 39 49T23 61" stroke="#ef7467" stroke-width="2" fill="none"/>`],
    apr: ['#bf644b','#f4e3bf','IV',`
      <circle cx="34" cy="32" r="17" fill="#ffda91"/><path d="M0 33H68V68H0" fill="#315263"/>
      <path d="M4 36H66M17 40H45M24 45H53M19 51H42M30 57H38" stroke="#f6cb90" stroke-width="1.4"/>
      <path d="M6 22Q11 19 14 24Q17 19 21 19M42 12Q46 10 49 14Q52 10 56 10" class="cut"/>`],
    may: ['#794754','#f0c482','V',`
      <path d="M10 30H58V56H10Z" fill="#e2b583"/><path d="M8 24H60V33H8Z" fill="#fff1d2"/>
      <path d="M32 24H37V56H32ZM10 41H58V45H10Z" fill="#b63649"/>
      <path d="M34 24C7 17 20 3 34 24C49 3 60 17 34 24L21 36M34 24L48 35" class="cut" stroke-width="2"/>`],
    jun: ['#295052','#dca961','VI',`
      <path d="M0 50H68V69H0Z" fill="#90aa77"/>
      <path d="M17 31H52V55H17Z" fill="#e3b67c"/><path d="M12 32H56V26H50V20H44V14H25V20H19V26H12Z" fill="#b75243"/>
      <path d="M28 55V40H39V55M15 32H54" stroke="#4c3933" fill="#694538"/>
      <path d="M21 36H26V43H21ZM42 36H48V43H42Z" fill="#fff1b3"/>
      <path d="M28 68V61H32V55H39V61H46V68Z" fill="#f8dfae"/>`],
    fog: ['#657c8a','#c9aa89','VII – VIII',`
      <circle cx="45" cy="21" r="10" fill="#f1dfbf"/>
      <path d="M0 43Q14 28 32 36T68 31V68H0Z" fill="#98aab1"/>
      <path d="M0 21H27M15 26H47M25 42H64M0 49H50M29 56H66M8 61H27" stroke="#e8ece8" stroke-linecap="round" stroke-width="2"/>
      <path d="M0 39Q15 45 29 40T68 35" stroke="#525c66" stroke-dasharray="4 3" fill="none" stroke-width="1.6"/>`],
    sep: ['#394e63','#bf996c','IX',`
      <circle cx="34" cy="34" r="24" fill="#e1e6e5" stroke="#d3b88b" stroke-width="2"/>
      <circle cx="34" cy="34" r="20" fill="none" stroke="#677784" stroke-width="3" stroke-dasharray="1 9.472"/>
      <path d="M34 19V34L41 22" fill="none" stroke="#394e63" stroke-width="2"/>
      <circle cx="34" cy="34" r="2" fill="#bf996c"/>`],
    oct: ['#844137','#d99957','X',`
      <path d="M13 18H55V56H13Z" fill="#f9eacf"/><path d="M13 16H55V25H13Z" fill="#cf7556"/>
      <path d="M22 11V19M46 11V19" stroke="#f7ce97" stroke-width="3" stroke-linecap="round"/>
      <text x="34" y="46" font-family="Georgia,serif" text-anchor="middle" fill="#6d2b37" font-size="21">15</text>
      <ellipse cx="34" cy="39" rx="15" ry="12" transform="rotate(-15 34 39)" fill="none" stroke="#c63e3c"/>`],
    nov: ['#213651','#f8d08f','XI',`
      <path d="M38 9A19 19 0 1 0 55 35A20 20 0 0 1 38 9Z" fill="#f9d694"/>
      <path d="M6 57H63M9 49V54M15 47V57M21 50V59M27 46V58M33 43V61M39 48V57M45 47V59M51 50V56M57 47V59" class="cut"/>
      <path d="M47 13L49 20L56 22L49 24L47 31L45 24L38 22L45 20Z" fill="#fff7df"/>`],
    end: ['#142c49','#cf9254','МИНСК',`
      <circle cx="34" cy="34" r="24" class="cut" opacity=".55"/>
      <path d="M34 4L38 27L51 17L41 30L64 34L41 38L51 51L38 41L34 64L30 41L17 51L27 38L4 34L27 30L17 17L30 27Z" fill="#ffda98"/>
      <path d="M34 4V64L30 41L34 34L4 34L27 30L34 34L38 27Z" fill="#e58562"/><circle cx="34" cy="34" r="3" fill="#fffbef"/>`]
  };
  const names = ['dec','jan','feb','mar','apr','may','jun','fog','fog','sep','oct','nov','end'];
  const holes = Array.from({length:14},(_,i)=>`M${i*6} 0a3 3 0 0 0 6 0`).join('');
  const side = Array.from({length:17},(_,i)=>`M0 ${i*6}a3 3 0 0 1 0 6`).join('');
  function stamp(i) {
    const [bg, accent, label, art] = motifs[names[i]];
    const flecks = Array.from({length:26},(_,k)=>`<circle cx="${(k*23+6)%63+3}" cy="${(k*k*7+3)%60+4}" r="${k%4 ? .65:1.15}"/>`).join('');
    return `<svg viewBox="0 0 84 102" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 3H81V99H3Z" fill="#fff9e9"/>
      <g fill="#fff9e9"><path d="${holes}" transform="translate(0 3) scale(1 -1)"/><path d="${holes}" transform="translate(0 99)"/><path d="${side}" transform="translate(3 0) scale(-1 1)"/><path d="${side}" transform="translate(81 0)"/></g>
      <path d="M7 7H77V95H7Z" stroke="${bg}" stroke-width="1" fill="none"/>
      <svg x="9" y="9" width="66" height="66" viewBox="0 0 68 68">
        <path d="M0 0H68V68H0Z" fill="${bg}"/><g fill="#fff3d5" opacity=".75">${flecks}</g>
        <g stroke-linejoin="round" stroke-linecap="round">${art}</g>
      </svg>
      <path d="M10 78H74" stroke="${accent}"/>
      <text x="42" y="90" font-family="Georgia,serif" text-anchor="middle" font-size="11" letter-spacing="1.4" fill="${bg}">${label}</text>
    </svg>`;
  }
  window.Postmark = { stamp };
})();
