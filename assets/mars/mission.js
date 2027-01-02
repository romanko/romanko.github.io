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

  // Advanced Consent Mode. An explicit opt-out suppresses even cookieless events.
  const id='G-J2VFKEPHFX';
  function track(name,data) {
    if (!preview && !window['ga-disable-'+id] && typeof window.gtag==='function')
      window.gtag('event',name,{...data,page_language:lang});
  }
  if(location.hostname==='romanko.github.io'){
    const key='mars-ga4', panel=$('#metrics'), settings=$('#settings');
    const choices={basic:'basic',allow:'yes',deny:'no'};
    const restricted=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
    let saved;
    try{saved=localStorage.getItem(key)}catch{}
    let choice=restricted?'no':saved==='yes'?'yes':saved==='no'?'no':'basic';
    const label=settings.textContent;
    settings.hidden=false;
    function show(){
      for(const [button,value] of Object.entries(choices)){
        const el=$('#'+button);
        el.setAttribute('aria-pressed',String(choice===value));
        if(choice===value)settings.textContent=label+' · '+el.textContent+' ▾';
      }
      settings.setAttribute('aria-expanded',String(!panel.hidden));
    }
    settings.onclick=()=>{panel.hidden=!panel.hidden;show()};
    function apply(){
      show();
      const disabled=choice==='no';
      window['ga-disable-'+id]=disabled;
      const consent={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',
        analytics_storage:choice==='yes'?'granted':'denied'};
      if($('#ga4')){
        window.gtag('consent','update',consent);
        return;
      }
      if(disabled)return;
      window.dataLayer=window.dataLayer||[];
      window.gtag=function(){window.dataLayer.push(arguments)};
      window.gtag('consent','default',consent);
      window.gtag('set','ads_data_redaction',true);
      window.gtag('js',new Date());
      window.gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false});
      const script=document.createElement('script');
      script.id='ga4';script.async=true;
      script.src='https://www.googletagmanager.com/gtag/js?id='+id;
      document.head.append(script);
    }
    apply();
    for(const [button,value] of Object.entries(choices)){
      $('#'+button).onclick=()=>{
        const clear=choice==='yes'&&value!=='yes';
        choice=value;
        try{localStorage.setItem(key,value)}catch{}
        panel.hidden=true;
        apply();
        if(clear)for(const name of ['_ga','_ga_'+id.slice(2)])
          for(const suffix of ['','; Domain='+location.hostname])
            document.cookie=name+'=; Max-Age=0; Path=/'+suffix;
        settings.focus({preventScroll:true});
      };
    }
    all('a[download]').forEach(a=>a.addEventListener('click',()=>track('worksheet_download',{topic:a.closest('details')?.id||'mission',format:a.pathname.split('.').pop()})));
    all('a[href*="colab.research.google.com"]').forEach(a=>a.addEventListener('click',()=>track('colab_open',{topic:a.closest('details')?.id||'classroom'})));
    all('#crater .variants button').forEach((b,n)=>b.addEventListener('click',()=>track('crater_view',{strategy:'ABC'[n]})));
    $('#loadTopics')?.addEventListener('click',()=>track('read_topics',{}));
  }
  const gallery = $('#gallery');
  const inGallery = params.has('frames') && !preview;
  const movie = film.dataset.source === 'youtube' && !inGallery && !preview;
  const modeUrl = new URL(location.href);
  modeUrl.hash = 'film';
  if (inGallery) {
    modeUrl.searchParams.delete('frames');
    gallery.textContent = poster.dataset.watch;
  } else {
    modeUrl.searchParams.set('frames','1');
  }
  const languages = all('header a[hreflang]').map(a => {
    const url = new URL(a.href);
    if (inGallery) url.searchParams.set('frames','1');
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
      if (params.has(key)) url.searchParams.set(key, params.get(key));
    }
    return {a, url};
  });
  function updateNavigation() {
    const second = Math.floor(position);
    if (movie || current !== null) modeUrl.searchParams.set('t',second);
    else modeUrl.searchParams.delete('t');
    gallery.href = modeUrl.href;
    external.href = urlAt(second);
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
      if (changed) updateNavigation();
      return;
    }
    current = active.dataset.time;
    updateNavigation();
    for (const a of links) {
      if (a.dataset.time === current) a.setAttribute('aria-current','time');
      else a.removeAttribute('aria-current');
    }
  }

  const external = $('#external');
  const urlAt = t => 'https://youtu.be/khawLYxPzQE?t=' + Math.floor(t);
  let player, ready = false, stallTimer;
  // Keep the direct link and stills usable even if the embed cannot load.
  function playbackStatus(buffering, failed = false) {
    clearTimeout(stallTimer);
    status.textContent = failed ? status.dataset.stalled : '';
    if (buffering) stallTimer = setTimeout(() => {
      status.textContent = status.dataset.stalled;
    }, 12000);
  }
  function playYouTube(t, autoplay) {
    reflect(t);
    playbackStatus(autoplay);
    if (ready) {
      player.seekTo(t,true);
      if (autoplay) player.playVideo();
      return;
    }
    const frame = document.createElement('iframe');
    frame.title = poster.dataset.watch;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube.com/embed/khawLYxPzQE?' + new URLSearchParams({
      start:t,autoplay:+autoplay,playsinline:1,enablejsapi:1,origin:location.origin,rel:0,hl:lang
    });
    screen.replaceChildren(frame);
    const bind = () => {
      if (!frame.isConnected) return;
      player = new YT.Player(frame,{events:{
        onReady() {
          if (!frame.isConnected) return;
          ready = true;
          setInterval(()=>{if(player.getPlayerState()===1) reflect(player.getCurrentTime())},500);
        },
        onStateChange({data}) {
          if (frame.isConnected && data >= 0) playbackStatus(data === 3);
        },
        onError() {
          if (frame.isConnected) playbackStatus(false,true);
        }
      }});
    };
    if (window.YT?.Player) bind();
    else {
      window.onYouTubeIframeAPIReady = bind;
      if (!$('#yt-api')) {
        const api=document.createElement('script');
        api.id='yt-api';
        api.src='https://www.youtube.com/iframe_api';
        document.head.append(api);
      }
    }
  }
  // Optional gallery for readers without video access.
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
    current = null;
    position = 0;
    links.forEach(a => a.removeAttribute('aria-current'));
    updateNavigation();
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
    } else if (movie) {
      playYouTube(t,true);
      film.scrollIntoView({block:'nearest'});
    } else {
      showFrame(t, true);
      poster.focus({preventScroll:true});
    }
  }

  const plainClick = e => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button);
  if (movie || preview) {
    $('#release').hidden = preview;
    poster.href = urlAt(position);
    links.forEach(a=>a.href=urlAt(+a.dataset.time));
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
  if (position > 0 || params.has('t') || inGallery) {
    if (movie) playYouTube(position,false);
    else if (preview) reflect(position);
    else showFrame(position,false);
  }
  updateNavigation();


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
    updateNavigation();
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
