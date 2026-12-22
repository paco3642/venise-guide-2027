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

// Carte interactive : points d'intérêt des visites, restaurants et hébergements.
const mapElement = document.getElementById('map-venise');
if (mapElement) {
  if (window.L) {
    const map = L.map(mapElement, { scrollWheelZoom: false }).setView([45.4385, 12.3358], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    const lieux = [
      {n:'Place Saint-Marc',t:'visites',c:[45.4342,12.3388],d:'Grand classique de votre séjour.'},
      {n:'Basilique Saint-Marc',t:'visites',c:[45.4345,12.3397],d:'À réserver/consulter selon les créneaux disponibles.'},
      {n:'Palais des Doges',t:'visites',c:[45.4337,12.3404],d:'Choisissez cette visite ou la basilique pour garder une journée légère.'},
      {n:'Giardini de la Biennale',t:'visites',c:[45.4275,12.3560],d:'Site de la Biennale ; mieux vaut choisir un seul site.'},
      {n:'Arsenale de Venise',t:'visites',c:[45.4354,12.3520],d:'Autre site de la Biennale ; mieux vaut en choisir un seul.'},
      {n:'Galleria dell’Accademia',t:'visites',c:[45.4310,12.3281],d:'Alternative de visite artistique à Dorsoduro.'},
      {n:'Collection Peggy Guggenheim',t:'visites',c:[45.4309,12.3317],d:'Autre option de visite à Dorsoduro.'},
      {n:'Marché du Rialto',t:'visites',c:[45.4380,12.3359],d:'À envisager le dernier jour si votre départ est tardif.'},
      {n:'Murano',t:'visites',c:[45.4584,12.3530],d:'Excursion de plusieurs heures, selon votre horaire de retour.'},
      {n:'Burano',t:'visites',c:[45.4855,12.4167],d:'Excursion de plusieurs heures, selon votre horaire de retour.'},
      {n:'Vogalonga — Grand Canal',t:'visites',c:[45.4400,12.3350],d:'Événement nautique annoncé le dimanche 16 mai.'},
      {n:'Osteria Al Squero',t:'restaurants',c:[45.4302,12.3260],d:'Dorsoduro · fermeture dominicale à vérifier.'},
      {n:'Osteria Bancogiro',t:'restaurants',c:[45.4382,12.3367],d:'Rialto · réservez si vous souhaitez la terrasse.'},
      {n:'Antico Gatoleto',t:'restaurants',c:[45.4433,12.3323],d:'Cannaregio.'},
      {n:'Al Covo',t:'restaurants',c:[45.4348,12.3454],d:'Castello · réservation conseillée.'},
      {n:'Trattoria al Gatto Nero',t:'restaurants',c:[45.4854,12.4163],d:'Burano · réservation conseillée.'},
      {n:'Gelateria Nico',t:'restaurants',c:[45.4293,12.3250],d:'Zattere, Dorsoduro.'},
      {n:'Cannaregio',t:'hebergements',c:[45.4452,12.3260],d:'Quartier conseillé ; emplacement illustratif, consultez l’adresse exacte de l’hôtel.'},
      {n:'Hotel Al Ponte Mocenigo',t:'hebergements',c:[45.4378,12.3310],d:'Piste d’hébergement mentionnée dans le guide ; vérifiez l’adresse exacte et les disponibilités.'},
      {n:'Dorsoduro',t:'hebergements',c:[45.4305,12.3267],d:'Quartier suggéré ; repère indicatif.'},
      {n:'Santa Croce',t:'hebergements',c:[45.4386,12.3271],d:'Quartier suggéré pour la praticité des arrivées/départs ; repère indicatif.'},
      {n:'Mestre',t:'hebergements',c:[45.4920,12.2420],d:'Option hors du centre historique ; repère indicatif.'},
      {n:'Les Zattere',t:'visites',c:[45.4290,12.3260],d:'Promenade proposée à Dorsoduro.'},
      {n:'Castello',t:'visites',c:[45.4385,12.3500],d:'Flânerie plus calme en vous éloignant de Saint-Marc.'}
    ];
    const couleurs = {visites:'#2f7a9c',restaurants:'#c0562f',hebergements:'#d9a441'};
    const marqueurs = [];
    lieux.forEach(lieu => {
      const marker = L.circleMarker(lieu.c, {radius:8,color:'#fff',weight:2,fillColor:couleurs[lieu.t],fillOpacity:.95});
      const recherche = `https://www.openstreetmap.org/search?query=${encodeURIComponent(lieu.n + ', Venise')}`;
      marker.bindPopup(`<strong>${lieu.n}</strong><br>${lieu.d}<br><a href="${recherche}" target="_blank" rel="noopener">Ouvrir dans OpenStreetMap ↗</a>`);
      marker.addTo(map);
      marqueurs.push({marker,type:lieu.t});
    });
    document.querySelectorAll('[data-map-filter]').forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('[data-map-filter]').forEach(b => {b.classList.remove('actif');b.setAttribute('aria-pressed','false');});
      btn.classList.add('actif');btn.setAttribute('aria-pressed','true');
      marqueurs.forEach(item => {
        const afficher = btn.dataset.mapFilter === 'tous' || item.type === btn.dataset.mapFilter;
        if (afficher && !map.hasLayer(item.marker)) item.marker.addTo(map);
        if (!afficher && map.hasLayer(item.marker)) map.removeLayer(item.marker);
      });
    }));
    setTimeout(() => map.invalidateSize(), 200);
  } else {
    mapElement.innerHTML = '<div style="padding:1rem;font-family:Arial,sans-serif;color:#17415a">La carte interactive n’a pas pu se charger. Vérifiez votre connexion Internet, puis actualisez la page. Vous pouvez aussi consulter <a href="https://www.openstreetmap.org/#map=13/45.4385/12.3358" target="_blank" rel="noopener">Venise sur OpenStreetMap</a>.</div>';
  }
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