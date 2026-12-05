'use strict';

const byId = (id) => document.getElementById(id);
const viewer = byId('visor');
const links = byId('indice');
const search = byId('buscar');
const previous = byId('anterior');
const next = byId('siguiente');
const full = byId('pantalla');
const share = byId('compartir');
let active = 0;
let touchStart = null;

const keyFor = (number) => '#lamina-' + number;
const simplify = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function makeIndex() {
  return laminas.map((slide, index) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = keyFor(slide.numero);
    link.className = 'slide-link';
    const image = document.createElement('img');
    image.src = 'assets/laminas/' + slide.numero + '-mini.webp';
    image.alt = '';
    image.loading = 'lazy';
    const caption = document.createElement('span');
    const number = document.createElement('small');
    number.textContent = slide.numero;
    const name = document.createElement('strong');
    name.textContent = slide.titulo;
    caption.append(number, name);
    link.append(image, caption);
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(index, true);
    });
    item.append(link);
    links.append(item);
    return { item, link, terms: simplify([slide.numero, slide.seccion, slide.titulo].join(' ')) };
  });
}

const entries = makeIndex();

function show(index, updateLocation = false) {
  if (index < 0 || index >= laminas.length) return;
  active = index;
  const info = laminas[index];
  const image = byId('lamina');
  image.src = 'assets/laminas/' + info.numero + '.webp';
  image.alt = 'Lámina ' + info.numero + '. ' + info.titulo;
  byId('numero').textContent = info.numero;
  byId('seccion').textContent = info.seccion;
  byId('lectura-titulo').textContent = info.titulo;
  byId('lectura-texto').textContent = info.resumen;
  byId('progreso').style.width = ((index + 1) / laminas.length * 100) + '%';
  previous.disabled = index === 0;
  next.disabled = index === laminas.length - 1;
  entries.forEach(({link}, linkIndex) => {
    if (linkIndex === index) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  if (updateLocation && location.hash !== keyFor(info.numero)) {
    history.pushState(null, '', keyFor(info.numero));
  }
  byId('aviso').textContent = image.alt;
}

function fromLocation() {
  const index = laminas.findIndex((slide) => keyFor(slide.numero) === location.hash);
  show(index < 0 ? 0 : index);
}

function filterIndex() {
  const query = simplify(search.value.trim());
  let visible = 0;
  for (const entry of entries) {
    const match = entry.terms.includes(query);
    entry.item.hidden = !match;
    if (match) visible++;
  }
  byId('sin-resultados').hidden = visible > 0;
}

function updateFullscreenButton() {
  const expanded = document.fullscreenElement === viewer || viewer.classList.contains('expanded');
  const title = expanded ? 'Salir de pantalla completa' : 'Pantalla completa';
  full.title = title;
  full.setAttribute('aria-label', title);
  document.body.classList.toggle('overlay-open', expanded);
}

async function toggleFullscreen() {
  if (document.fullscreenElement === viewer) {
    await document.exitFullscreen();
    return;
  }
  if (viewer.classList.contains('expanded')) {
    viewer.classList.remove('expanded');
  } else if (viewer.requestFullscreen) {
    try {
      await viewer.requestFullscreen();
    } catch {
      viewer.classList.add('expanded');
    }
  } else {
    viewer.classList.add('expanded');
  }
  updateFullscreenButton();
}

function legacyCopy(text) {
  const input = document.createElement('textarea');
  input.value = text;
  input.className = 'sr-only';
  viewer.append(input);
  input.select();
  const result = document.execCommand('copy');
  input.remove();
  share.focus();
  return result;
}

async function copyLink() {
  const url = new URL(keyFor(laminas[active].numero), location.href).href;
  try {
    if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(url);
    else if (!legacyCopy(url)) throw new Error('Clipboard unavailable');
    share.title = 'Enlace copiado';
    share.setAttribute('aria-label', 'Enlace copiado');
    byId('aviso').textContent = 'Enlace copiado.';
    window.setTimeout(() => {
      share.title = 'Copiar enlace a esta lámina';
      share.setAttribute('aria-label', share.title);
    }, 2000);
  } catch {
    window.prompt('Copia el enlace a esta lámina', url);
  }
}

search.addEventListener('input', filterIndex);
previous.addEventListener('click', () => show(active - 1, true));
next.addEventListener('click', () => show(active + 1, true));
full.addEventListener('click', toggleFullscreen);
share.addEventListener('click', copyLink);
document.addEventListener('fullscreenchange', updateFullscreenButton);
window.addEventListener('popstate', fromLocation);
window.addEventListener('hashchange', fromLocation);
document.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.target.matches('input, textarea, select, [contenteditable]')) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    show(active + (event.key === 'ArrowRight' ? 1 : -1), true);
  } else if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault();
    show(event.key === 'Home' ? 0 : laminas.length - 1, true);
  } else if (event.key.toLowerCase() === 'f' && !event.repeat) {
    event.preventDefault();
    toggleFullscreen();
  } else if (event.key === 'Escape' && viewer.classList.contains('expanded')) {
    viewer.classList.remove('expanded');
    updateFullscreenButton();
  }
});

const picture = byId('lamina');
picture.addEventListener('touchstart', (event) => {
  const { clientX, clientY } = event.changedTouches[0];
  touchStart = { clientX, clientY };
}, { passive: true });
picture.addEventListener('touchend', (event) => {
  if (!touchStart) return;
  const { clientX, clientY } = event.changedTouches[0];
  const dx = clientX - touchStart.clientX;
  const dy = clientY - touchStart.clientY;
  touchStart = null;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) show(active + (dx < 0 ? 1 : -1), true);
}, { passive: true });
picture.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });

fromLocation();
