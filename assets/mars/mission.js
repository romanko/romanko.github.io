'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const lang = document.documentElement.lang;
  const film = $('#film');
  const screen = $('#screen');
  const poster = $('#poster');
  const status = $('#status');
  const links = all('[data-time]');
  const chapters = all('#chapters [data-time]');
  const params = new URLSearchParams(location.search);
  const preview = ['127.0.0.1', 'localhost'].includes(location.hostname) &&
    (document.documentElement.dataset.preview === 'local' || location.port === '8827');
  const time = Number(params.get('t'));
  let position = Number.isFinite(time) && time >= 0 && time < +film.dataset.duration ? Math.floor(time) : 0;
  let current = null;
  let video;

  // Only forward events to a configured, consented GA4 tag.
  function track(name, data) {
    if (!preview && typeof window.gtag === 'function') {
      window.gtag('event', name, {...data, page_language:lang});
    }
  }

  const languages = all('header a[hreflang]').map(a => {
    const url = new URL(a.href);
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
      if (params.has(key)) url.searchParams.set(key, params.get(key));
    }
    return {a, url};
  });
  function updateLanguages() {
    for (const {a,url} of languages) {
      if (position > 0 || current === '0') url.searchParams.set('t', Math.floor(position));
      else url.searchParams.delete('t');
      url.hash = document.getElementById(location.hash.slice(1)) ? location.hash : '';
      a.href = url.href;
    }
  }

  function reflect(t) {
    if (!Number.isFinite(t) || t < 0) return;
    const second = Math.floor(t);
    const changed = Math.floor(position) !== second || current === null;
    position = t;
    const active = chapters.filter(a => +a.dataset.time <= t).pop();
    if (!active || current === active.dataset.time) {
      if (changed) updateLanguages();
      return;
    }
    current = active.dataset.time;
    updateLanguages();
    for (const a of links) {
      if (a.dataset.time === current) a.setAttribute('aria-current','time');
      else a.removeAttribute('aria-current');
    }
  }

  // While the film is private, let readers explore individual scenes.
  const strip = $('.frames');
  const earlier = $('#earlier');
  const later = $('#later');
  const cover = $('#cover');
  const original = poster.innerHTML;
  const title = poster.getAttribute('aria-label');
  const caption = status;
  const image = new Image();
  image.width = 1280;
  image.height = 720;
  image.className = 'still';
  function showFrame(t, scroll) {
    reflect(t);
    const index = chapters.findIndex(a => a.dataset.time === current);
    if (index < 0) return;
    const selected = chapters[index];
    image.src = selected.href;
    image.alt = selected.lastChild.textContent;
    poster.href = selected.href;
    poster.target = '_blank';
    poster.rel = 'noopener';
    poster.setAttribute('aria-label',image.alt);
    poster.replaceChildren(image);
    caption.textContent = selected.querySelector('time').textContent + ' · ' + image.alt;
    strip.hidden = false;
    earlier.disabled = index === 0;
    later.disabled = index === chapters.length - 1;
    $('#number').textContent = (index+1) + ' / ' + chapters.length;
    $('#release').hidden = true;
    if (scroll) film.scrollIntoView({block:'nearest'});
  }

  function step(by) {
    const i = chapters.findIndex(a => a.dataset.time === current);
    const chapter = chapters[i+by];
    if (chapter) showFrame(+chapter.dataset.time,false);
  }

  earlier.onclick = () => step(-1);
  later.onclick = () => step(1);
  cover.onclick = () => {
    strip.hidden = true;
    poster.innerHTML = original;
    poster.setAttribute('aria-label',title);
    poster.href = chapters[0].href;
    poster.removeAttribute('target');
    poster.removeAttribute('rel');
    caption.textContent = '';
    $('#release').hidden = false;
    current = null;
    position = 0;
    links.forEach(a => a.removeAttribute('aria-current'));
    updateLanguages();
    poster.focus({preventScroll:true});
  };
  film.addEventListener('keydown',e => {
    if (strip.hidden) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      step(e.key === 'ArrowLeft' ? -1 : 1);
    }
    if (e.key === 'Escape') cover.click();
  });

  function localMovie() {
    video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.src = '/preview.mp4';
    video.setAttribute('aria-label', poster.dataset.watch);
    video.innerHTML = '<track kind="subtitles" label="English" srclang="en" src="/english.vtt">';
    screen.replaceChildren(video);
    video.ontimeupdate = () => reflect(video.currentTime);
  }

  function jump(t) {
    if (preview) {
      reflect(t);
      if (!video) localMovie();
      video.currentTime = t;
      video.play().catch(() => {});
      film.scrollIntoView({block:'nearest'});
      video.focus({preventScroll:true});
    } else {
      showFrame(t, true);
      poster.focus({preventScroll:true});
    }
  }

  const plainClick = e => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button);
  if (preview) {
    $('#release').hidden = true;
    poster.setAttribute('aria-label',poster.dataset.watch);
    screen.setAttribute('aria-label',poster.dataset.watch);
    $('#play').classList.remove('browse');
    $('#play').textContent = '▶';
    $('.meta span').textContent = $('.meta span').dataset.watch;
    all('.study a[data-time]').forEach(a => {a.lastChild.textContent = a.dataset.watch;});
  }
  poster.onclick = e => {
    if (!plainClick(e) || !strip.hidden) return;
    e.preventDefault();
    jump(position);
  };
  links.forEach(a => a.onclick = e => {
    if (!plainClick(e)) return;
    e.preventDefault();
    const t = +a.dataset.time;
    jump(t);
    track('chapter_select', {chapter_second:t});
  });
  if (position > 0 || params.has('t')) {
    if (preview) reflect(position);
    else showFrame(position,false);
  }
  updateLanguages();


  const rail = $('.rail');
  const [prev,next] = all('.arrows button');
  function arrows() {
    prev.disabled = rail.scrollLeft < 2;
    next.disabled = rail.scrollWidth - rail.clientWidth - rail.scrollLeft < 2;
  }
  rail.addEventListener('scroll', arrows, {passive:true});
  new ResizeObserver(arrows).observe(rail);
  [prev,next].forEach((button,i) => button.onclick = () => {
    const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
    rail.scrollBy({left: (i ? step : -step),
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  });
  function showStudy() {
    const study = document.getElementById(location.hash.slice(1));
    if (study?.matches('#research details')) {
      study.open = true;
      study.scrollIntoView({block:'start'});
    }
    updateLanguages();
  }
  window.addEventListener('hashchange', showStudy);
  showStudy();
  all('#research details').forEach(d => d.ontoggle = () => {
    if (d.open) track('research_open',{topic:d.id});
  });
  all('.links a,article a:last-child').forEach(a => a.addEventListener('click', () => {
    if (a.hash && a.hash === location.hash) showStudy();
    track('project_click',{target:a.getAttribute('href')});
  }));
})();
