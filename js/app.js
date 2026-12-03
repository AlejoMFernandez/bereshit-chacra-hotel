// Hotel Chacra Bereshit · demo liviana (hero B + la cuenta + la carpa)
(function () {
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const html = document.documentElement;
const celu = () => matchMedia('(max-width: 767px)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
html.classList.add('con-js');
const WA = '59898555025';
$$('.cuelga .tag').forEach((t, i) => t.style.setProperty('--t', i));

/* ---------- Datos (en la versión completa se editan desde el panel) ---------- */
// Tarifas por noche: Hoteles.com, enero 2027, 2 personas, desayuno incluido.
const HABS = [
  { id: 'suite', nombre: 'Suite Confort', pax: 4, precio: 450, spec: '40 m² · cama doble y 2 individuales · vista al jardín', n: 9 },
  { id: 'familiar', nombre: 'Familiar', pax: 4, precio: 400, spec: '40 m² · cama doble y 2 individuales · vista al jardín', n: 9 },
  { id: 'doble', nombre: 'Doble al jardín', pax: 2, precio: 300, spec: '40 m² · cama doble · ventanal a la pileta', n: 8 },
  { id: 'cabana', nombre: 'Cabaña de diseño', pax: 2, precio: 200, spec: '22 m² · cama queen · deck con hamaca', n: 8 },
  { id: 'tienda', nombre: 'Tienda en el parque', pax: 2, precio: 150, spec: 'Cama doble · fogón · bajo los árboles', n: 8 },
  { id: 'chacra', nombre: 'Hotel completo', pax: 30, precio: null, spec: 'Toda la chacra para ustedes, de viernes a domingo, hasta 30 personas.', n: 9 },
];
HABS.forEach(h => { h.fotos = Array.from({ length: h.n }, (_, i) => `img/hab/${h.id}-${i + 1}.webp`); });
const usd = n => 'USD ' + n.toLocaleString('es-AR');

/* ---------- Fotos: nunca grises ni vacías mientras cargan ---------- */
function cargaSuave(img) {
  if (img.complete && img.naturalWidth) { img.classList.add('ok'); return; }
  img.classList.add('carga');
  img.addEventListener('load', () => img.classList.add('ok'), { once: true });
}

/* ---------- Hero B en el celu: dos acepciones que se alternan ---------- */
const hero = $('.hb');
function rotarAcep() {
  if (!celu()) return;
  const vis = $$('.hb .acep').filter(a => getComputedStyle(a).display !== 'none');
  const i = vis.findIndex(a => a.classList.contains('on'));
  vis.forEach((a, j) => a.classList.toggle('on', j === (i + 1) % vis.length));
}
if (celu()) $$('.hb .acep')[0].classList.add('on');

/* ---------- Intro ---------- */
function abrir() {
  hero.classList.add('listo');
  $('.cuelga').classList.add('listo');
  $$('.rv', hero).forEach((el, i) => { el.style.setProperty('--d', i + 3); el.classList.add('visto'); });
  if (!reduce) setInterval(rotarAcep, 6000);
}
const primera = $('.acep img');
const listo = Promise.race([
  Promise.all([document.fonts.ready, primera && primera.decode ? primera.decode().catch(() => {}) : 0]),
  new Promise(r => setTimeout(r, 1500)),
]);
if (html.classList.contains('con-intro')) {
  const dur = celu() ? 1700 : 2200;
  Promise.all([listo, new Promise(r => setTimeout(r, dur))]).then(() => {
    $('.intro').classList.add('abre');
    setTimeout(abrir, 250);
    setTimeout(() => html.classList.remove('con-intro'), 950);
  });
} else listo.then(abrir);

/* ---------- Entradas al scrollear ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
}), { threshold: 0.18 });
$$('main section:not(.hero) .rv, .floreo, #juego').forEach((el, i) => { el.style.setProperty('--d', i % 3); io.observe(el); });

/* ---------- Botón fijo Reservar: aparece pasando el hero, se va en la cuenta ---------- */
const fijo = $('#reservarFijo');
let enHero = true, enCuenta = false, enPie = false, enCarpa = false;
const pintarFijo = () => fijo.classList.toggle('ve', !enHero && !enCuenta && !enPie && !enCarpa && !document.body.style.position);
new IntersectionObserver(es => { enCarpa = es[0].isIntersecting; pintarFijo(); }, { rootMargin: '-15% 0px -15% 0px' }).observe($('#carpa'));
new IntersectionObserver(es => { enPie = es[0].isIntersecting; pintarFijo(); }).observe($('.pie'));
new IntersectionObserver(es => { enHero = es[0].intersectionRatio > 0.35; pintarFijo(); }, { threshold: [0, 0.35, 1] }).observe(hero);
new IntersectionObserver(es => { enCuenta = es[0].isIntersecting; pintarFijo(); }, { rootMargin: '-25% 0px -25% 0px' }).observe($('#noches'));
$$('[data-ir-cuenta]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); $('#noches').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }));

/* =========================================================
   LA CUENTA · habitaciones como en Booking + fechas + total
   ========================================================= */
const est = { hab: 'suite', pax: 2, llega: null, sale: null };
const cont = $('#habs');
cont.innerHTML = HABS.map(h => `
  <article class="hab${h.id === 'chacra' ? ' hab--chacra' : ''}" data-h="${h.id}">
    <div class="hab__fotos">
      <div class="hab__pista">${h.fotos.map((f, i) => `<img src="${f}" alt="${h.nombre}, foto ${i + 1}" width="1100" height="825" loading="lazy" decoding="async" draggable="false">`).join('')}</div>
      <span class="hab__tag">Elegida</span>
      <span class="hab__cont">1 / ${h.n}</span>
      <button class="hab__fl hab__fl--p" aria-label="Foto anterior">‹</button>
      <button class="hab__fl hab__fl--n" aria-label="Foto siguiente">›</button>
      <div class="hab__puntos">${h.fotos.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>
    </div>
    <div class="hab__info">
      <h3>${h.nombre}</h3>
      <p class="hab__spec">${h.id === 'chacra' ? '' : `Hasta ${h.pax} personas · `}${h.spec}</p>
      <p class="hab__precio">${h.precio ? `<b>${usd(h.precio)}</b> la noche` : '<b>Precio a consultar</b> · promo grupos'}</p>
      <p class="hab__aviso"></p>
      <div class="hab__acc"><button class="hab__btn">Elegir</button><button class="hab__ver">Ver las ${h.n} fotos</button></div>
    </div>
  </article>`).join('');
$$('#habs img').forEach(cargaSuave);

$$('.hab', cont).forEach(card => {
  const h = HABS.find(x => x.id === card.dataset.h);
  const box = $('.hab__fotos', card), pista = $('.hab__pista', box), n = h.n;
  let i = 0;
  const ir = k => { i = (k + n) % n; pista.style.transform = `translateX(${-i * 100}%)`; $('.hab__cont', box).textContent = `${i + 1} / ${n}`; $$('.hab__puntos i', box).forEach((d, j) => d.classList.toggle('on', j === i)); };
  $('.hab__fl--p', box).addEventListener('click', e => { e.stopPropagation(); ir(i - 1); });
  $('.hab__fl--n', box).addEventListener('click', e => { e.stopPropagation(); ir(i + 1); });
  // arrastre con dedo y mouse desde cualquier punto de la foto; un toque abre el visor
  let x0 = null, y0 = 0, dx = 0, w = 1, horiz = null;
  box.addEventListener('pointerdown', e => { if (e.target.closest('.hab__fl')) return; x0 = e.clientX; y0 = e.clientY; dx = 0; horiz = null; w = box.clientWidth; box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', e => {
    if (x0 === null) return;
    const mx = e.clientX - x0, my = e.clientY - y0;
    if (horiz === null && (Math.abs(mx) > 6 || Math.abs(my) > 6)) horiz = Math.abs(mx) > Math.abs(my);
    if (!horiz) return;
    e.preventDefault();
    dx = mx; box.classList.add('arrastra');
    pista.style.transform = `translateX(calc(${-i * 100}% + ${dx}px))`;
  });
  const fin = () => {
    if (x0 === null) return;
    box.classList.remove('arrastra');
    if (horiz && Math.abs(dx) > w * 0.16) ir(i + (dx < 0 ? 1 : -1)); else if (horiz) ir(i); else if (horiz === null) abrirVisor(h, i);
    x0 = null;
  };
  box.addEventListener('pointerup', fin);
  box.addEventListener('pointercancel', () => { x0 = null; box.classList.remove('arrastra'); ir(i); });
  $('.hab__ver', card).addEventListener('click', () => abrirVisor(h, i));
  $('.hab__btn', card).addEventListener('click', () => elegirHab(h.id, true));
});

function elegirHab(id, mover) {
  est.hab = id;
  if (id === 'chacra') est.pax = 30;
  else if (HABS.find(h => h.id === id).pax < est.pax) est.pax = HABS.find(h => h.id === id).pax;
  pintarHabs(); render();
  if (mover && celu()) setTimeout(() => $('.cal').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }), 150);
}
function pintarHabs() {
  $$('.hab', cont).forEach(c => {
    const h = HABS.find(x => x.id === c.dataset.h), on = h.id === est.hab;
    const entra = h.id === 'chacra' || (est.pax !== 30 && h.pax >= est.pax);
    c.classList.toggle('elegida', on);
    c.classList.toggle('no-entra', !entra);
    $('.hab__btn', c).textContent = on ? 'Elegida' : 'Elegir';
    $('.hab__aviso', c).textContent = !entra ? (h.id === 'chacra' ? '' : `Para ${h.pax} personas`) : (h.id === 'chacra' ? 'Ideal para grupos y eventos' : '');
  });
  $$('.cuantos .chip').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.pax === est.pax)));
}
$$('.cuantos .chip').forEach(b => b.addEventListener('click', () => {
  est.pax = +b.dataset.pax;
  const actual = HABS.find(h => h.id === est.hab);
  if (est.pax === 30) est.hab = 'chacra';
  else if (actual.id === 'chacra' || actual.pax < est.pax) est.hab = HABS.find(h => h.id !== 'chacra' && h.pax >= est.pax).id;
  pintarHabs(); render();
  // que la elegida quede a la vista en la fila del celu
  if (celu()) { const c = $(`.hab[data-h="${est.hab}"]`); cont.scrollTo({ left: c.offsetLeft - cont.offsetLeft - 22, behavior: reduce ? 'auto' : 'smooth' }); }
}));

// calendario: un toque para el día que llegás y otro para el que te vas
const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
const min = new Date(hoy); min.setDate(min.getDate() + 1);
const mes0 = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
let mes = new Date(mes0);
const mesMax = new Date(hoy.getFullYear(), hoy.getMonth() + 6, 1);
const fmtMes = d => { const s = d.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }).replace(' de ', ' '); return s[0].toUpperCase() + s.slice(1); };
const fmtDia = d => d.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
const noches = () => est.llega && est.sale ? Math.round((est.sale - est.llega) / 864e5) : 0;
function pintarCal() {
  $('#calMes').textContent = fmtMes(mes);
  $('#calPrev').disabled = mes <= mes0;
  $('#calNext').disabled = mes >= mesMax;
  const pri = (mes.getDay() + 6) % 7, dias = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  let h = '';
  for (let k = 0; k < 42; k++) {
    const n = k - pri + 1;
    if (n < 1 || n > dias) { h += '<span></span>'; continue; }
    const d = new Date(mes.getFullYear(), mes.getMonth(), n);
    let cls = 'dia';
    if (est.llega && +d === +est.llega) cls += ' llega';
    else if (est.sale && +d === +est.sale) cls += ' sale';
    else if (est.llega && est.sale && d > est.llega && d < est.sale) cls += ' estadia';
    h += `<button class="${cls}" data-t="${+d}" ${d < min ? 'disabled' : ''} aria-label="${fmtDia(d)}">${n}</button>`;
  }
  $('#calGrilla').innerHTML = h;
  $('#calAyuda').textContent = !est.llega ? 'Tocá el día que llegás.' : !est.sale ? 'Ahora tocá el día que te vas.' : `${noches()} ${noches() === 1 ? 'noche' : 'noches'}. Para cambiar, tocá otra llegada.`;
}
$('#calGrilla').addEventListener('click', e => {
  const b = e.target.closest('.dia'); if (!b || b.disabled) return;
  const d = new Date(+b.dataset.t);
  if (!est.llega || est.sale || d <= est.llega) { est.llega = d; est.sale = null; }
  else est.sale = d;
  pintarCal(); render();
  if (est.sale && celu()) setTimeout(() => $('.ticket').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }), 250);
});
$('#calPrev').addEventListener('click', () => { mes = new Date(mes.getFullYear(), mes.getMonth() - 1, 1); pintarCal(); });
$('#calNext').addEventListener('click', () => { mes = new Date(mes.getFullYear(), mes.getMonth() + 1, 1); pintarCal(); });

function render() {
  const h = HABS.find(x => x.id === est.hab), n = noches();
  $('#tHab').textContent = h.id === 'chacra' ? 'Hotel completo (hasta 30)' : `${h.nombre} · ${est.pax === 4 ? '3 o 4' : est.pax} pers.`;
  $('#tLlega').textContent = est.llega ? fmtDia(est.llega) : 'Elegí el día';
  $('#tSale').textContent = est.sale ? fmtDia(est.sale) : '—';
  $('#tCalcT').textContent = h.precio ? 'Noches' : 'Noches';
  $('#tCalc').textContent = n ? (h.precio ? `${usd(h.precio)} × ${n}` : String(n)) : '—';
  $('#tTotal').textContent = h.precio ? (n ? usd(h.precio * n) : `${usd(h.precio)} / noche`) : 'A consultar';
  const fechas = est.llega && est.sale ? `del ${fmtDia(est.llega)} al ${fmtDia(est.sale)} (${n} ${n === 1 ? 'noche' : 'noches'})` : 'todavía sin fechas';
  const msg = h.id === 'chacra'
    ? `¡Hola! Vi la web y quiero consultar por el hotel completo para un grupo (hasta 30 personas).\n• Fechas: ${fechas}\n¿Tienen disponibilidad y qué precio tiene?`
    : `¡Hola! Vi la web y quiero pedir estas noches:\n• ${h.nombre} · ${est.pax === 4 ? '3 o 4' : est.pax} personas\n• Fechas: ${fechas}\n• Total según la web: ${n ? usd(h.precio * n) : usd(h.precio) + ' por noche'} (desayuno incluido)\n¿Tienen disponibilidad?`;
  $('#tWa').href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  $('#tWa span').textContent = h.id === 'chacra' ? 'Consultar el hotel completo' : 'Pedir por WhatsApp';
}
pintarHabs(); pintarCal(); render();

/* ---------- Visor de fotos a pantalla completa ---------- */
const visor = $('#visor'), vp = $('#visorPista');
let vHab = null, vScrollY = 0;
function abrirVisor(h, i = 0) {
  vHab = h;
  vp.innerHTML = h.fotos.map((f, k) => `<figure><img src="${f}" alt="${h.nombre}, foto ${k + 1}" width="1100" height="825" draggable="false"></figure>`).join('');
  $$('img', vp).forEach(cargaSuave);
  $('#visorTit').textContent = h.nombre;
  $('#visorElegir span').textContent = h.id === 'chacra' ? 'Consultar fechas' : h.id === 'gal' ? 'Ver noches libres' : 'Ver fechas';
  visor.hidden = false;
  vScrollY = scrollY; document.body.style.cssText = `position:fixed;top:-${vScrollY}px;left:0;right:0;width:100%`;
  pintarFijo();
  requestAnimationFrame(() => { vp.scrollLeft = i * vp.clientWidth; contar(); });
  $('#visorX').focus({ preventScroll: true });
}
const contar = () => { if (!vHab) return; const i = Math.round(vp.scrollLeft / vp.clientWidth); $('#visorCont').textContent = `${i + 1} / ${vHab.n}`; };
vp.addEventListener('scroll', () => requestAnimationFrame(contar), { passive: true });
function cerrarVisor() {
  visor.hidden = true; document.body.style.cssText = '';
  html.style.scrollBehavior = 'auto'; scrollTo(0, vScrollY); html.style.scrollBehavior = '';
  vHab = null; pintarFijo();
}
$('#visorX').addEventListener('click', cerrarVisor);
visor.addEventListener('click', e => { if (e.target === visor || e.target.tagName === 'FIGURE') cerrarVisor(); });
$('#visorPrev').addEventListener('click', () => vp.scrollBy({ left: -vp.clientWidth, behavior: 'smooth' }));
$('#visorNext').addEventListener('click', () => vp.scrollBy({ left: vp.clientWidth, behavior: 'smooth' }));
$('#visorElegir').addEventListener('click', () => { const id = vHab.id; cerrarVisor(); if (id !== 'gal') elegirHab(id); $('.cal').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: celu() ? 'start' : 'center' }); });
addEventListener('keydown', e => {
  if (visor.hidden) return;
  if (e.key === 'Escape') cerrarVisor();
  if (e.key === 'ArrowRight') $('#visorNext').click();
  if (e.key === 'ArrowLeft') $('#visorPrev').click();
});
vp.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse') return;
  e.preventDefault();
  const x0 = e.clientX, s0 = vp.scrollLeft, w = vp.clientWidth, i0 = Math.round(s0 / w);
  vp.style.scrollSnapType = 'none'; vp.style.cursor = 'grabbing';
  let movio = false;
  const m = ev => { const dx = ev.clientX - x0; if (Math.abs(dx) > 4) movio = true; vp.scrollLeft = s0 - dx; };
  const u = ev => {
    removeEventListener('pointermove', m); removeEventListener('pointerup', u);
    const dx = ev.clientX - x0, n = vHab ? vHab.n : 1;
    const i = Math.max(0, Math.min(n - 1, i0 + (dx < -60 ? 1 : dx > 60 ? -1 : 0)));
    vp.scrollTo({ left: i * w, behavior: 'smooth' });
    setTimeout(() => { vp.style.scrollSnapType = ''; vp.style.cursor = ''; }, 420);
    if (movio) vp.addEventListener('click', ev2 => ev2.stopPropagation(), { capture: true, once: true });
  };
  addEventListener('pointermove', m); addEventListener('pointerup', u);
});
// arrastre con mouse en la fila de habitaciones (tablet y desktop angosto)
(function () {
  let x0, s0, mov = false;
  cont.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || cont.scrollWidth <= cont.clientWidth || e.target.closest('.hab__fotos, button')) return;
    x0 = e.clientX; s0 = cont.scrollLeft; mov = false; cont.style.scrollSnapType = 'none';
    const m = ev => { const dx = ev.clientX - x0; if (Math.abs(dx) > 4) mov = true; cont.scrollLeft = s0 - dx; };
    const u = () => { cont.style.scrollSnapType = ''; removeEventListener('pointermove', m); removeEventListener('pointerup', u); };
    addEventListener('pointermove', m); addEventListener('pointerup', u);
  });
})();

/* ---------- GALERÍA de la chacra por lugar ---------- */
(function galeria() {
  const G = [
    { id: 'pileta', nombre: 'Pileta', n: 8 },
    { id: 'casa', nombre: 'La casa', n: 9 },
    { id: 'desayuno', nombre: 'Desayuno', n: 7 },
    { id: 'parque', nombre: 'Parque', n: 8 },
    { id: 'noche', nombre: 'De noche', n: 9 },
  ];
  const chips = $('#galChips'), mos = $('#galMosaico'), ver = $('#galVer');
  let act = 0;
  chips.innerHTML = G.map((g, i) => `<button class="gal__chip" role="tab" aria-selected="${!i}" data-i="${i}">${g.nombre} <small>${g.n}</small></button>`).join('');
  const pintar = () => {
    const g = G[act], n = celu() ? g.n : 5;
    mos.innerHTML = Array.from({ length: n }, (_, k) => `<button class="gal__f" type="button" data-k="${k}" aria-label="${g.nombre}, foto ${k + 1}"><img src="img/casa/${g.id}-${k + 1}-t.webp" alt="" loading="lazy" decoding="async" draggable="false"></button>`).join('');
    $$('img', mos).forEach(cargaSuave);
    ver.textContent = `Ver las ${g.n} fotos de ${g.nombre.toLowerCase()}`;
    mos.scrollLeft = 0;
    $$('.gal__chip', chips).forEach((b, i) => b.setAttribute('aria-selected', String(i === act)));
  };
  const abrir = k => { const g = G[act]; abrirVisor({ id: 'gal', nombre: g.nombre, n: g.n, fotos: Array.from({ length: g.n }, (_, i) => `img/casa/${g.id}-${i + 1}.webp`) }, k); };
  chips.addEventListener('click', e => { const b = e.target.closest('.gal__chip'); if (!b) return; act = +b.dataset.i; pintar(); });
  let movio = false;
  mos.addEventListener('click', e => { if (movio) { movio = false; return; } const f = e.target.closest('.gal__f'); if (f) abrir(+f.dataset.k); });
  ver.addEventListener('click', () => abrir(0));
  // arrastre con mouse en la fila del celu / tablet
  mos.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || mos.scrollWidth <= mos.clientWidth) return;
    e.preventDefault();
    const x0 = e.clientX, s0 = mos.scrollLeft; movio = false; mos.style.scrollSnapType = 'none';
    const m = ev => { const dx = ev.clientX - x0; if (Math.abs(dx) > 5) movio = true; mos.scrollLeft = s0 - dx; };
    const u = () => { mos.style.scrollSnapType = ''; removeEventListener('pointermove', m); removeEventListener('pointerup', u); };
    addEventListener('pointermove', m); addEventListener('pointerup', u);
  });
  let ancho = celu();
  addEventListener('resize', () => { if (celu() !== ancho) { ancho = celu(); pintar(); } });
  pintar();
})();

/* ---------- CÓMO LLEGAR: mapa real con el escudo, anclado a la chacra ---------- */
(function llegar() {
  const caja = $('#mapaReal'); if (!caja) return;
  const POS = [-34.838387, -54.826949];
  const cargar = () => new Promise((ok, mal) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(css);
    const sc = document.createElement('script'); sc.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; sc.onload = ok; sc.onerror = mal; document.head.appendChild(sc);
  });
  const armar = () => {
    const L = window.L, tactil = matchMedia('(pointer: coarse)').matches;
    const mapa = L.map(caja, { center: [-34.862, -54.838], zoom: 13, scrollWheelZoom: false, dragging: !tactil, tap: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(mapa);
    const icono = L.divIcon({ className: '', html: `<div class="pin-b"><div class="pin-b__c"><svg viewBox="10 6 324 228" aria-hidden="true"><path d="${window.BERE.escudo}" fill-rule="evenodd"/></svg></div></div>`, iconSize: [58, 70], iconAnchor: [29, 70] });
    L.marker(POS, { icon: icono, title: 'Hotel Chacra Bereshit', keyboard: false }).addTo(mapa);
  };
  const io3 = new IntersectionObserver(es => { if (es[0].isIntersecting) { io3.disconnect(); cargar().then(armar).catch(() => { caja.innerHTML = '<iframe title="Mapa" style="border:0;width:100%;height:100%" loading="lazy" src="https://www.google.com/maps?q=-34.838387,-54.826949&z=13&output=embed"></iframe>'; }); } }, { rootMargin: '400px' });
  io3.observe(caja);
})();

/* =========================================================
   WOW · Armá tu noche en la carpa
   ========================================================= */
const IC = {
  boda: '<circle cx="14" cy="22" r="8"/><circle cx="23" cy="22" r="8"/><path d="M12 10l2-4 2 4"/>',
  cumple: '<path d="M7 32h22V20H7z"/><path d="M7 25c3 2 5 2 7 0s5-2 7 0 5 2 8 0"/><path d="M13 20v-5M18 20v-6M23 20v-5"/><path d="M13 12.5c0-1 1-2 0-3M18 11.5c0-1 1-2 0-3M23 12.5c0-1 1-2 0-3"/>',
  empresa: '<rect x="6" y="13" width="24" height="17" rx="2"/><path d="M14 13V9h8v4M6 20h24"/>',
  otra: '<path d="M12 6h12l-2 10a4 4 0 0 1-8 0z"/><path d="M18 20v9M13 31h10"/>',
  casa: '<path d="M5 18 18 8l13 10"/><path d="M8 16v15h20V16"/><path d="M15 31v-7h6v7"/>',
  algunos: '<path d="M6 28v-9h24v9M6 24h24"/><path d="M10 19v-4h7v4"/>',
  nadie: '<path d="M8 28 20 16"/><circle cx="24" cy="12" r="5"/><path d="M6 31h24"/>',
};
const meses = (() => {
  const out = [], d = new Date(); d.setDate(1);
  for (let k = 1; k <= 6; k++) {
    const m = new Date(d.getFullYear(), d.getMonth() + k, 1);
    out.push({ id: `${m.getFullYear()}-${m.getMonth() + 1}`, b: m.toLocaleDateString('es-AR', { month: 'short' }).replace('.', '').toUpperCase(), sub: String(m.getFullYear()), nom: m.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }).replace(' de ', ' ') });
  }
  return out;
})();
const PASOS = [
  { id: 'tipo', t: '¿Qué festejan?', s: 'La carpa se viste para cada cosa.', ops: [
    { id: 'boda', ic: 'boda', nom: 'Una boda', corto: 'Boda', foto: 'ev-boda' },
    { id: 'cumple', ic: 'cumple', nom: 'Un cumpleaños', corto: 'Cumpleaños', foto: 'ev-cumple' },
    { id: 'empresa', ic: 'empresa', nom: 'Un evento de empresa', corto: 'Empresa', foto: 'ev-empresa' },
    { id: 'otra', ic: 'otra', nom: 'Otra celebración', corto: 'Celebración', foto: 'ev-otro' } ] },
  { id: 'inv', t: '¿Cuántos son?', s: 'Cada farol que se prende es una mesa más.', ops: [
    { id: '30', b: '30', nom: 'Hasta 30', faroles: 3 }, { id: '60', b: '60', nom: 'Hasta 60', faroles: 6 },
    { id: '120', b: '120', nom: 'Hasta 120', faroles: 11 }, { id: '150', b: '150+', nom: 'Más de 150', faroles: 16 } ] },
  { id: 'dormir', t: '¿Se quedan a dormir?', s: 'La casa se prende con los que duermen.', ops: [
    { id: 'toda', ic: 'casa', nom: 'Toda la chacra', sub: 'hasta 30 personas', luces: 6 },
    { id: 'algunos', ic: 'algunos', nom: 'Algunos', sub: 'los novios, la familia', luces: 3 },
    { id: 'nadie', ic: 'nadie', nom: 'Nadie', sub: 'se vuelven esa noche', luces: 0 } ] },
  { id: 'mes', t: '¿Cuándo?', s: 'Elegí el mes y te pasan las fechas libres.', ops: meses },
];
const sel = {};
let actual = 0;
const caja = $('#pasoCaja'), escena = $('#escena');

// faroles adentro de la carpa (16), colgados del techo
const roofY = x => x <= 640 ? 250 - (x - 300) * (130 / 340) : 120 + (x - 640) * (130 / 340);
const XS = [345, 385, 430, 470, 515, 555, 600, 640, 680, 725, 765, 810, 850, 895, 935, 960];
const orden = [7, 8, 6, 9, 5, 10, 4, 11, 3, 12, 2, 13, 1, 14, 0, 15]; // se prenden del centro hacia afuera
$('#faroles').innerHTML = XS.map((x, i) => {
  const top = roofY(x) + 4, largo = 26 + ((i * 37) % 4) * 14, y = Math.min(top + largo, 262);
  return `<g class="farol-g" data-i="${i}"><line x1="${x}" y1="${top}" x2="${x}" y2="${y}"/><circle class="halo" cx="${x}" cy="${y + 26}" r="44"/><use href="#farol" transform="translate(${x} ${y}) scale(1.3)"/></g>`;
}).join('');
// guirnalda de la casa a la carpa
(function () {
  const p = t => { const a = [250, 300], c = [300, 360], b = [352, 232]; const q = (1 - t) ** 2, r = 2 * (1 - t) * t, s = t * t; return [q * a[0] + r * c[0] + s * b[0], q * a[1] + r * c[1] + s * b[1]]; };
  let h = ''; for (let k = 1; k < 9; k++) { const [x, y] = p(k / 9); h += `<circle cx="${x.toFixed(1)}" cy="${(y + 5).toFixed(1)}" r="4.5" style="--d:${k * 60}ms"/>`; }
  $('#guirnalda').innerHTML = h;
})();
$$('.casa__ventanas path').forEach((v, i) => v.style.setProperty('--d', `${i * 120}ms`));
const encuadre = () => { $('.escena__svg').setAttribute('viewBox', celu() ? '-10 96 1010 504' : '0 0 1000 600'); $('#cartel').setAttribute('transform', celu() ? 'translate(600 560) scale(1.3)' : 'translate(640 562)'); };
encuadre(); addEventListener('resize', encuadre);

function pintarPaso() {
  const P = PASOS[actual];
  const seis = P.ops.length > 4;
  caja.innerHTML = `<h3>${P.t}<small>${P.s}</small></h3>
    <div class="fichas${seis ? ' fichas--6' : ''}" role="radiogroup" aria-label="${P.t}">
    ${P.ops.map(o => `<button class="ficha${sel[P.id] && sel[P.id].id === o.id ? ' elegida' : ''}" role="radio" aria-checked="${sel[P.id] && sel[P.id].id === o.id}" data-op="${o.id}">
      <span class="ficha__bola">${o.ic ? `<svg viewBox="0 0 36 36" aria-hidden="true">${IC[o.ic]}</svg>` : `<b>${o.b}</b>`}</span>
      <span class="ficha__nom">${o.nom && !o.b ? o.nom : (o.sub || o.nom)}${o.sub && o.ic ? `<small>${o.sub}</small>` : ''}</span>
    </button>`).join('')}</div>`;
  $$('#pasos button').forEach((b, i) => { b.classList.toggle('activo', i === actual); b.classList.toggle('hecho', !!sel[PASOS[i].id]); });
  $$('.ficha', caja).forEach(f => armarFicha(f));
  if (!reduce) $$('.ficha', caja).forEach((f, i) => f.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: i * 60, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
}
function pintarFinal() {
  caja.innerHTML = `<div class="final"><h3>Tu noche en la carpa<small>Revisá y consultala por WhatsApp.</small></h3>
    <dl>${PASOS.map(P => `<div><dt>${P.t.replace(/[¿?]/g, '')}</dt><dd>${sel[P.id] ? (sel[P.id].corto || sel[P.id].nom) : '—'}</dd></div>`).join('')}</dl>
    <button type="button" id="otraVez">Empezar de nuevo</button></div>`;
  $$('#pasos button').forEach(b => { b.classList.remove('activo'); b.classList.add('hecho'); });
  $('#otraVez').addEventListener('click', () => { Object.keys(sel).forEach(k => delete sel[k]); actual = 0; aplicar(); pintarPaso(); });
}
function elegir(id) {
  const P = PASOS[actual]; if (!P) return;
  sel[P.id] = P.ops.find(o => o.id === id);
  $$('.ficha', caja).forEach(f => { const on = f.dataset.op === id; f.classList.toggle('elegida', on); f.setAttribute('aria-checked', on); });
  aplicar(P.id);
  const sig = PASOS.findIndex(x => !sel[x.id]);
  setTimeout(() => { if (sig === -1) { actual = PASOS.length; pintarFinal(); } else { actual = sig; pintarPaso(); } }, reduce ? 0 : 650);
}
function aplicar(cambio) {
  const t = sel.tipo, inv = sel.inv, d = sel.dormir, m = sel.mes;
  // foto de la carpa según lo que festejan
  const img = $('#fotoCarpa'), href = `img/${t ? t.foto : 'ev-boda'}.webp`;
  if (img.getAttribute('href') && img.getAttribute('href') !== href) {
    img.classList.add('sale');
    const pre = new Image(); pre.src = href;
    (pre.decode ? pre.decode() : Promise.resolve()).catch(() => {}).then(() => setTimeout(() => { img.setAttribute('href', href); img.classList.remove('sale'); }, 250));
  }
  $('#guirnalda').classList.toggle('on', !!t);
  // faroles: uno por mesa
  const n = inv ? inv.faroles : (t ? 2 : 0);
  orden.forEach((fi, k) => { const g = $(`.farol-g[data-i="${fi}"]`); g.style.setProperty('--d', `${k * 70}ms`); g.classList.toggle('on', k < n); });
  // casa: ventanas que se prenden
  const luces = d ? d.luces : 0;
  $$('.casa__ventanas path').forEach((v, i) => v.classList.toggle('on', i < luces));
  // cartel
  const partes = [t && t.corto, inv && `${inv.b} invitados`, m && m.b.charAt(0) + m.b.slice(1).toLowerCase()].filter(Boolean);
  $('#cartelTxt').textContent = partes.length ? partes.join(' · ') : 'Tu noche';
  if (cambio && !reduce) { const c = $('#cartel'); c.animate([{opacity:1},{opacity:.55},{opacity:1}],{duration:450}); }
  // resumen + WhatsApp
  const linea = t ? [t.nom, inv && `${inv.nom.toLowerCase()} invitados`, d && (d.id === 'toda' ? 'con la chacra entera para dormir' : d.id === 'algunos' ? 'algunos se quedan a dormir' : 'sin alojamiento'), m && `en ${m.nom}`].filter(Boolean).join(', ') + '.' : 'Elegí qué festejan.';
  $('#resumen').textContent = linea;
  const cta = $('#cta'), completo = PASOS.every(P => sel[P.id]);
  const msg = `¡Hola! Armé mi evento en la web de Bereshit y quiero consultar:\n• ${t ? t.nom : 'Evento'}\n• Invitados: ${inv ? inv.nom.toLowerCase() : 'a definir'}\n• Alojamiento: ${d ? d.nom + (d.sub ? ` (${d.sub})` : '') : 'a definir'}\n• Mes: ${m ? m.nom : 'a definir'}\n¿Qué fechas tienen libres y qué presupuesto manejan?`;
  cta.href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  cta.classList.toggle('late', completo && !reduce);
  cta.setAttribute('aria-disabled', t ? 'false' : 'true');
  $('#ayuda').textContent = completo ? 'Así queda tu noche. Consultala por WhatsApp.' : 'Tocá una ficha o arrastrala a la carpa';
}

// fichas: tocar elige; arrastrar hasta la carpa también
function armarFicha(f) {
  let x0, y0, fant = null, id = null;
  f.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    x0 = e.clientX; y0 = e.clientY; id = e.pointerId; f.setPointerCapture(id);
  });
  f.addEventListener('pointermove', e => {
    if (id !== e.pointerId) return;
    if (!fant && Math.hypot(e.clientX - x0, e.clientY - y0) > 8) {
      fant = document.createElement('div'); fant.className = 'fantasma';
      fant.innerHTML = $('.ficha__bola', f).innerHTML; document.body.appendChild(fant);
    }
    if (fant) {
      fant.style.transform = `translate(${e.clientX - 40}px, ${e.clientY - 40}px)`;
      const r = escena.getBoundingClientRect();
      escena.classList.toggle('apunta', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom);
    }
  });
  const fin = e => {
    if (id !== e.pointerId) return;
    id = null;
    if (fant) {
      const dentro = escena.classList.contains('apunta');
      escena.classList.remove('apunta'); fant.remove(); fant = null;
      if (dentro) elegir(f.dataset.op);
      f.dataset.arrastre = '1';
    }
  };
  f.addEventListener('pointerup', fin);
  f.addEventListener('pointercancel', e => { if (fant) { fant.remove(); fant = null; escena.classList.remove('apunta'); } id = null; });
  f.addEventListener('click', e => { if (f.dataset.arrastre) { delete f.dataset.arrastre; return; } elegir(f.dataset.op); });
}
$$('#pasos button').forEach(b => b.addEventListener('click', () => { actual = +b.dataset.ir; pintarPaso(); }));
pintarPaso(); aplicar();
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); $('#fotoCarpa').setAttribute('href', `img/${sel.tipo ? sel.tipo.foto : 'ev-boda'}.webp`); } }, { rootMargin: '600px 0px' }).observe(escena);
// invitación: al entrar en pantalla, dos faroles se prenden solos
const io2 = new IntersectionObserver(es => { if (es[0].isIntersecting) { io2.disconnect(); $$('.farol-g').slice(7, 9).forEach(g => g.classList.add('on')); } }, { threshold: .4 });
io2.observe(escena);
})();
