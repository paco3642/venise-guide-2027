document.querySelectorAll('[data-bg]').forEach(el => {
  const url = el.dataset.bg;
  const img = new Image();
  img.onload = () => { el.style.backgroundImage = `url("${url}")`; };
  img.onerror = () => { el.style.backgroundImage = 'linear-gradient(135deg,#2f7a9c,#17415a)'; };
  img.src = url;
});

const depart = new Date('2027-05-14T00:00:00');
function maj() {
  let d = depart - new Date();
  if (d < 0) d = 0;
  const j = Math.floor(d / 864e5), h = Math.floor(d / 36e5) % 24,
    m = Math.floor(d / 6e4) % 60, s = Math.floor(d / 1e3) % 60;
  document.getElementById('cj').textContent = j;
  document.getElementById('ch').textContent = String(h).padStart(2, '0');
  document.getElementById('cm').textContent = String(m).padStart(2, '0');
  document.getElementById('cs').textContent = String(s).padStart(2, '0');
}
maj();
setInterval(maj, 1000);

const menu = document.getElementById('menu');
const haut = document.getElementById('haut');
const progress = document.getElementById('progress');
window.addEventListener('scroll', () => {
  const h = document.documentElement;
  const pct = h.scrollHeight > h.clientHeight ? (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 : 0;
  progress.style.width = pct + '%';
  menu.classList.toggle('solide', h.scrollTop > 60);
  haut.classList.toggle('visible', h.scrollTop > 600);
}, { passive: true });
haut.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

const liens = [...document.querySelectorAll('nav a')];
if ('IntersectionObserver' in window) {
  const obsNav = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) liens.forEach(l => l.classList.toggle('actif', l.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('header[id], section[id]').forEach(s => obsNav.observe(s));

  const obs = new IntersectionObserver(es => {
    es.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), (i % 3) * 120);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

  const obsStats = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const b = e.target, cible = +b.dataset.cible;
      let n = 0;
      const t = setInterval(() => { n++; b.textContent = n; if (n >= cible) clearInterval(t); }, 250);
      obsStats.unobserve(b);
    });
  });
  document.querySelectorAll('[data-cible]').forEach(b => obsStats.observe(b));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  document.querySelectorAll('[data-cible]').forEach(b => b.textContent = b.dataset.cible);
}

document.querySelectorAll('.onglet').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.onglet').forEach(b => { b.classList.remove('actif'); b.setAttribute('aria-selected', 'false'); });
    document.querySelectorAll('.panneau').forEach(p => p.classList.remove('actif'));
    btn.classList.add('actif');
    btn.setAttribute('aria-selected', 'true');
    document.getElementById(btn.dataset.jour).classList.add('actif');
  });
});

document.querySelectorAll('.filtre').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filtre').forEach(b => { b.classList.remove('actif'); b.setAttribute('aria-pressed', 'false'); });
    btn.classList.add('actif');
    btn.setAttribute('aria-pressed', 'true');
    const f = btn.dataset.f;
    document.querySelectorAll('.resto').forEach(r => r.classList.toggle('cache', f !== 'tous' && !r.dataset.cat.split(' ').includes(f)));
  });
});

document.querySelectorAll('.hotel').forEach(h => {
  h.addEventListener('click', () => h.classList.toggle('retourne'));
  h.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); h.classList.toggle('retourne'); }
  });
});

const items = [...document.querySelectorAll('#checklist li')];
let sauvegarde = {};
try { sauvegarde = JSON.parse(localStorage.getItem('venise2027') || '{}'); } catch (e) {}
function majListe() {
  const n = items.filter(li => li.classList.contains('fait')).length;
  document.getElementById('compteurListe').textContent = `${n} / ${items.length} conseils validés`;
  document.getElementById('barreListe').style.width = (items.length ? n / items.length * 100 : 0) + '%';
}
function basculer(li) {
  li.classList.toggle('fait');
  li.setAttribute('aria-checked', String(li.classList.contains('fait')));
  sauvegarde[li.dataset.id] = li.classList.contains('fait');
  try { localStorage.setItem('venise2027', JSON.stringify(sauvegarde)); } catch (e) {}
  majListe();
}
items.forEach(li => {
  if (sauvegarde[li.dataset.id]) { li.classList.add('fait'); li.setAttribute('aria-checked', 'true'); }
  li.addEventListener('click', () => basculer(li));
  li.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); basculer(li); }
  });
});
majListe();