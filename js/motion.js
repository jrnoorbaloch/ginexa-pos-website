// All movement of the website. Without JavaScript, or with "reduce motion", the pages are complete and still.
if (window.gsap && document.documentElement.classList.contains('motion')) {
  gsap.registerPlugin(ScrollTrigger, ScrollSmoother);
  const mm = gsap.matchMedia(), all = (s, p = document) => gsap.utils.toArray(s, p);
  let smoother;

  // Smooth scroll for a mouse or touchpad on a wide window; phones keep their own.
  mm.add('(min-width: 961px) and (hover: hover)', () => {
    smoother = ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 1.1, effects: true });
    document.documentElement.classList.add('smooth');
    return () => { smoother.kill(); smoother = null; document.documentElement.classList.remove('smooth'); };
  });
  function jump(hash, soft) { const t = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1))); if (t && smoother) { smoother.scrollTo(t, soft, 'top 100px'); return true; } }
  addEventListener('load', () => { ScrollTrigger.refresh(); jump(location.hash, false); });
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && jump(a.hash, true)) { e.preventDefault(); history.pushState(null, '', a.hash); document.getElementById(a.hash.slice(1)).focus({ preventScroll: true }); } });
  addEventListener('hashchange', () => jump(location.hash, false));

  // first view
  const first = all('[data-in]');
  if (first.length) gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from(first.filter(e => e.tagName !== 'IMG'), { y: 44, autoAlpha: 0, duration: .9, stagger: .09 })
    .from(first.filter(e => e.tagName === 'IMG'), { y: 70, rotation: 5, scale: .82, autoAlpha: 0, duration: 1.2, stagger: .12, ease: 'back.out(1.5)' }, .15);
  window.motionReady = true;

  // things in the air: a slow swing, and they follow the mouse a little
  all('.air').forEach((e, i) => gsap.to(e.firstElementChild, { y: i % 2 ? 16 : -16, rotation: i % 2 ? -6 : 6, duration: 2.6 + i * .5, repeat: -1, yoyo: true, ease: 'sine.inOut', scrollTrigger: { trigger: e, toggleActions: 'play pause resume pause' } }));
  const scene = document.querySelector('.scene');
  if (scene) {
    mm.add('(hover: hover)', () => {
      const moves = all('[data-deep]', scene).map(e => [+e.dataset.deep, gsap.quickTo(e, 'x', { duration: .9, ease: 'power3' }), gsap.quickTo(e, 'yPercent', { duration: .9, ease: 'power3' })]);
      const go = e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; for (const [d, mx, my] of moves) { mx(-x * d); my(-y * d * .12); } };
      addEventListener('pointermove', go); return () => removeEventListener('pointermove', go);
    });
    gsap.to(scene, { y: 90, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  // rings turn slowly, the pictures on them stay upright
  all('.spin').forEach(e => { const o = { duration: 46, repeat: -1, ease: 'none', scrollTrigger: { trigger: e, toggleActions: 'play pause resume pause' } }; gsap.to(e, { rotation: 360, ...o }); gsap.to(e.children, { rotation: -360, ...o }); });
  // lines draw themselves, bars grow
  all('.draw').forEach(e => { const l = e.getTotalLength(); gsap.fromTo(e, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', scrollTrigger: { trigger: e, start: 'top 92%', once: true } }); });
  all('.bars').forEach(e => gsap.from(e.children, { scaleY: .15, transformOrigin: '50% 100%', duration: .9, stagger: .05, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 92%', once: true } }));

  // cards come up, big pictures lie down flat; nothing is ever hidden while it waits
  ScrollTrigger.batch('.cell, .kind, .way, .offer, .how li, .fact4, .mods li, .pts > div', { start: 'top 95%', once: true, onEnter: b => gsap.from(b, { y: 80, rotationX: -14, transformPerspective: 900, transformOrigin: '50% 100%', duration: .8, stagger: .07, ease: 'power3.out', clearProps: 'transform' }) });
  all('.pop').forEach(e => gsap.from(e, { y: 60, scale: .86, ease: 'none', scrollTrigger: { trigger: e, start: 'top 100%', end: 'top 55%', scrub: .5 } }));
  all('main .shot').filter(e => !e.closest('.hero')).forEach(e => gsap.from(e, { rotationX: 24, scale: .92, transformPerspective: 1300, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: { trigger: e, start: 'top 100%', end: 'top 45%', scrub: .5 } }));
}
