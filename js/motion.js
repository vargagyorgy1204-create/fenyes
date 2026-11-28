/* Hero entrance and parallax (GSAP). Section entrances are CSS + script.js.
   Same curves and durations as the CSS tokens: expo.out ~ --ease-in,
   power2.inOut ~ --ease-wipe, 0.9s, 1.3s, 0.09s stagger. */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!root.classList.contains('motion')) return; // reduced motion: nothing is downloaded

  var M = { in: 'expo.out', wipe: 'power2.inOut', dur: 0.9, durWipe: 1.3, stagger: 0.09 };

  function show() {
    root.classList.remove('motion');
    document.querySelectorAll('.ha-frost, .ha-blade').forEach(function (el) { el.remove(); });
  }
  var failsafe = setTimeout(show, 3000); // never leave content in its start position

  function load(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src; s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  load('vendor/gsap.min.js')
    .then(function () { return load('vendor/ScrollTrigger.min.js'); })
    .then(function () {
      clearTimeout(failsafe);
      gsap.registerPlugin(ScrollTrigger);
      hero();
      parallax();
      if (finePointer) return load('vendor/lenis.min.js').then(smooth);
    })
    .catch(show);

  // Smooth wheel scrolling for mouse users only; touch keeps native scrolling
  function smooth() {
    var lenis = new Lenis({ lerp: 0.11, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  function hero() {
    var frost = document.querySelector('.ha-frost');
    var blade = document.querySelector('.ha-blade');
    var wipe = { w: -12 };

    var intro = gsap.timeline({ defaults: { ease: M.in, duration: M.dur } });
    intro.fromTo('.ha .rd-line', { y: 28 }, { y: 0, stagger: M.stagger }, 0.05);
    intro.fromTo('.ha .rd-in', { y: 18 }, { y: 0, stagger: M.stagger }, 0.25);

    // the squeegee pass, started when the window is actually on screen
    ScrollTrigger.create({
      trigger: '.ha-pane', start: 'top 85%', once: true,
      onEnter: function () {
        gsap.fromTo('.ha-photo', { scale: 1.1 }, { scale: 1, duration: 2, ease: 'power3.out' });
        gsap.to(wipe, {
          w: 112, duration: M.durWipe, ease: M.wipe,
          onUpdate: function () {
            frost.style.setProperty('--w', wipe.w);
            blade.style.setProperty('--w', wipe.w);
          },
          onComplete: function () { frost.remove(); blade.remove(); }
        });
      }
    });

    var scroll = gsap.timeline({ scrollTrigger: { trigger: '.ha', start: 'top top+=137', end: 'bottom top', scrub: 0.6 } });
    scroll.fromTo('.ha-glare', { xPercent: -30 }, { xPercent: 55, ease: 'none' }, 0);
    scroll.to('.ha-photo img', { yPercent: 9, ease: 'none' }, 0);
    gsap.matchMedia().add('(min-width: 901px)', function () {
      scroll.to('.ha-copy', { y: -56, ease: 'none' }, 0);
    });
  }

  // Photos drift inside their panes. Each one is set up only when it comes near.
  function parallax() {
    var near = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        near.unobserve(entry.target);
        gsap.fromTo(entry.target.querySelector('[data-parallax]'), { yPercent: -4 }, {
          yPercent: 4, ease: 'none',
          scrollTrigger: { trigger: entry.target, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      });
    }, { rootMargin: '300px 0px' });
    document.querySelectorAll('[data-parallax]').forEach(function (el) { near.observe(el.parentElement); });
  }
})();
