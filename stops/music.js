// Фоновая музыка сайта.
//
// Запуск: после входа по слову (LOCK_GATE). Если браузер не дал звук без жеста —
// стартуем с первого касания/клавиши. Голосовые (StopKit.voice) приглушают музыку.
// Громкость — через Web Audio (на iPhone audio.volume не работает), запасной путь — audio.volume.
// Для финала: window.BGM.fadeOut(ms) / window.BGM.fadeIn(ms).
(() => {
  const SRC = 'media/music/winter-memories.mp3';
  const KEY = 'liza.music';
  const VOL = 0.06;      // обычная громкость
  const DUCK = 0.0125;   // под голосовыми

  const readPref = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } };
  const savePref = (v) => { try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) { /* приватный режим */ } };

  const audio = new Audio();
  audio.loop = true; audio.preload = 'none'; audio.src = SRC;
  audio.setAttribute('playsinline', '');

  const foreground = new Set();
  let on = readPref(), ducked = false, held = false, started = false, broken = false;
  let ctx = null, gain = null, unduckT = 0, pauseT = 0;

  // ---------- громкость ----------
  // Акцент принадлежит открытой сцене. Запоздавшие события закрытого листа игнорируются.
  let owner = null, mix = 1;
  // Один стереоисточник. Меняются окраска верхнего регистра и динамика, без наложения копий.
  const moods = [
    [12400,-1,1],[4400,-4,.79],[7600,-2,.86],
    [9800,-1,.89],[15000,0,.98],[12000,-.5,.96],
    [16800,0,1],[2800,-6,.68],null,null,[8200,-2,.92],[5700,-3,.82],[15500,0,1]
  ];
  let tone=null,air=null,mood=moods[0];
  function color(ms){
    if(!tone)return;
    const t=ctx.currentTime;
    for(const [param,value] of [[tone.frequency,mood[0]],[air.gain,mood[1]]]){
      const current=param.value;
      param.cancelScheduledValues(t);
      param.setValueAtTime(current,t);
      param.linearRampToValueAtTime(value,t+ms/1000);
    }
  }
  function season(i){
    mood=moods[i] || moods[0];
    color(2300);
    if(started && on && !held)ramp(1800);
  }
  const level = () => !on || held ? 0 : Math.min(VOL*mix*mood[2], ducked ? DUCK : VOL);
  function cue(scene, amount, ms = 1300) {
    if(!scene || !scene.isConnected || scene.hidden || scene.dataset.departing) return;
    owner = scene;
    mix = Math.max(0,Math.min(1,amount));
    if(started && on && !held) ramp(ms);
  }
  function release(scene) {
    scene.dataset.departing = 'true';
    if(owner!==scene)return;
    owner=null; mix=1;
    if(started && on && !held) ramp(1400);
  }
  function ensureGraph() {
    if (ctx || broken) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      gain = ctx.createGain(); gain.gain.value = 0;
      tone=ctx.createBiquadFilter();tone.type='lowpass';tone.Q.value=-4;
      air=ctx.createBiquadFilter();air.type='highshelf';air.frequency.value=2500;
      color(0);
      ctx.createMediaElementSource(audio).connect(tone).connect(air).connect(gain).connect(ctx.destination);
      audio.volume = 1;
    } catch (e) { tone=air=null; ctx = null; gain = null; }
  }
  let rafVol = 0;
  function ramp(ms) {
    const to = level();
    clearTimeout(pauseT);
    if (!broken && to > 0 && audio.paused && started && !document.hidden) audio.play().catch(retryOnGesture);
    if (gain) {
      const t = ctx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(to, t + ms / 1000);
    } else {
      cancelAnimationFrame(rafVol);
      const from = audio.volume, t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / ms);
        audio.volume = from + (to - from) * (k * k * (3 - 2 * k));
        if (k < 1) rafVol = requestAnimationFrame(step);
      };
      rafVol = requestAnimationFrame(step);
    }
    // полностью выключено — останавливаем, чтобы не тратить батарею
    if (to === 0 && (!on || held)) pauseT = setTimeout(() => { if (level() === 0) audio.pause(); }, ms + 80);
  }

  // ---------- старт ----------
  function retryOnGesture(err) {
    if (err.name === 'NotAllowedError' && on && !broken) {
      started = false;
      arm();
    }
  }
  function start() {
    if (started || broken) return;
    ensureGraph();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!gain) audio.volume = 0;
    if (!on) { started = true; disarm(); show(); return; }
    audio.play().then(() => {
      started = true; disarm(); show();
      ramp(4000);
    }).catch(() => { /* ждём жеста */ });
  }
  const GESTURES = ['pointerdown', 'keydown', 'touchend'];
  const onGesture = () => { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); start(); };
  const arm = () => GESTURES.forEach((e) => window.addEventListener(e, onGesture, { capture: true, passive: true }));
  const disarm = () => GESTURES.forEach((e) => window.removeEventListener(e, onGesture, { capture: true }));

  audio.addEventListener('error', () => {
    broken = true; started = false; disarm();
    if (btn) { sync(); show(); }
  });

  document.addEventListener('visibilitychange', () => {
    if (!started) return;
    if (document.hidden) audio.pause();
    else if (level() > 0) { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); audio.play().catch(retryOnGesture); }
  });

  // ---------- кнопка ----------
  let btn = null;
  function build() {
    document.body.classList.add('has-bgm');
    btn = document.createElement('button');
    btn.className = 'bgm'; btn.type = 'button';
    btn.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path class="bgm__note" d="M9 17.5V6.5l9-2v11"/>
        <ellipse class="bgm__head" cx="7" cy="17.6" rx="2.3" ry="1.8"/>
        <ellipse class="bgm__head" cx="16" cy="15.6" rx="2.3" ry="1.8"/>
        <path class="bgm__beam" d="M9 9.2l9-2"/>
        <path class="bgm__off" d="M4.5 4.5l15 15"/>
      </svg>`;
    document.body.append(btn);
    sync();
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (broken) {
        broken = false; on = true; savePref(on); sync();
        audio.load(); arm(); start();
        return;
      }
      on = !on; savePref(on); sync();
      if (!started) { start(); return; }
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      ramp(on ? 1200 : 500);
    });
  }
  function sync() {
    if (broken) {
      btn.classList.add('is-off');
      btn.setAttribute('aria-pressed','false');
      btn.setAttribute('aria-label','Загрузить музыку ещё раз');
      return;
    }
    btn.classList.toggle('is-off', !on);
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Выключить музыку' : 'Включить музыку');
  }
  function show() { if (btn) btn.classList.add('is-shown'); }

  // ---------- API ----------
  window.BGM = {
    cue, release, season,
    // голосовое началось / закончилось
    duck(v, source) {
      if(v) foreground.add(source); else if(!foreground.delete(source)) return;
      v = foreground.size > 0;
      clearTimeout(unduckT);
      if (v) { if (!ducked) { ducked = true; ramp(450); } }
      // небольшая пауза, чтобы между голосовыми подряд музыка не «прыгала»
      else unduckT = setTimeout(() => { ducked = false; ramp(1600); }, 700);
    },
    fadeOut(ms = 2500) { held = true; const keep=mood; mood=[950,-9,0]; color(ms); mood=keep; ramp(ms); },
    fadeIn(ms = 2500) { held = false; color(ms); ramp(ms); },
  };

  const init = () => {
    build();
    (window.LOCK_GATE || Promise.resolve()).then(() => { arm(); start(); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
