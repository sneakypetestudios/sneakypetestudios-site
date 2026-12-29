// Sound for the home and Diver Down pages: a looping background for each screen that fades into the next one, and a swipe sound.
// The privacy and terms pages name their backgrounds in data-sounds on <body>, top to bottom: scrolling fades from one to the next.
// Everything stays silent, and nothing is downloaded, until the speaker button is pressed. That choice lasts for the visit (this tab), across all of these pages.
// Each screen plays /audio/<screen id>.mp3. home.js uses window.siteSound to add the intro's sound.
(() => {
  const FADE_IN = 0.8, FADE_OUT = 1.1; // seconds to get about two thirds of the way; the whole change takes about 3 s
  const LOOP_FROM = 0.5, LOOP_LENGTH = 20; // every background repeats exactly after 20 s, so this skips the gap mp3 adds at the ends
  const DRY = ['studio', 'contact']; // screens above water
  const reading = document.body.dataset.sounds; // set on the privacy and terms pages
  const AMBIENT = reading ? 0.4 : 0.6, SWIPE = 0.5; // quieter behind a long read
  const root = reading ? document.body : document.querySelector('.w-root');
  const speaker = root.querySelector('.w-snd');
  const screens = reading ? reading.split(' ') : [...root.querySelectorAll('.w-p')].map((s) => s.id);
  const Context = window.AudioContext || window.webkitAudioContext;
  speaker.hidden = !Context;
  if (!Context) return;
  const files = {}, playing = {};
  let ctx, out, ambient, on = false, at = reading ? screens[0] : root.dataset.at, sleep, endSwipe;

  // carriedOn settles once sound that was on when the visitor arrived is running again. It's missing if the sound was off.
  let carried;
  const carriedOn = wanted() ? new Promise((ok) => { carried = ok; }) : undefined;
  window.siteSound = { get on() { return on; }, load, play, duck, carriedOn };

  // Gives null if the file can't be loaded or played, and tries again the next time it's wanted.
  function load(name) {
    return files[name] = files[name] || (async () => {
      try {
        const res = await fetch('/audio/' + name + '.mp3');
        if (!res.ok) throw 0;
        const bytes = await res.arrayBuffer();
        return await new Promise((ok, no) => ctx.decodeAudioData(bytes, ok, no));
      } catch {
        delete files[name];
        return null;
      }
    })();
  }
  // Glides from wherever the volume is now, so a change of mind halfway never jumps.
  function fade(gain, to, time) {
    gain.setTargetAtTime(to, ctx.currentTime, time);
  }
  // Plays a sound once. Gives a function that fades it out early.
  function play(buffer, volume = 1) {
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.value = volume;
    source.connect(gain).connect(out);
    source.start();
    return () => { fade(gain.gain, 0, 0.05); source.stop(ctx.currentTime + 0.3); };
  }
  // Holds the background down while the intro plays.
  function duck(down) {
    if (ctx) fade(ambient.gain, down ? AMBIENT * 0.3 : AMBIENT, down ? 0.1 : 1);
  }

  // Brings in the background for the screen showing now and lets every other one go.
  async function mix() {
    const name = at;
    const buffer = await load(name);
    if (!on || name !== at) return;
    for (const id in playing) if (id !== name) drop(id);
    if (buffer) {
      let p = playing[name];
      if (!p) {
        p = playing[name] = { source: ctx.createBufferSource(), gain: ctx.createGain() };
        p.source.buffer = buffer;
        p.source.loop = true;
        p.source.loopStart = LOOP_FROM;
        p.source.loopEnd = LOOP_FROM + LOOP_LENGTH;
        p.gain.gain.value = 0;
        p.source.connect(p.gain).connect(ambient);
        p.source.start(0, LOOP_FROM);
      }
      clearTimeout(p.end);
      fade(p.gain.gain, 1, FADE_IN);
    }
    // Have the screens on either side ready, so the next swipe fades straight away.
    const i = screens.indexOf(name);
    for (const id of [screens[i + 1], screens[i - 1]]) if (id) load(id);
  }
  function drop(id) {
    const p = playing[id];
    fade(p.gain.gain, 0, FADE_OUT);
    clearTimeout(p.end);
    p.end = setTimeout(() => { p.source.stop(); p.source.disconnect(); p.gain.disconnect(); delete playing[id]; }, FADE_OUT * 7000);
  }

  const swipeName = (from, to) => 'swipe-' + (DRY.includes(from) && DRY.includes(to) ? 'air' : 'water')
    + (screens.indexOf(to) > screens.indexOf(from) ? '-down' : '-up');
  root.addEventListener('screen', async () => {
    const from = at, asked = performance.now();
    at = root.dataset.at;
    if (!on) return;
    mix();
    const buffer = await load(swipeName(from, at));
    // A swipe sound that arrives after the screen has moved is worse than none.
    if (!buffer || !on || performance.now() - asked > 250) return;
    if (endSwipe) endSwipe(); // quick swipes take over from each other instead of piling up
    endSwipe = play(buffer, SWIPE);
  });

  // Each background covers an equal share of the page. Small moves around a border don't flip it back and forth.
  function follow() {
    const room = document.documentElement.scrollHeight - innerHeight;
    const place = room > 0 ? Math.max(0, Math.min(1, scrollY / room)) * screens.length : 0;
    const i = screens.indexOf(at);
    if (place > i - 0.08 && place < i + 1.08) return;
    at = screens[Math.min(screens.length - 1, Math.floor(place))];
    if (on) mix();
  }
  if (reading && screens.length > 1) {
    follow();
    addEventListener('scroll', follow, { passive: true });
  }

  function remember(value) {
    try { sessionStorage.setItem('sound', value); } catch { /* private browsing */ }
  }
  function wanted() {
    try { return sessionStorage.getItem('sound') === 'on'; } catch { return false; }
  }
  function open() {
    if (ctx) return;
    ctx = new Context();
    out = ctx.createGain();
    ambient = ctx.createGain();
    ambient.gain.value = AMBIENT;
    ambient.connect(out).connect(ctx.destination);
  }
  function set(value) {
    on = value;
    speaker.setAttribute('aria-pressed', String(on));
    clearTimeout(sleep);
    if (on) {
      ctx.resume();
      fade(out.gain, 1, 0.1);
      if (!reading) for (const way of ['down', 'up']) for (const kind of ['water', 'air']) if (kind === 'water' || screens.includes('studio')) load('swipe-' + kind + '-' + way);
      mix();
    } else if (ctx) {
      fade(out.gain, 0, 0.15);
      sleep = setTimeout(() => ctx.suspend(), 1000);
    }
  }
  speaker.addEventListener('click', () => {
    open();
    set(!on);
    remember(on ? 'on' : 'off');
    root.dispatchEvent(new Event('sound'));
  });

  // Coming from the other page with the sound on: carry on, or wait for the first tap or key where the browser asks for one.
  const GESTURES = ['pointerup', 'touchend', 'keydown'];
  function carryOn(e) {
    if (e && e.target.closest && e.target.closest('.w-snd')) return;
    open();
    ctx.resume();
    if (ctx.state === 'running') started();
    else ctx.addEventListener('statechange', started);
  }
  function started() {
    if (ctx.state !== 'running') return;
    ctx.removeEventListener('statechange', started);
    GESTURES.forEach((g) => removeEventListener(g, carryOn, true));
    if (!on && wanted()) set(true);
    carried();
  }
  if (wanted()) {
    GESTURES.forEach((g) => addEventListener(g, carryOn, true));
    carryOn();
  }

  // Fade out on the way to another page, and go quiet in a background tab.
  root.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="/"]');
    if (on && a && !e.metaKey && !e.ctrlKey && !e.shiftKey) fade(out.gain, 0, 0.12);
  });
  document.addEventListener('visibilitychange', () => {
    if (!on) return;
    clearTimeout(sleep);
    if (document.hidden) {
      fade(out.gain, 0, 0.1);
      sleep = setTimeout(() => ctx.suspend(), 600);
    } else {
      ctx.resume();
      fade(out.gain, 1, 0.4);
    }
  });
  // Back button: the page returns as it was, so match a choice made on the other page since.
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    if (wanted()) { open(); set(true); } else if (on) set(false);
  });
})();
