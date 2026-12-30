/* Small enhancements for the site. Every page still works without this file. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Light / dark switch ------------------------------------------- */
  function currentTheme() {
    var set = root.getAttribute('data-theme');
    return set === 'dark' ? 'dark' : 'light';
  }

  var themeToggle = document.querySelector('.theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ---- Menu bar: hide while scrolling down, show when scrolling up;
          and the thin reading-progress line at the top ------------------ */
  var header = document.querySelector('.site-header');
  var progress = document.querySelector('.progress');
  var lastY = window.scrollY;
  var ticking = false;
  var homeCover = document.querySelector('.cover');

  /* tell the styles how tall the floating menu bar is at this window width */
  function measureHeader() {
    if (header) root.style.setProperty('--header-h', (header.offsetTop + header.offsetHeight) + 'px');
  }
  measureHeader();
  window.addEventListener('resize', measureHeader);
  window.addEventListener('load', measureHeader);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureHeader);

  function onScroll() {
    var y = window.scrollY;
    if (header) {
      /* on the home page the menu sits over the picture until it is scrolled past */
      header.classList.toggle('is-solid', !homeCover || y > homeCover.offsetHeight - header.offsetHeight - 8);
      if (y > lastY + 4 && y > 240) header.classList.add('is-hidden');
      else if (y < lastY - 4 || y <= 240) header.classList.remove('is-hidden');
    }
    if (progress) {
      var max = root.scrollHeight - window.innerHeight;
      progress.style.setProperty('--progress', max > 0 ? Math.min(1, y / max) : 0);
    }
    lastY = y;
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* The menu bar comes back when someone tabs into it. */
  if (header) {
    header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });
  }

  /* ---- Things rise into place as they scroll into view ---------------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---- Home: the full-screen project slideshow ------------------------
     The dark bar under each picture fills up over a few seconds; when it is
     full the next project appears. Pointing at the caption or the buttons
     holds the slideshow, and the pause button stops it. */
  var cover = document.querySelector('.cover');
  if (cover) {
    var slides = Array.prototype.slice.call(cover.querySelectorAll('.slide'));
    var captions = Array.prototype.slice.call(cover.querySelectorAll('.caption'));
    var bars = Array.prototype.slice.call(cover.querySelectorAll('.cover__bar'));
    var pauseButton = cover.querySelector('.cover__pause');
    var slideCount = slides.length;
    var currentSlide = 0;
    var hold = { hover: false, focus: false, stopped: false };

    var showSlide = function (next, direction) {
      next = ((next % slideCount) + slideCount) % slideCount;
      if (next === currentSlide) return;
      cover.setAttribute('data-dir', direction < 0 ? '-1' : '1');
      cover.classList.add('is-anim');
      slides.forEach(function (slide, i) {
        slide.classList.toggle('is-prev', i === currentSlide);
        slide.classList.toggle('is-active', i === next);
      });
      captions.forEach(function (caption, i) { caption.classList.toggle('is-active', i === next); });
      bars.forEach(function (bar, i) {
        bar.classList.toggle('is-active', i === next);
        bar.classList.toggle('is-done', i < next);
        if (i === next) bar.setAttribute('aria-current', 'true');
        else bar.removeAttribute('aria-current');
      });
      currentSlide = next;
    };

    var syncHold = function () {
      cover.classList.toggle('is-held', hold.hover || hold.focus || hold.stopped);
    };

    if (bars[0]) bars[0].setAttribute('aria-current', 'true');

    /* the bar finished filling: move on */
    cover.addEventListener('animationend', function (event) {
      if (event.animationName === 'bar-fill') showSlide(currentSlide + 1, 1);
    });

    Array.prototype.forEach.call(cover.querySelectorAll('.cover__arrow'), function (arrow) {
      arrow.addEventListener('click', function () {
        var step = arrow.getAttribute('data-dir') === '-1' ? -1 : 1;
        showSlide(currentSlide + step, step);
      });
    });

    bars.forEach(function (bar, i) {
      bar.addEventListener('click', function () { showSlide(i, i < currentSlide ? -1 : 1); });
    });

    if (pauseButton) {
      pauseButton.addEventListener('click', function () {
        hold.stopped = !hold.stopped;
        pauseButton.setAttribute('aria-pressed', hold.stopped ? 'true' : 'false');
        pauseButton.setAttribute('aria-label', hold.stopped ? 'Play the slideshow' : 'Pause the slideshow');
        syncHold();
      });
    }

    var foot = cover.querySelector('.cover__foot');
    Array.prototype.forEach.call(cover.querySelectorAll('.cover__captions, .cover__controls'), function (zone) {
      zone.addEventListener('pointerenter', function (event) {
        if (event.pointerType === 'mouse') { hold.hover = true; syncHold(); }
      });
      zone.addEventListener('pointerleave', function () { hold.hover = false; syncHold(); });
    });
    if (foot) {
      foot.addEventListener('focusin', function (event) {
        var keyboard = false;
        try { keyboard = event.target.matches(':focus-visible'); } catch (e) {}
        hold.focus = keyboard;
        syncHold();
      });
      foot.addEventListener('focusout', function () { hold.focus = false; syncHold(); });
    }

    cover.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') showSlide(currentSlide + 1, 1);
      else if (event.key === 'ArrowLeft') showSlide(currentSlide - 1, -1);
    });

    /* swipe on a touch screen */
    var touchX = null;
    cover.addEventListener('touchstart', function (event) {
      touchX = event.touches.length === 1 ? event.touches[0].clientX : null;
    }, { passive: true });
    cover.addEventListener('touchend', function (event) {
      if (touchX === null) return;
      var moved = event.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(moved) > 48) showSlide(currentSlide + (moved < 0 ? 1 : -1), moved < 0 ? 1 : -1);
    }, { passive: true });

    if (!reduceMotion && slideCount > 1) cover.classList.add('is-playing');
  }

  /* ---- Publications: search box and type filter ----------------------- */
  var search = document.getElementById('pub-search');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-filter]'));
  var groups = Array.prototype.slice.call(document.querySelectorAll('.pub-group'));
  var status = document.querySelector('.pub-status');
  var empty = document.querySelector('.pub-empty');

  if (groups.length) {
    var activeFilter = 'all';
    var total = document.querySelectorAll('.pub-list li').length;

    var applyFilters = function (animate) {
      var query = search ? search.value.trim().toLowerCase() : '';
      var words = query ? query.split(/\s+/) : [];
      var shown = 0;

      groups.forEach(function (group) {
        var inType = activeFilter === 'all' || group.getAttribute('data-category') === activeFilter;
        var matches = 0;
        Array.prototype.forEach.call(group.querySelectorAll('.pub-list li'), function (item) {
          var text = item.textContent.toLowerCase();
          var hit = inType && words.every(function (word) { return text.indexOf(word) !== -1; });
          item.hidden = !hit;
          if (hit) matches++;
        });
        var wasHidden = group.hidden;
        group.hidden = matches === 0;
        if (animate && wasHidden && !group.hidden) {
          group.classList.remove('is-entering');
          void group.offsetWidth; /* restart the entrance animation */
          group.classList.add('is-entering');
        }
        shown += matches;
      });

      if (empty) empty.hidden = shown !== 0;
      if (status) {
        status.textContent = shown === total ? '' : 'Showing ' + shown + ' of ' + total;
      }
    };

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        activeFilter = chip.getAttribute('data-filter');
        chips.forEach(function (other) {
          var active = other === chip;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        applyFilters(true);
      });
    });

    if (search) search.addEventListener('input', function () { applyFilters(false); });
  }
})();
