document.querySelectorAll('[data-bg]').forEach(el => {
  const url = el.dataset.bg;
  const img = new Image();
  img.onload = () => { el.style.backgroundImage = `url("${url}")`; };
  img.onerror = () => { el.style.backgroundImage = 'linear-gradient(135deg,#2f7a9c,#17415a)'; };
  img.src = url;
});

const depart = new Date('2027-05-14T00:00:00');
function maj() {
  const jours = document.getElementById('cj');
  const heures = document.getElementById('ch');
  const minutes = document.getElementById('cm');
  const secondes = document.getElementById('cs');
  if (!jours || !heures || !minutes || !secondes) return;
  let d = Math.max(0, depart - new Date());
  jours.textContent = Math.floor(d / 864e5);
  heures.textContent = String(Math.floor(d / 36e5) % 24).padStart(2, '0');
  minutes.textContent = String(Math.floor(d / 6e4) % 60).padStart(2, '0');
  secondes.textContent = String(Math.floor(d / 1e3) % 60).padStart(2, '0');
}
maj();
setInterval(maj, 1000);

const menu = document.getElementById('menu');
const haut = document.getElementById('haut');
const progress = document.getElementById('progress');
window.addEventListener('scroll', () => {
  const h = document.documentElement;
  const pct = h.scrollHeight > h.clientHeight ? (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 : 0;
  if (progress) progress.style.width = pct + '%';
  if (menu) menu.classList.toggle('solide', h.scrollTop > 60);
  if (haut) haut.classList.toggle('visible', h.scrollTop > 600);
}, { passive: true });
haut?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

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

// Carte interactive des visites, restaurants et hébergements.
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

const anciens = document.querySelector('[data-photo="ancienne"]');
const nouveaux = document.querySelector('[data-photo="nouvelle"]');
const comparateurImages = document.querySelector('.comparateur-images');
const comparateurVide = document.querySelector('.comparateur-vide');
const imageUrls = {ancienne:null,nouvelle:null};
function majComparateur() {
  if (!comparateurImages || !comparateurVide) return;
  const avant = comparateurImages.querySelector('img[alt="Ancienne photo de Venise"]');
  const apres = comparateurImages.querySelector('img[alt="Nouvelle photo de Venise"]');
  if (!avant || !apres) return;
  avant.src = imageUrls.ancienne || '';
  apres.src = imageUrls.nouvelle || '';
  const complet = Boolean(imageUrls.ancienne && imageUrls.nouvelle);
  comparateurImages.hidden = !complet;
  comparateurVide.hidden = complet;
  if (!complet) comparateurVide.textContent = imageUrls.ancienne || imageUrls.nouvelle ? 'Ajoutez l’autre photo pour afficher la comparaison.' : 'Choisissez vos deux photos pour les comparer côte à côte.';
}
[[anciens,'ancienne'],[nouveaux,'nouvelle']].forEach(([input,type]) => input?.addEventListener('change', () => {
  const fichier = input.files && input.files[0];
  if (imageUrls[type]) URL.revokeObjectURL(imageUrls[type]);
  imageUrls[type] = fichier ? URL.createObjectURL(fichier) : null;
  majComparateur();
}));

function lireStockage(cle, defaut) {
  try { const valeur = localStorage.getItem(cle); return valeur ? JSON.parse(valeur) : defaut; }
  catch (e) { return defaut; }
}
function ecrireStockage(cle, valeur) {
  try { localStorage.setItem(cle, JSON.stringify(valeur)); } catch (e) {}
}

const bingoItems = ['Lion ailé','Puits ancien','Chat vénitien','Linge suspendu','Gondole ou rame','Petit pont','Masque vénitien','Bateau de livraison','Porte colorée'];
const bingoMode = document.getElementById('bingoMode');
const bingoBoards = document.getElementById('bingoBoards');
const bingoStatus = document.getElementById('bingoStatus');
let bingoState = lireStockage('venise2027-bingo',{mode:'commun',boards:[Array(9).fill(false),Array(9).fill(false)]});
function ligneBingo(cases) {
  const lignes = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  return lignes.some(ligne => ligne.every(i => cases[i]));
}
function afficherBingo() {
  if (!bingoBoards || !bingoMode || !bingoStatus) return;
  if (!bingoState || !Array.isArray(bingoState.boards) || !bingoState.boards[0] || !bingoState.boards[1]) {
    bingoState = {mode:'commun',boards:[Array(9).fill(false),Array(9).fill(false)]};
  }
  if (!['commun','defi'].includes(bingoState.mode)) bingoState.mode = 'commun';
  bingoState.boards = bingoState.boards.map(b => Array.from({length:9},(_,i)=>Boolean(b[i])));
  bingoMode.value = bingoState.mode;
  bingoBoards.replaceChildren();
  const nombres = bingoState.mode === 'commun' ? 1 : 2;
  for (let joueur=0;joueur<nombres;joueur++) {
    const board = document.createElement('div'); board.className='bingo-board';
    const titre = document.createElement('h4'); titre.textContent = bingoState.mode === 'commun' ? 'Votre grille commune' : `Joueur ${joueur+1}`; board.appendChild(titre);
    const cellules = document.createElement('div'); cellules.className='bingo-cells';
    bingoItems.forEach((nom,i) => {
      const bouton=document.createElement('button'); bouton.type='button'; bouton.className='bingo-cell'; bouton.textContent=nom; bouton.setAttribute('aria-pressed',String(Boolean(bingoState.boards[joueur][i])));
      if (bingoState.boards[joueur][i]) bouton.classList.add('fait');
      bouton.addEventListener('click',()=>{bingoState.boards[joueur][i]=!bingoState.boards[joueur][i];ecrireStockage('venise2027-bingo',bingoState);afficherBingo();});
      cellules.appendChild(bouton);
    });
    board.appendChild(cellules); bingoBoards.appendChild(board);
  }
  if (bingoState.mode === 'commun') bingoStatus.textContent = ligneBingo(bingoState.boards[0]) ? '🎉 Bingo ! Vous avez complété une ligne ensemble.' : 'Cochez les éléments que vous repérez pendant vos promenades.';
  else {
    const gag=ligneBingo(bingoState.boards[0]), gagnant=ligneBingo(bingoState.boards[1]);
    bingoStatus.textContent = gag && gagnant ? '🎉 Vous avez tous les deux une ligne ! À vous de choisir la pause-café.' : gag ? '🎉 Joueur 1 a une ligne : il choisit la prochaine pause-café !' : gagnant ? '🎉 Joueur 2 a une ligne : il choisit la prochaine pause-café !' : 'Le premier joueur à compléter une ligne choisit la prochaine pause-café.';
  }
}
bingoMode?.addEventListener('change',()=>{bingoState.mode=bingoMode.value;ecrireStockage('venise2027-bingo',bingoState);afficherBingo();});
document.getElementById('resetBingo')?.addEventListener('click',()=>{bingoState={mode:bingoMode.value,boards:[Array(9).fill(false),Array(9).fill(false)]};ecrireStockage('venise2027-bingo',bingoState);afficherBingo();});
if (bingoBoards) afficherBingo();

const photoChallenges=['Une porte colorée','Un reflet dans l’eau','Un détail de gondole','Une cour cachée','Un bateau de livraison'];
const photoMode=document.getElementById('photoMode');
const photoChallengesElement=document.getElementById('photoChallenges');
const photoStatus=document.getElementById('photoStatus');
let photoState=lireStockage('venise2027-photo',{mode:'commun',done:[Array(5).fill(false),Array(5).fill(false)]});
function afficherDefisPhoto(){
  if(!photoChallengesElement || !photoMode || !photoStatus)return;
  if(!photoState || !Array.isArray(photoState.done) || !photoState.done[0] || !photoState.done[1])photoState={mode:'commun',done:[Array(5).fill(false),Array(5).fill(false)]};
  if(!['commun','defi'].includes(photoState.mode))photoState.mode='commun';
  photoState.done=photoState.done.map(g=>Array.from({length:5},(_,i)=>Boolean(g[i])));
  photoMode.value=photoState.mode; photoChallengesElement.replaceChildren();
  const joueurs=photoState.mode==='commun'?1:2;
  for(let joueur=0;joueur<joueurs;joueur++){
    const groupe=document.createElement('div');groupe.className='photo-defis';
    photoChallenges.forEach((nom,i)=>{
      const carte=document.createElement('div');carte.className='photo-defi';
      const titre=document.createElement('strong');titre.textContent=nom;carte.appendChild(titre);
      const label=document.createElement('label');const input=document.createElement('input');input.type='checkbox';input.checked=Boolean(photoState.done[joueur][i]);
      const texte=document.createElement('span');texte.textContent=photoState.mode==='commun'?'Défi réalisé':`Réalisé par joueur ${joueur+1}`;
      input.addEventListener('change',()=>{photoState.done[joueur][i]=input.checked;ecrireStockage('venise2027-photo',photoState);afficherDefisPhoto();});label.append(input,texte);carte.appendChild(label);groupe.appendChild(carte);
    });
    if(photoState.mode==='defi'){const entete=document.createElement('h4');entete.textContent=`Joueur ${joueur+1}`;photoChallengesElement.appendChild(entete);}
    photoChallengesElement.appendChild(groupe);
  }
  const completes=photoState.mode==='commun'?photoState.done[0].filter(Boolean).length:Math.max(...photoState.done.map(g=>g.filter(Boolean).length));
  photoStatus.textContent=photoState.mode==='commun'?`${completes} / ${photoChallenges.length} défis photo réalisés ensemble.`:`Meilleure collection : ${completes} / ${photoChallenges.length} défis cochés. Comparez vos photos à la fin du séjour !`;
}
photoMode?.addEventListener('change',()=>{photoState.mode=photoMode.value;ecrireStockage('venise2027-photo',photoState);afficherDefisPhoto();});
document.getElementById('resetPhoto')?.addEventListener('click',()=>{photoState={mode:photoMode.value,done:[Array(5).fill(false),Array(5).fill(false)]};ecrireStockage('venise2027-photo',photoState);afficherDefisPhoto();});
if(photoChallengesElement) afficherDefisPhoto();

const items = [...document.querySelectorAll('#checklist li')];
let sauvegarde = {};
try { sauvegarde = JSON.parse(localStorage.getItem('venise2027') || '{}'); } catch (e) {}
function majListe() {
  const n = items.filter(li => li.classList.contains('fait')).length;
  const compteur = document.getElementById('compteurListe');
  const barre = document.getElementById('barreListe');
  if (compteur) compteur.textContent = `${n} / ${items.length} conseils validés`;
  if (barre) barre.style.width = (items.length ? n / items.length * 100 : 0) + '%';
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
