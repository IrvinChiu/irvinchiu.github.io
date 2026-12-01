// apply the saved theme before first paint to avoid a flash
(function(){
  try {
    var t = localStorage.getItem('theme');
    if (t === 'dark' || t === 'light') document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
})();
function isDark(){
  var t = document.documentElement.getAttribute('data-theme');
  if (t) return t === 'dark';
  return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
}
(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // theme toggle
  document.querySelectorAll('#theme, .theme-btn').forEach(function(btn){ btn.addEventListener('click', function(){
    var next = isDark() ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  }); });

  // letter-by-letter blur-in for the hero heading
  var h = document.querySelector('.bt');
  if (h && !reduce) {
    var text = h.getAttribute('data-text'), i = 0;
    h.setAttribute('aria-label', text);
    h.textContent = '';
    text.split(' ').forEach(function(word, w){
      if (w) h.appendChild(document.createTextNode(' '));
      var wrap = document.createElement('span');
      wrap.className = 'w';
      wrap.setAttribute('aria-hidden', 'true');
      Array.from(word).forEach(function(c){
        var s = document.createElement('span');
        s.textContent = c;
        s.style.animationDelay = (i++ * 0.025) + 's';
        wrap.appendChild(s);
      });
      h.appendChild(wrap);
    });
  }

  // expandable work entries
  document.querySelectorAll('.job').forEach(function(b){
    b.addEventListener('click', function(){
      b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
    });
  });

  // Instagram captions: long ones are clipped and only scroll after "Read more" is clicked, so they never swallow page scrolling
  document.querySelectorAll('.ig-cap').forEach(function(cap){
    if (cap.scrollHeight <= cap.clientHeight + 2) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'ig-more'; btn.textContent = 'Read more';
    cap.parentNode.insertBefore(btn, cap.nextSibling);
    cap.classList.add('clip');
    cap.removeAttribute('tabindex'); cap.removeAttribute('aria-label');
    function on(){ cap.classList.add('scroll'); cap.classList.remove('clip'); cap.setAttribute('tabindex', '0'); btn.textContent = 'Done'; }
    function off(){ cap.classList.remove('scroll'); cap.classList.add('clip'); cap.removeAttribute('tabindex'); btn.textContent = 'Read more'; }
    btn.addEventListener('click', function(){ if (cap.classList.contains('scroll')) off(); else { on(); cap.focus({preventScroll:true}); } });
    cap.addEventListener('click', function(){ if (!cap.classList.contains('scroll')) on(); });
    cap.parentNode.addEventListener('mouseleave', function(){ if (cap.classList.contains('scroll')) off(); });
    document.addEventListener('pointerdown', function(e){ if (cap.classList.contains('scroll') && !cap.parentNode.contains(e.target)) off(); });
  });

  // Instagram carousels (posts with more than one photo)
  document.querySelectorAll('.ig-car').forEach(function(car){
    var track = car.querySelector('.ig-slides'), dots = [].slice.call(car.querySelectorAll('.ig-dots button'));
    function idx(){ return Math.round(track.scrollLeft / track.clientWidth); }
    function go(i){ track.scrollTo({left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth'}); }
    function sync(){ var i = idx(); dots.forEach(function(d, j){ d.classList.toggle('on', j === i); }); }
    car.querySelector('.ig-prev').addEventListener('click', function(){ go(Math.max(0, idx() - 1)); });
    car.querySelector('.ig-next').addEventListener('click', function(){ go(Math.min(dots.length - 1, idx() + 1)); });
    dots.forEach(function(d, j){ d.addEventListener('click', function(){ go(j); }); });
    track.addEventListener('scroll', sync, {passive:true});
    sync();
  });

  // highlight the active dock link (observer, no scroll handler)
  var links = [].slice.call(document.querySelectorAll('a.nl[href^="#"]'));
  if ('IntersectionObserver' in window) {
    var navIO = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (!e.isIntersecting) return;
        var id = '#' + e.target.id;
        links.forEach(function(a){ a.classList.toggle('on', a.getAttribute('href') === id); });
      });
    }, {rootMargin:'-40% 0px -55% 0px'});
    links.forEach(function(a){ var t = document.querySelector(a.getAttribute('href')); if (t) navIO.observe(t); });
  }

  // click-to-play video facades: nothing loads from YouTube until play is pressed
  document.querySelectorAll('.frame.lite').forEach(function(el){
    function play(){
      var id = el.getAttribute('data-yt');
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id +
              '?autoplay=1&rel=0&playsinline=1&iv_load_policy=3&color=white&modestbranding=1';
      f.setAttribute('title', el.getAttribute('aria-label') || 'Video');
      f.setAttribute('allowfullscreen', '');
      f.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
      el.textContent = '';
      el.appendChild(f);
      el.classList.remove('lite');
      el.removeAttribute('role');
      el.removeAttribute('tabindex');
    }
    el.addEventListener('click', play);
    el.addEventListener('keydown', function(e){
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); }
    });
  });
})();
