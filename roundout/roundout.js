// What moves on the Roundout page: the trailer window, habits that check themselves off, reminder tones, the spoken sample and the themes.
// screens.js moves between the screens and sends a "screen" event each time.
(() => {
  const root = document.querySelector('.w-root');
  const all = (selector) => [...root.querySelectorAll(selector)];
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const press = (buttons, k) => buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === k)));
  const show = (items, k) => items.forEach((p, n) => p.setAttribute('aria-hidden', String(n !== k)));

  let timers = []; // for the screen showing; cleared when it changes or the visitor takes over
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const stop = () => { timers.forEach(clearTimeout); timers = []; };

  // Habits: all but the last one check themselves off. The habits ring fills by a quarter for each.
  const habits = all('.hb');
  const isDone = (b) => b.getAttribute('aria-pressed') === 'true';
  function setHabit(b, done) {
    b.setAttribute('aria-pressed', String(done));
    const n = habits.filter(isDone).length;
    root.classList.toggle('win', n === habits.length);
    root.style.setProperty('--hab', n * 25);
  }
  habits.forEach((b) => b.addEventListener('click', () => { stop(); setHabit(b, !isDone(b)); }));

  // Tones take turns until one is picked.
  const tones = all('.chips button'), notes = all('.nt');
  let tone = 0;
  function setTone(k) { tone = k; press(tones, k); show(notes, k); }
  function nextTone() { later(() => { setTone((tone + 1) % tones.length); nextTone(); }, 3000); }
  tones.forEach((b, k) => b.addEventListener('click', () => { stop(); setTone(k); }));

  // Themes, from the app's dark colors. Habits: ring, words, words on the ring. Workouts: ring, words.
  const VIOLET = ['#9b7bff', '#b9a3ff'], ORANGE = ['#ff8a2a', '#ffa25c'];
  const THEMES = [
    ['#ff8a2a', '#ffa25c', '#1f0e00', ...VIOLET], // Ember
    ['#ff4f5e', '#ff8590', '#2a0508', ...VIOLET], // Ruby
    ['#8c7bff', '#ada1ff', '#120a33', ...ORANGE], // Iris
    ['#ff5d8f', '#ff8fb0', '#2a0613', ...ORANGE], // Rose
    ['#e6eaf0', '#ffffff', '#0e1217', ...ORANGE], // Pearl
    ['#c77dff', '#d7a3ff', '#1f0833', ...ORANGE], // Plum
    ['#2dd4bf', '#5eead4', '#042f2e', ...VIOLET], // Teal
    ['#b6f23a', '#cbf77a', '#162200', ...ORANGE], // Venom
  ];
  // Custom drifts through these. Habits, water, steps, workouts.
  const MIXES = [
    ['#ff8fb3', '#ffd0dc', '#cba6ff', '#ffc9a3'],
    ['#5f93bf', '#c98d52', '#93a1af', '#4f998c'],
    ['#00b4e8', '#ff3d57', '#ffd21f', '#b4bcc7'],
    ['#e8703a', '#f0b435', '#2fa090', '#f3e2ba'],
    ['#b0436a', '#6266c4', '#3f868e', '#8f5ca8'],
    ['#fff0c2', '#cfe7ff', '#d3f5dc', '#f0dcff'],
    ['#ff4d4d', '#ffd83d', '#35d67a', '#4d8dff'],
    ['#ff6b57', '#ffc15e', '#e0668f', '#9a6bd0'],
    ['#2f86ff', '#7df0d6', '#1fb8d3', '#b9ecff'],
    ['#7fae55', '#d9a066', '#c3d977', '#4f9a7c'],
  ];
  const swatches = all('.sws button'), CUSTOM = THEMES.length;
  let theme = 0, mix = 0;
  function paint() {
    const custom = theme === CUSTOM, m = MIXES[mix];
    const lighter = (c) => `color-mix(in srgb, ${c} 72%, #fff)`;
    const [h, l, on, w, wl] = custom
      ? [m[0], lighter(m[0]), m[0] === '#b0436a' ? '#fff' : '#14171c', m[3], lighter(m[3])]
      : THEMES[theme];
    // Water blue and steps green only change in Custom.
    const wa = custom ? m[1] : '#2f9bff', st = custom ? m[2] : '#3ddc6b';
    const wal = custom ? lighter(wa) : '#6bb8ff', stl = custom ? lighter(st) : '#5fe688';
    for (const [name, color] of Object.entries({ h, l, on, w, wl, wa, wal, st, stl })) root.style.setProperty('--' + name, color);
    root.classList.toggle('custom', custom);
    press(swatches, theme);
  }
  function drift() {
    if (theme !== CUSTOM || calm()) return;
    later(() => { mix = (mix + 1) % MIXES.length; paint(); drift(); }, 2400);
  }
  swatches.forEach((b, k) => b.addEventListener('click', () => {
    stop();
    // Choosing Custom again skips to the next mix.
    mix = k === CUSTOM && theme === CUSTOM ? (mix + 1) % MIXES.length : 0;
    theme = k;
    paint();
    drift();
  }));

  // Play sample: the app's own chime, then a reminder read by a voice on the visitor's device. Each press reads another line.
  // Nothing is downloaded until then.
  const play = root.querySelector('.play'), lines = all('.said p');
  const synth = window.speechSynthesis, Context = window.AudioContext || window.webkitAudioContext;
  let ctx, chime, line = -1, run = null, saying;
  async function loadChime() {
    const res = await fetch('/audio/roundout-chime.mp3');
    if (!res.ok) throw new Error('No chime');
    const bytes = await res.arrayBuffer();
    return new Promise((ok, no) => ctx.decodeAudioData(bytes, ok, no));
  }
  async function sample() {
    if (run) { quiet(); return; }
    const mine = run = {};
    const over = () => { if (run === mine) quiet(); };
    const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
    line = (line + 1) % lines.length;
    show(lines, line);
    root.classList.add('talk');
    // iPhones only let a page speak from a tap, so a silent word goes first and the line follows the chime.
    if (synth) {
      synth.cancel();
      const hush = new SpeechSynthesisUtterance(' ');
      hush.volume = 0;
      synth.speak(hush);
    }
    if (Context) {
      try {
        ctx = ctx || new Context();
        ctx.resume();
        chime = chime || loadChime();
        chime.catch(() => { chime = null; });
        const sound = await Promise.race([chime, wait(1500)]);
        if (run !== mine) return;
        if (sound) {
          mine.source = ctx.createBufferSource();
          mine.source.buffer = sound;
          mine.source.connect(ctx.destination);
          mine.source.start();
          await wait(1000);
        }
      } catch { /* the voice still plays */ }
    }
    if (run !== mine) return;
    if (!synth) { setTimeout(over, 4500); return; }
    const voice = bestVoice(synth.getVoices());
    saying = new SpeechSynthesisUtterance(lines[line].textContent.replace(/[“”]/g, ''));
    saying.lang = voice ? voice.lang : 'en-US';
    if (voice) saying.voice = voice;
    saying.onend = saying.onerror = over;
    synth.speak(saying);
    setTimeout(over, 9000); // some browsers never say that they finished
  }
  // The best English voice on the device. One that sends the words to a server is only used if there is no other.
  function bestVoice(voices) {
    const rank = (v) => (v.localService ? 20 : 0) + (/premium|enhanced|natural/i.test(v.name) ? 8 : 0)
      + (/\b(ava|zoe|samantha|aria|jenny)\b/i.test(v.name) ? 4 : 0) + (/en.US/i.test(v.lang) ? 2 : 0) + (v.default ? 1 : 0);
    return voices.filter((v) => /^en/i.test(v.lang)).sort((a, b) => rank(b) - rank(a))[0];
  }
  function quiet() {
    if (!run) return;
    const { source } = run;
    run = null;
    if (source) source.stop();
    if (synth) synth.cancel();
    root.classList.remove('talk');
    show(lines, -1);
  }
  play.addEventListener('click', sample);
  addEventListener('pagehide', quiet);

  // Trailer: a window over the dimmed page. The player loads from YouTube when it opens and is removed when it closes, which
  // also stops its sound. Without this script, or in a browser without <dialog>, the button is a link to the video on YouTube.
  const watch = root.querySelector('.watch'), trailer = document.querySelector('.trailer');
  watch.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || !trailer.showModal) return;
    e.preventDefault();
    const player = document.createElement('iframe');
    player.title = 'Roundout trailer';
    player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin'; // YouTube won't play without it
    player.src = `https://www.youtube-nocookie.com/embed/${watch.pathname.slice(1)}?autoplay=1&playsinline=1&rel=0`;
    trailer.firstElementChild.append(player);
    trailer.showModal();
  });
  // The X and anywhere outside the video close it. So does Escape, which the browser handles.
  trailer.addEventListener('click', (e) => { if (e.target === trailer || e.target.closest('button')) trailer.close(); });
  trailer.addEventListener('close', () => trailer.querySelector('iframe').remove());
  // Keeps screens.js from changing the screen behind it.
  addEventListener('keydown', (e) => { if (trailer.open) e.stopImmediatePropagation(); }, true);

  function arrive() {
    stop();
    quiet();
    const at = root.dataset.at;
    if (at === 'habits') {
      habits.forEach((b, k) => setHabit(b, calm() && k < habits.length - 1));
      if (!calm()) habits.slice(0, -1).forEach((b, k) => later(() => setHabit(b, true), 1300 + k * 750));
    } else {
      root.classList.remove('win');
      root.style.removeProperty('--hab');
    }
    if (at === 'tones' && !calm()) nextTone();
    if (at === 'themes') drift();
  }
  root.addEventListener('screen', arrive);
  show(lines, -1);
  arrive();
})();
