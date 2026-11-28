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
    var wipe = { w: -12 };
    var frost = document.querySelector('.ha-frost');
    var blade = document.querySelector('.ha-blade');
    var intro = gsap.timeline({ defaults: { ease: 'expo.out' } });

    // 1. one squeegee pass clears the window
    intro.to(wipe, {
      w: 112, duration: 1.5, ease: 'power2.inOut', delay: 0.15,
      onUpdate: function () {
        frost.style.setProperty('--w', wipe.w);
        blade.style.setProperty('--w', wipe.w);
      },
      onComplete: function () { frost.remove(); blade.remove(); }
    }, 0);
    // 2. the copy settles into place (it is visible the whole time)
    intro.fromTo('.ha .rd-line', { y: 28 }, { y: 0, duration: 1.1, stagger: 0.12 }, 0.05);
    intro.fromTo('.ha .rd-in', { y: 18 }, { y: 0, duration: 1, stagger: 0.09 }, 0.3);
    intro.fromTo('.ha-photo', { scale: 1.1 }, { scale: 1, duration: 2.2, ease: 'power3.out' }, 0);

    // 3. scrolling: light slides across the glass, the photo lags behind
    var scroll = gsap.timeline({
      scrollTrigger: { trigger: '.ha', start: 'top top+=137', end: 'bottom top', scrub: 0.6 }
    });
    scroll.fromTo('.ha-glare', { xPercent: -30 }, { xPercent: 55, ease: 'none' }, 0);
    scroll.to('.ha-photo img', { yPercent: 9, ease: 'none' }, 0);
    gsap.matchMedia().add('(min-width: 901px)', function () {
      scroll.to('.ha-copy', { y: -56, ease: 'none' }, 0);
    });
  }
})();
