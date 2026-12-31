// Before the first paint: hides what will fly in. If the animation does not start, everything shows after two seconds.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('motion');
  setTimeout(() => { if (!window.motionReady) document.documentElement.classList.remove('motion'); }, 2000);
}
