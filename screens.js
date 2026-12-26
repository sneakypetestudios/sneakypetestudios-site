// Moves between the full screens on the home page and the Diver Down page.
// One swipe, scroll or arrow key moves one screen. Any element with data-go="<screen id>" (or "next") goes there when clicked.
// Tells the page about each move with a "screen" event on .w-root.
(() => {
  const root = document.querySelector('.w-root');
  const screens = [...root.querySelectorAll('.w-p')];
  const dots = [...root.querySelectorAll('.dots button')];
  let at = 0, lock = 0;

  function show(i) {
    at = i;
    screens.forEach((s, n) => {
      s.classList.toggle('w-past', n < i);
      s.classList.toggle('w-on', n === i);
      s.classList.toggle('w-next', n > i);
    });
    dots.forEach((d) => d.setAttribute('aria-current', String(d.dataset.go === screens[i].id)));
    root.dataset.at = screens[i].id;
  }

  function go(i) {
    i = Math.max(0, Math.min(screens.length - 1, i));
    if (i === at) return;
    lock = Date.now() + 950;
    show(i);
    root.dispatchEvent(new Event('screen'));
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    e.preventDefault();
    go(b.dataset.go === 'next' ? at + 1 : screens.findIndex((s) => s.id === b.dataset.go));
  });

  // A trackpad keeps sending events after the fingers lift, so wait for a pause or a fresh push.
  // A flick's fading tail never counts as a new swipe, even when a slow page leaves gaps in it.
  let last = 0, prev = 0, sum = 0, armed = true;
  root.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return; // zooming
    const now = Date.now(), d = Math.abs(e.deltaY), gap = e.timeStamp - last;
    if (gap > 450 || (gap > 140 && d > 3 && d >= prev) || (now > lock && d > 20 && d > prev * 1.5)) { armed = true; sum = 0; }
    last = e.timeStamp; prev = d;
    if (now < lock || !armed) return;
    sum += e.deltaY;
    // Firefox can count in lines instead of pixels, and a wheel notch is only 3 lines.
    if (Math.abs(sum) > (e.deltaMode ? 0 : 20)) { armed = false; go(at + (sum > 0 ? 1 : -1)); }
  }, { passive: true });

  // Pinches, and drags while zoomed in, are not swipes.
  let y = null;
  root.addEventListener('touchstart', (e) => {
    y = e.touches.length === 1 && !(window.visualViewport && visualViewport.scale > 1.01) ? e.touches[0].clientY : null;
  }, { passive: true });
  root.addEventListener('touchend', (e) => {
    if (y === null) return;
    const dy = y - e.changedTouches[0].clientY;
    y = null;
    if (Math.abs(dy) > 45 && Date.now() > lock) go(at + (dy > 0 ? 1 : -1));
  });

  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const onControl = e.target.closest && e.target.closest('a,button');
    const step = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, Home: -screens.length, End: screens.length }[e.key]
      || (e.key === ' ' && !onControl ? (e.shiftKey ? -1 : 1) : 0);
    if (step) { e.preventDefault(); go(at + step); }
  });

  // Links such as /#contact open on that screen, without playing the moves in between.
  function fromLink() {
    const i = screens.findIndex((s) => '#' + s.id === location.hash);
    if (i < 0) return;
    root.classList.add('w-cut');
    go(i);
    root.offsetHeight;
    root.classList.remove('w-cut');
  }
  fromLink();
  addEventListener('hashchange', fromLink);
  // The browser also tries to scroll to the linked screen, which would push the page out of place.
  root.addEventListener('scroll', () => { root.scrollTop = 0; });
})();
