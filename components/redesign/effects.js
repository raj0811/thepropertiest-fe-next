// Generated from propertist-redesign.html. The page script, with its timers and listeners undone on leaving.
export default function startEffects() {
  const undo = [];
  let live = true;
  const setTimeout = (f, ms) => { const id = window.setTimeout(f, ms); undo.push(() => window.clearTimeout(id)); return id; };
  const setInterval = (f, ms) => { const id = window.setInterval(f, ms); undo.push(() => window.clearInterval(id)); return id; };
  const clearInterval = (id) => window.clearInterval(id);
  const requestAnimationFrame = (f) => window.requestAnimationFrame((t) => { if (live) f(t); });
  const addEventListener = (type, f, opts) => { window.addEventListener(type, f, opts); undo.push(() => window.removeEventListener(type, f, opts)); };
  const IntersectionObserver = class extends window.IntersectionObserver {
    constructor(f, opts) { super(f, opts); undo.push(() => this.disconnect()); }
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* loader -> hero intro */
  setTimeout(() => {
    $('#loader').classList.add('done');
    document.body.classList.add('ready');
    $('#hero').classList.add('ready');
  }, 1300);

  /* split headings into words */
  $$('.split').forEach(el => {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            const w = document.createElement('span'); w.className = 'w';
            const i = document.createElement('span'); i.textContent = t;
            w.appendChild(i); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    $$('.w > span', el).forEach((s, i) => s.style.transitionDelay = (i * 0.07) + 's');
  });

  /* reveal on scroll */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        (clipped.get(e.target) || []).forEach(el => el.classList.add('in'));
        const c = e.target.querySelector('[data-count]') || (e.target.dataset.count !== undefined ? e.target : null);
        if (c) countUp(c);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0, rootMargin: '0px 0px -60px 0px' });
  $$('.rv, .split').forEach(el => io.observe(el));
  const clipped = new Map();
  $$('.rv-img').forEach(el => {
    const box = el.parentElement;
    clipped.set(box, [...(clipped.get(box) || []), el]);
    io.observe(box);
  });

  /* counters */
  function countUp(el) {
    const end = +el.dataset.count, dur = 2200, t0 = performance.now();
    const step = t => {
      const p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.innerHTML = Math.round(end * e).toLocaleString('en-IN') + (p === 1 ? '<sup>+</sup>' : '');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* hero slideshow */
  const slides = $$('.slide'), dots = $$('#dots button');
  const caps = [['Kalpataru Vivant','JVLR, Western Suburbs'],['Kalpataru Blossoms','Sinhagad Road, Pune'],['Vivere by Kolte Patil','Goregaon West, Mumbai']];
  let cur = 0, timer;
  const go = n => {
    slides[cur].classList.remove('active'); dots[cur].classList.remove('on');
    cur = (n + slides.length) % slides.length;
    slides[cur].classList.add('active');
    void dots[cur].offsetWidth; dots[cur].classList.add('on');
    const cap = $('#slideCap'); cap.style.opacity = 0;
    setTimeout(() => { cap.innerHTML = `<b>${caps[cur][0]}</b>${caps[cur][1]}`; cap.style.opacity = 1; }, 400);
    clearInterval(timer); timer = setInterval(() => go(cur + 1), 6000);
  };
  $('#slideCap').style.transition = 'opacity .4s';
  dots.forEach((d, i) => d.onclick = () => go(i));
  timer = setInterval(() => go(cur + 1), 6000);

  /* search tabs */
  $$('.tab').forEach(t => t.onclick = () => { $$('.tab').forEach(x => x.classList.remove('on')); t.classList.add('on'); });

  /* scroll-driven effects */
  const nav = $('#nav'), prog = $('#progress'), hero = $('#hero'), heroContent = $('.hero-content');
  const hs = $('.hscroll'), track = $('#htrack'), hbar = $('#hbar');
  const para = $$('[data-parallax]');
  const fbig = $('#fbig');
  let ticking = false;
  const onScroll = () => {
    const y = scrollY, vh = innerHeight;
    nav.classList.toggle('scrolled', y > 40);
    prog.style.width = (y / (document.documentElement.scrollHeight - vh) * 100) + '%';

    // hero parallax + fade
    if (y < vh * 1.2) {
      $('#slides').style.transform = `translateY(${y * 0.35}px)`;
      heroContent.style.transform = `translateY(${y * 0.18}px)`;
      heroContent.style.opacity = 1 - y / (vh * 0.85);
    }
    // generic parallax
    para.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const off = (r.top + r.height / 2 - vh / 2) * -(+el.dataset.parallax);
        el.style.transform = `translateY(${off}px)`;
      }
    });
    // horizontal collections
    const r = hs.getBoundingClientRect();
    const total = hs.offsetHeight - vh;
    const p = Math.min(Math.max(-r.top / total, 0), 1);
    const max = track.scrollWidth - innerWidth;
    track.style.transform = `translateX(${-p * max}px)`;
    hbar.style.width = (p * 100) + '%';
    // footer outline text slide
    const fr = fbig.getBoundingClientRect();
    if (fr.top < vh) fbig.style.transform = `translateX(${(fr.top - vh) * 0.25}px)`;
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* custom cursor on property cards */
  const cursor = $('#cursor'), lp = $('#locPreview');
  let mx = 0, my = 0, cx = 0, cy = 0;
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  (function loop() { cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18; cursor.style.left = cx + 'px'; cursor.style.top = cy + 'px';
    lp.style.left = cx + 'px'; lp.style.top = cy + 'px'; requestAnimationFrame(loop); })();
  $$('[data-cursor]').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('show'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('show'));
  });

  /* locality hover preview */

  $$('.loc-item').forEach(el => {
    el.addEventListener('mouseenter', () => { lp.style.backgroundImage = `url('${el.dataset.img}')`; lp.classList.add('show'); });
    el.addEventListener('mouseleave', () => lp.classList.remove('show'));
  });

  /* testimonials */
  const qs = $$('.q'); let qi = 0;
  const showQ = n => { qs[qi].classList.remove('on'); qi = (n + qs.length) % qs.length; qs[qi].classList.add('on'); };
  $('#qNext').onclick = () => showQ(qi + 1);
  $('#qPrev').onclick = () => showQ(qi - 1);
  setInterval(() => showQ(qi + 1), 7000);

  /* magnetic buttons */
  $$('.pr-btn').forEach(b => {
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width/2) * 0.18}px, ${(e.clientY - r.top - r.height/2) * 0.3}px)`; });
    b.addEventListener('mouseleave', () => b.style.transform = '');
  });

  return () => {
    live = false;
    undo.forEach((f) => f());
    document.body.classList.remove('ready');
  };
}
