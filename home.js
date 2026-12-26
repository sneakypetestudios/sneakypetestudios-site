// The ninja sloth intro on the home page. home.css does the animating: "intro" on <html> plays it, taking it off ends it.
(() => {
  const LENGTH = 6800;
  const page = document.documentElement.classList;
  const root = document.querySelector('.w-root');
  const speaker = root.querySelector('.in-snd');
  let timer, soundOn = false, ctx, track, playing;

  function start() {
    clearTimeout(timer);
    page.remove('pre');
    page.add('intro');
    timer = setTimeout(() => page.remove('intro'), LENGTH);
  }
  function stop() {
    clearTimeout(timer);
    page.remove('intro', 'pre');
    hush();
  }

  if (page.contains('intro')) start();
  root.addEventListener('screen', stop);

  // Any click ends the intro; clicking the sloth afterwards plays it again.
  root.addEventListener('click', (e) => {
    if (e.target.closest('.in-snd')) toggleSound();
    else if (page.contains('intro')) stop();
    else if (e.target.closest('.in-again')) { start(); play(); }
  });

  // Browsers only allow sound after a click, so it stays off until the speaker button is pressed.
  async function toggleSound() {
    soundOn = !soundOn;
    speaker.setAttribute('aria-pressed', String(soundOn));
    if (!soundOn) { hush(); return; }
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    track = track || load();
    await track;
    if (!soundOn || root.dataset.at !== 'studio') return;
    // Start the intro over so picture and sound begin together, after a moment of empty jungle.
    clearTimeout(timer);
    page.remove('intro');
    page.add('pre');
    timer = setTimeout(() => { start(); play(); }, 120);
  }
  // Gives null if the file can't be loaded or played, so the picture still runs; the next press tries again.
  async function load() {
    try {
      const bytes = await (await fetch('/audio/intro.mp3')).arrayBuffer();
      return await new Promise((ok, no) => ctx.decodeAudioData(bytes, ok, no));
    } catch {
      track = null;
      return null;
    }
  }
  async function play() {
    hush();
    if (!soundOn) return;
    const run = playing = {};
    const sound = await track;
    if (!sound || playing !== run) return;
    run.source = ctx.createBufferSource();
    run.volume = ctx.createGain();
    run.source.buffer = sound;
    run.source.connect(run.volume).connect(ctx.destination);
    run.source.start();
  }
  function hush() {
    const run = playing;
    playing = null;
    if (!run || !run.source) return;
    run.volume.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    run.source.stop(ctx.currentTime + 0.3);
  }
})();
