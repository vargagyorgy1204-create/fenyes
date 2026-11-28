(function () {
  'use strict';

  var root = document.documentElement;
  var motion = root.classList.contains('motion');

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons({ attrs: { 'stroke-width': 1.75 } });
  }

  /* Header shadow, back-to-top, progress bar: one rAF-batched scroll pass */
  var header = document.getElementById('header');
  var backToTop = document.getElementById('backToTop');
  var progress = document.getElementById('scrollProgress');
  var footerEnd = document.getElementById('footerEnd');
  var navLinks = document.getElementById('navLinks');
  var navItems = navLinks.querySelectorAll('a');
  // page order matters: the last section above the header wins
  var sections = ['top', 'szolgaltatasok', 'rolunk', 'velemenyek', 'csapat', 'arajanlat']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var ticking = false;

  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    var max = root.scrollHeight - window.innerHeight;
    header.classList.toggle('scrolled', y > 8);
    backToTop.classList.toggle('visible', y > 600);
    // ride above the footer's closing block so it never covers it
    var lift = window.innerHeight - footerEnd.getBoundingClientRect().top - 16;
    backToTop.style.setProperty('--lift', Math.max(0, lift) + 'px');
    progress.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';

    var current = sections[0];
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= 140) current = section;
    });
    if (window.innerHeight + y >= root.scrollHeight - 4) current = sections[sections.length - 1];
    navItems.forEach(function (link) {
      if (!link.classList.contains('btn')) link.classList.toggle('active', link.getAttribute('href') === '#' + current.id);
    });
  }
  document.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' });
  });

  /* Mobile menu */
  var navToggle = document.getElementById('navToggle');
  var navOverlay = document.getElementById('navOverlay');

  function setNav(open) {
    navToggle.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navLinks.classList.toggle('is-open', open);
    navOverlay.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  navToggle.addEventListener('click', function () { setNav(!navLinks.classList.contains('is-open')); });
  navOverlay.addEventListener('click', function () { setNav(false); });
  navItems.forEach(function (link) { link.addEventListener('click', function () { setNav(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });

  /* Section entrances. Observers are the only cost until a block is near. */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if (motion && 'IntersectionObserver' in window) {
    // stagger siblings that arrive together
    revealEls.forEach(function (el) {
      var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.hasAttribute('data-reveal'); });
      el.style.setProperty('--i', Math.min(siblings.indexOf(el), 5));
    });
    // a clipped element can report as invisible, so watch an unclipped box
    var targets = new Map();
    revealEls.forEach(function (el) {
      var watch = el.getAttribute('data-reveal') === 'heading' ? el.parentElement : el;
      if (!targets.has(watch)) targets.set(watch, []);
      targets.get(watch).push(el);
    });
    var enter = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) targets.get(entry.target).forEach(function (el) { el.classList.add('is-in'); });
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.01 });
    // reset only once completely off screen, so it replays on the way back
    var leave = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) targets.get(entry.target).forEach(function (el) { el.classList.remove('is-in'); });
      });
    }, { rootMargin: '80px 0px 80px 0px', threshold: 0 });
    // the counter photo starts only when its lower part (the counter) is in view
    var enterLate = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.intersectionRatio >= 0.55) entry.target.classList.add('is-in');
      });
    }, { threshold: 0.55 });
    var enterBig = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.intersectionRatio >= 0.4) targets.get(entry.target).forEach(function (el) { el.classList.add('is-in'); });
      });
    }, { threshold: 0.4 });
    targets.forEach(function (_, watch) {
      var late = watch.getAttribute('data-reveal') === 'polish';
      (watch.id === 'baSlider' ? enterBig : late ? enterLate : enter).observe(watch);
      leave.observe(watch);
    });
  } else {
    root.classList.remove('motion');
    motion = false;
  }

  /* Steps timeline */
  var stepList = document.getElementById('stepList');
  if (stepList && motion) {
    var steps = Array.prototype.slice.call(stepList.children);
    var wide = window.matchMedia('(min-width: 901px)');
    var stepsCta = document.getElementById('stepsCta');
    var queued = false;

    // desktop: progress follows the scroll, so it also runs backwards
    var drawSteps = function () {
      queued = false;
      if (!wide.matches) return;
      var vh = window.innerHeight;
      var p = Math.min(1, Math.max(0, (vh * 0.85 - stepList.getBoundingClientRect().top) / (vh * 0.45)));
      stepList.style.setProperty('--p', p.toFixed(4));
      steps.forEach(function (step, i) {
        step.classList.toggle('is-lit', p > 0.01 && p >= i / (steps.length - 1) - 0.005);
      });
      stepsCta.classList.toggle('is-lit', p >= 0.995);
    };
    document.addEventListener('scroll', function () {
      if (!queued) { queued = true; requestAnimationFrame(drawSteps); }
    }, { passive: true });
    window.addEventListener('resize', drawSteps);

    // phones: each step plays when it arrives; steps arriving together queue up
    var stepIn = new IntersectionObserver(function (entries) {
      if (wide.matches) return;
      var order = 0;
      entries.forEach(function (entry) {
        var i = steps.indexOf(entry.target.parentElement);
        var step = steps[i];
        if (!entry.isIntersecting || step.classList.contains('is-lit')) return;
        var wait = order++ * 0.6;
        if (i > 0) {
          steps[i - 1].style.setProperty('--line-d', wait + 's');
          steps[i - 1].classList.add('is-drawn');
          wait += 0.45;
        }
        step.style.setProperty('--d', wait + 's');
        step.classList.add('is-lit');
        if (i === steps.length - 1) {
          stepsCta.style.setProperty('--d', wait + 's');
          stepsCta.classList.add('is-lit');
        }
      });
    }, { rootMargin: '0px 0px -18% 0px' });
    // reset once the whole section is off screen, so it replays
    new IntersectionObserver(function (entries) {
      if (wide.matches || entries[0].isIntersecting) return;
      stepsCta.classList.remove('is-lit');
      steps.forEach(function (step) {
        step.classList.remove('is-lit', 'is-drawn');
        stepIn.unobserve(step.firstElementChild);
        stepIn.observe(step.firstElementChild);
      });
    }).observe(stepList.closest('section'));

    var resetSteps = function () {
      stepsCta.classList.remove('is-lit');
      steps.forEach(function (step) {
        step.classList.remove('is-lit', 'is-drawn');
        step.removeAttribute('style');
        stepIn.unobserve(step.firstElementChild);
        stepIn.observe(step.firstElementChild);
      });
      drawSteps();
    };
    wide.addEventListener('change', resetSteps);
    resetSteps();
  }

  /* Counters run once; without motion they show the final value */
  var counters = document.querySelectorAll('.counter');
  if (motion) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countObserver.unobserve(entry.target);
        var el = entry.target;
        var target = parseInt(el.getAttribute('data-target'), 10);
        var start = null;
        requestAnimationFrame(function step(time) {
          if (start === null) start = time;
          var t = Math.min((time - start) / 1600, 1);
          el.textContent = t < 1 ? Math.floor((1 - Math.pow(2, -10 * t)) * target) : target;
          if (t < 1) requestAnimationFrame(step);
        });
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) {
      el.textContent = '0'; // start from zero before it is ever seen
      countObserver.observe(el);
    });
  }

  /* Reviews marquee, with a pause button */
  var marquee = document.getElementById('marquee');
  var toggle = document.getElementById('marqueeToggle');
  if (marquee && motion) {
    var set = marquee.querySelector('.marquee-set');
    var copy = set.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    set.parentElement.appendChild(copy);
    marquee.classList.add('is-running');
    toggle.hidden = false;
    toggle.addEventListener('click', function () {
      var paused = marquee.classList.toggle('is-paused');
      toggle.classList.toggle('is-paused', paused);
      toggle.querySelector('span').textContent = paused ? 'Lejátszás' : 'Megállítás';
    });
    new IntersectionObserver(function (entries) {
      marquee.classList.toggle('is-offscreen', !entries[0].isIntersecting);
    }).observe(marquee);
  }

  /* Before / after slider */
  var slider = document.getElementById('baSlider');
  var stage = document.getElementById('baStage');
  var before = document.getElementById('baBeforeImg');
  var divider = document.getElementById('baDivider');
  var handle = document.getElementById('baHandle');
  if (slider) {
    var used = false;
    var nudgeFrame = 0;
    var nudgeTimer = 0;

    var draw = function (pct) {
      before.style.clipPath = 'inset(0 ' + (100 - pct) + '% 0 0)';
      divider.style.left = pct + '%';
    };
    var position = function (pct) {
      pct = Math.min(100, Math.max(0, pct));
      draw(pct);
      handle.setAttribute('aria-valuenow', Math.round(pct));
    };
    var stopNudge = function () {
      clearTimeout(nudgeTimer);
      cancelAnimationFrame(nudgeFrame);
    };
    // the visitor has it now: the hint never comes back
    var markUsed = function () {
      if (used) return;
      used = true;
      stopNudge();
      stage.classList.add('is-used');
    };
    // two gentle loops of 24px to each side; the slider's value is not changed
    var nudge = function () {
      var amp = (24 / slider.offsetWidth) * 100;
      var start = null;
      nudgeFrame = requestAnimationFrame(function step(time) {
        if (start === null) start = time;
        var t = (time - start) / 2400;
        if (t >= 1 || used) { if (!used) draw(50); return; }
        draw(50 + amp * Math.sin(t * Math.PI * 4));
        nudgeFrame = requestAnimationFrame(step);
      });
    };

    new IntersectionObserver(function (entries) {
      var visible = entries[0].intersectionRatio >= 0.4;
      stage.classList.toggle('is-visible', visible);
      stopNudge();
      if (!used) draw(50);
      if (visible && motion && !used) nudgeTimer = setTimeout(nudge, 1200);
    }, { threshold: [0, 0.4] }).observe(stage);

    var fromX = function (x) {
      var rect = slider.getBoundingClientRect();
      position(((x - rect.left) / rect.width) * 100);
    };
    // The picture fills the screen on phones, so a vertical swipe over it must
    // scroll the page without moving the divider.
    slider.addEventListener('pointerdown', function (e) {
      var startX = e.clientX, startY = e.clientY;
      var dragging = e.pointerType === 'mouse' || handle.contains(e.target);
      var move = function (ev) {
        if (!dragging) {
          var dx = Math.abs(ev.clientX - startX), dy = Math.abs(ev.clientY - startY);
          if (dx < 8 || dx < dy) return;
          dragging = true;
        }
        markUsed();
        fromX(ev.clientX);
      };
      var end = function (ev) {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        // a plain tap jumps there
        if (ev.type === 'pointerup' && !dragging && Math.abs(ev.clientY - startY) < 8) {
          markUsed();
          fromX(ev.clientX);
        }
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
      if (dragging) {
        markUsed();
        fromX(e.clientX);
        e.preventDefault();
        handle.focus({ preventScroll: true });
      }
    });
    handle.addEventListener('keydown', function (e) {
      var now = Number(handle.getAttribute('aria-valuenow'));
      var next = { ArrowLeft: now - 5, ArrowDown: now - 5, ArrowRight: now + 5, ArrowUp: now + 5, Home: 0, End: 100 }[e.key];
      if (next === undefined) return;
      markUsed();
      position(next);
      e.preventDefault();
    });
    position(50);
  }

  /* Demo forms: nothing is sent */
  var newsletter = document.getElementById('newsletterForm');
  if (newsletter) {
    newsletter.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = newsletter.querySelector('input');
      if (!input.value) return;
      document.getElementById('newsletterNote').textContent = 'Köszönjük! Ez egy demó oldal, az adat nem kerül elküldésre.';
      input.value = '';
    });
  }

  var quoteForm = document.getElementById('quoteForm');
  if (quoteForm) {
    // consent: our own inline message instead of the browser bubble
    var consent = document.getElementById('qConsent');
    var consentError = document.getElementById('consentError');
    var setConsentError = function (show) {
      consentError.hidden = !show;
      if (show) {
        consent.setAttribute('aria-invalid', 'true');
        consent.setAttribute('aria-describedby', 'consentError');
      } else {
        consent.removeAttribute('aria-invalid');
        consent.removeAttribute('aria-describedby');
      }
    };
    consent.addEventListener('invalid', function (e) {
      e.preventDefault();
      setConsentError(true);
      // if it is the only thing missing, take the visitor to it
      if (!quoteForm.querySelector('input:not([type="checkbox"]):invalid, select:invalid')) consent.focus();
    });
    consent.addEventListener('change', function () { if (consent.checked) setConsentError(false); });

    quoteForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var card = document.getElementById('quoteCard');
      var success = document.getElementById('quoteSuccess');
      card.style.minHeight = card.offsetHeight + 'px'; // no page jump
      quoteForm.reset();
      quoteForm.hidden = true;
      card.classList.add('is-sent');
      success.querySelector('.quote-success-icon').hidden = false;
      document.getElementById('quoteStatus').textContent = 'Köszönjük! Ez egy demó oldal, az űrlap nem küld adatot.';
      success.focus({ preventScroll: true });
    });
  }

  /* Demo social buttons: a small pop, nothing opens */
  document.querySelectorAll('.social-demo').forEach(function (button) {
    button.addEventListener('click', function () {
      button.classList.remove('pop');
      void button.offsetWidth;
      button.classList.add('pop');
    });
    button.addEventListener('animationend', function () { button.classList.remove('pop'); });
  });
})();
