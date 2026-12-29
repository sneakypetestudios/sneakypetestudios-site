// The ninja sloth intro on the home page. home.css does the animating: "intro" on <html> plays it, taking it off ends it.
(() => {
  const LENGTH = 6800;
  const page = document.documentElement.classList;
  const root = document.querySelector('.w-root');
  const sound = window.siteSound; // from sound.js; missing if the browser can't play sound
  let timer, playing;

  function start() {
    clearTimeout(timer);
    page.remove('pre');
    page.add('intro');
    timer = setTimeout(() => {
      page.remove('intro');
      if (playing) sound.duck(false); // the intro's last notes ring out as the jungle comes up
    }, LENGTH);
  }
  function stop() {
    clearTimeout(timer);
    page.remove('intro', 'pre');
    hush();
  }

  // Arriving with the sound already on, such as from the Diver Down page: hold on the empty jungle for a moment so picture and
  // sound begin together. If the browser wants a tap first, or the file is slow, the intro plays without its sound.
  async function startWithSound() {
    page.remove('intro');
    page.add('pre');
    const ready = await Promise.race([
      sound.carriedOn.then(() => sound.load('intro')),
      new Promise((ok) => setTimeout(ok, 1200)),
    ]);
    if (!page.contains('pre')) return; // swiped away or already started
    start();
    if (ready) play();
  }

  if (page.contains('intro')) {
    if (sound && sound.carriedOn && !matchMedia('(prefers-reduced-motion: reduce)').matches) startWithSound();
    else start();
  }
  root.addEventListener('screen', stop);

  // Any click ends the intro; clicking the sloth afterwards plays it again.
  root.addEventListener('click', (e) => {
    if (e.target.closest('.w-snd')) return;
    if (page.contains('intro')) stop();
    else if (e.target.closest('.in-again')) { start(); play(); }
  });

  // Turning the sound on starts the intro over so picture and sound begin together, after a moment of empty jungle.
  root.addEventListener('sound', async () => {
    if (!sound.on) { hush(); return; }
    if (root.dataset.at !== 'studio' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    await sound.load('intro');
    if (!sound.on || root.dataset.at !== 'studio') return;
    stop();
    page.add('pre');
    timer = setTimeout(() => { start(); play(); }, 120);
  });
  async function play() {
    hush();
    if (!sound || !sound.on) return;
    const run = playing = {};
    const track = await sound.load('intro');
    if (!track || playing !== run) return;
    sound.duck(true);
    run.fade = sound.play(track);
  }
  function hush() {
    const run = playing;
    playing = null;
    if (!run || !run.fade) return;
    run.fade();
    sound.duck(false);
  }
})();
