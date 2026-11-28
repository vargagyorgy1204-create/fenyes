(function () {
  'use strict';
  var root = document.documentElement;
  if (!root.classList.contains('motion')) return; // reduced motion: static page, nothing loaded

  function show() { root.classList.remove('motion'); }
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
      play();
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

  function play() {
    var intro = gsap.timeline({ defaults: { ease: 'expo.out' } });

    // 1. a yellow panel slides off the photo
    intro.fromTo('.hb-cover', { xPercent: 0, x: 0 }, { xPercent: 101, duration: 1, ease: 'power4.inOut' }, 0.1);
    intro.fromTo('.hb-photo img', { scale: 1.18 }, { scale: 1, duration: 1.6 }, 0.35);
    // 2. headline lines snap up, then the copy
    intro.fromTo('.hb .rd-line', { y: 44 }, { y: 0, duration: 0.9, stagger: 0.1 }, 0.1);
    intro.fromTo('.hb .rd-in', { y: 24 }, { y: 0, duration: 0.8, stagger: 0.08 }, 0.35);
    // 3. the three fact tiles click in, left to right
    intro.fromTo('.hb-tile', { yPercent: 100, y: 0 }, { yPercent: 0, duration: 0.8, stagger: 0.09 }, 0.55);

    // 4. scrolling: the two sentences pull apart, the photo moves in depth
    var trigger = { trigger: '.hb', start: 'top top+=137', end: 'bottom top', scrub: 0.5 };
    var scroll = gsap.timeline({ scrollTrigger: trigger });
    scroll.to('.hb-photo img', { yPercent: 12, ease: 'none' }, 0);
    gsap.matchMedia().add('(min-width: 901px)', function () {
      scroll.to('.hb .rd-line:first-child', { x: -18, ease: 'none' }, 0);
      scroll.to('.hb .rd-line:last-child', { x: 56, ease: 'none' }, 0);
      scroll.to('.hb-copy', { y: -40, ease: 'none' }, 0);
    });
  }
})();
