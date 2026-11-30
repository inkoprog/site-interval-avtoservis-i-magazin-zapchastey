/* интерфейс сайта */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  /* тема */
  var STORAGE_KEY = 'interval-theme';
  var saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) { saved = null; }
  if (saved === 'light' || saved === 'dark') {
    root.setAttribute('data-theme', saved);
  }

  function applyThemeMeta() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', root.getAttribute('data-theme') === 'light' ? '#F3F4F6' : '#111827');
    }
  }
  applyThemeMeta();

  var themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(STORAGE_KEY, next); } catch (e) { /* хранилище недоступно */ }
      applyThemeMeta();
    });
  }

  /* бургер-меню */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function setMenu(open) {
    if (!burger || !nav) return;
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (link) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024) setMenu(false);
    });
  }

  /* появление секций */
  var revealEls = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* галерея */
  var strip = document.getElementById('galleryStrip');
  var prev = document.getElementById('galPrev');
  var next = document.getElementById('galNext');

  function stepSize() {
    var first = strip.querySelector('.shot');
    if (!first) return strip.clientWidth * 0.8;
    return first.getBoundingClientRect().width + 16;
  }

  function updateArrows() {
    var max = strip.scrollWidth - strip.clientWidth - 2;
    prev.disabled = strip.scrollLeft <= 2;
    next.disabled = strip.scrollLeft >= max;
  }

  if (strip && prev && next) {
    prev.addEventListener('click', function () {
      strip.scrollBy({ left: -stepSize(), behavior: reduce ? 'auto' : 'smooth' });
    });
    next.addEventListener('click', function () {
      strip.scrollBy({ left: stepSize(), behavior: reduce ? 'auto' : 'smooth' });
    });
    strip.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    var ticking = false;
    strip.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { updateArrows(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', updateArrows);
    updateArrows();
  }

  /* форма заявки через почту */
  var form = document.getElementById('requestForm');
  var status = document.getElementById('formStatus');

  function setError(input, on) {
    var field = input.closest('.field');
    if (field) field.classList.toggle('has-error', on);
    input.setAttribute('aria-invalid', on ? 'true' : 'false');
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name;
      var phone = form.elements.phone;
      var msg = form.elements.message;

      var nameOk = name.value.trim().length >= 2;
      var digits = phone.value.replace(/\D/g, '');
      var phoneOk = digits.length >= 10 && digits.length <= 12;
      setError(name, !nameOk);
      setError(phone, !phoneOk);

      if (!nameOk || !phoneOk) {
        status.textContent = !nameOk ? 'Укажите имя.' : 'Проверьте номер телефона.';
        status.classList.add('is-error');
        (!nameOk ? name : phone).focus();
        return;
      }

      status.classList.remove('is-error');
      status.textContent = 'Открываем почту с готовой заявкой. Если не открылась, позвоните: +7 (952) 516-90-10.';

      var subject = 'Заявка на запись в цех: ' + name.value.trim();
      var body = 'Имя: ' + name.value.trim() + '\n' +
        'Телефон: ' + phone.value.trim() + '\n' +
        'Что с авто: ' + (msg.value.trim() || 'не указано');
      window.location.href = 'mailto:intervalmag74@gmail.com?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });

    form.addEventListener('input', function (e) {
      if (e.target.matches('input')) setError(e.target, false);
    });
  }

  /* год в подвале */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
