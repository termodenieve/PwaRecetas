'use strict';
const KEY = 'notas-cocina-recetas-v1';
const CATEGORIES = ['Desayuno', 'Comida', 'Postre'];
const INITIAL = [
  {id:'ejemplo-1',title:'Panqueques de domingo',category:'Desayuno',time:'20 min',ingredients:'1 taza de harina\n1 huevo\n¾ taza de leche\n1 cucharadita de polvo para hornear\n1 cucharada de azúcar\nMantequilla para la sartén',notes:'1. Mezcla los ingredientes secos.\n2. Agrega el huevo y la leche; integra sin batir de más.\n3. Cocina porciones en una sartén engrasada a fuego medio. Voltea cuando aparezcan burbujas y cocina hasta que el centro esté hecho.\n\nSirve con fruta y un poquito de miel.'},
  {id:'ejemplo-2',title:'Pasta con tomate y albahaca',category:'Comida',time:'30 min',ingredients:'200 g de pasta\n3 tomates maduros\n1 diente de ajo\n2 cucharadas de aceite de oliva\nAlbahaca fresca\nSal al gusto',notes:'1. Cuece la pasta siguiendo las indicaciones del paquete.\n2. Sofríe el ajo picado en aceite y añade los tomates en cubos.\n3. Cocina la salsa unos 15 minutos y ajusta la sal.\n4. Incorpora la pasta y termina con albahaca fresca.'}
];
const $ = selector => document.querySelector(selector);
let recipes = [], category = 'Todas', selectedId = null, storageReady = true;
function message(text) { $('#message').textContent = text; }
function validRecipe(recipe) {
  return recipe && ['id','title','category','time','ingredients','notes'].every(key => typeof recipe[key] === 'string' && recipe[key].trim()) && CATEGORIES.includes(recipe.category);
}
function loadRecipes() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === null) { localStorage.setItem(KEY, JSON.stringify(INITIAL)); return INITIAL.slice(); }
    const data = JSON.parse(saved);
    if (!Array.isArray(data) || !data.every(validRecipe) || new Set(data.map(r => r.id)).size !== data.length) throw new Error('Datos inválidos');
    return data;
  } catch {
    storageReady = false;
    message('No se pudieron leer o iniciar tus recetas. No se sobrescribieron los datos existentes. Revisa los permisos de almacenamiento del navegador antes de volver a cargar.');
    return [];
  }
}
function persist(next) {
  if (!storageReady) { message('El almacenamiento no está disponible. Conserva tu texto y revisa los permisos del navegador.'); return false; }
  try { localStorage.setItem(KEY, JSON.stringify(next)); recipes = next; return true; }
  catch { message('No se pudo guardar. El almacenamiento puede estar lleno o bloqueado. Tu formulario sigue intacto.'); return false; }
}
function showView(view) {
  if (!['recetas','nueva','guia'].includes(view)) view = 'recetas';
  document.querySelectorAll('main > section').forEach(section => { section.hidden = section.id !== view; });
  document.querySelectorAll('.bottom button').forEach(button => {
    if (button.dataset.view === view) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  });
  const heading = $(`#${view} h1`); heading.tabIndex = -1; heading.focus({preventScroll:true});
  window.scrollTo(0, 0);
}
function normalize(text) { return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es'); }
function render() {
  const search = normalize($('#search').value.trim());
  const filtered = recipes.filter(recipe => (category === 'Todas' || recipe.category === category) && normalize(`${recipe.title} ${recipe.ingredients}`).includes(search));
  $('#count').textContent = `(${recipes.length})`;
  $('#empty').hidden = filtered.length > 0;
  $('#recipe-list').replaceChildren(...filtered.map(recipe => {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'recipe-card'; button.dataset.category = recipe.category;
    const art = document.createElement('div'); art.className = 'card-art'; art.setAttribute('aria-hidden','true'); art.textContent = {Desayuno:'☀',Comida:'♧',Postre:'♡'}[recipe.category];
    const body = document.createElement('div'); body.className = 'card-body';
    const label = document.createElement('span'); label.className = 'category'; label.textContent = recipe.category;
    const title = document.createElement('h3'); title.textContent = recipe.title;
    const time = document.createElement('p'); time.textContent = `◷ ${recipe.time} · Ver receta`;
    body.append(label,title,time); button.append(art,body); button.addEventListener('click', () => openRecipe(recipe)); return button;
  }));
}
function openRecipe(recipe) {
  selectedId = recipe.id;
  $('#detail-title').textContent = recipe.title; $('#detail').setAttribute('aria-labelledby','detail-title');
  $('#detail-meta').textContent = `${recipe.category} · ${recipe.time}`;
  $('#detail-ingredients').textContent = recipe.ingredients; $('#detail-notes').textContent = recipe.notes;
  $('#detail').showModal();
}
function convert(value, type) {
  if (!Number.isFinite(value) || (type !== 'fahrenheit' && value < 0)) return null;
  const result = type === 'cups' ? value * 240 : type === 'ounces' ? value * 28.3495 : type === 'fahrenheit' ? (value - 32) * 5 / 9 : NaN;
  return Number.isFinite(result) ? result : null;
}
function updateConversion() {
  const input = $('#amount'), type = $('#conversion').value;
  input.min = type === 'fahrenheit' ? '' : '0';
  const result = input.value.trim() === '' ? null : convert(Number(input.value), type);
  $('#result').textContent = result === null ? 'Introduce una cantidad válida.' : `${new Intl.NumberFormat('es-MX',{maximumFractionDigits:2}).format(result)} ${{cups:'ml',ounces:'g',fahrenheit:'°C'}[type]}`;
}
recipes = loadRecipes(); render(); updateConversion();
document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => { location.hash = button.dataset.view; }));
window.addEventListener('hashchange', () => showView(location.hash.slice(1)));
showView(location.hash.slice(1));
$('#search').addEventListener('input', render);
$('#filters').addEventListener('click', event => {
  const button = event.target.closest('[data-category]'); if (!button) return;
  category = button.dataset.category;
  document.querySelectorAll('[data-category][aria-pressed]').forEach(item => item.setAttribute('aria-pressed', String(item === button))); render();
});
$('#recipe-form').addEventListener('submit', event => {
  event.preventDefault(); const form = event.currentTarget;
  const recipe = Object.fromEntries([...new FormData(form)].map(([key,value]) => [key,value.trim()]));
  recipe.id = crypto.randomUUID();
  if (!validRecipe(recipe)) { message('Completa todos los campos; no se aceptan campos con solo espacios.'); return; }
  if (!persist([recipe,...recipes])) return;
  form.reset(); $('#search').value = ''; category = 'Todas';
  document.querySelectorAll('#filters button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === 'Todas')));
  render(); location.hash = 'recetas'; message('Receta guardada en este dispositivo.');
});
$('#close-detail').addEventListener('click', () => $('#detail').close());
$('#delete-recipe').addEventListener('click', () => {
  if (!confirm('¿Eliminar esta receta? Esta acción no se puede deshacer.')) return;
  if (!persist(recipes.filter(recipe => recipe.id !== selectedId))) return;
  $('#detail').close(); render(); message('Receta eliminada.');
});
$('#amount').addEventListener('input', updateConversion); $('#conversion').addEventListener('change', updateConversion);
let installPrompt;
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; $('#install').hidden = false; $('#install-help').hidden = true; });
$('#install').addEventListener('click', async () => {
  if (!installPrompt) return;
  try { await installPrompt.prompt(); await installPrompt.userChoice; }
  catch { message('No se pudo abrir la instalación. Usa el menú del navegador.'); }
  finally { installPrompt = null; $('#install').hidden = true; $('#install-help').hidden = false; }
});
window.addEventListener('appinstalled', () => { installPrompt = null; $('#install').hidden = true; $('#install-help').textContent = 'Recetario instalado.'; $('#install-help').hidden = false; });
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./service-worker.js').then(() => navigator.serviceWorker.ready).then(() => {
    $('#offline-status').textContent = 'Lista para usar sin conexión en este navegador.';
  }).catch(() => { $('#offline-status').textContent = 'No se pudo preparar el modo offline. Vuelve a cargar con conexión.'; });
} else { $('#offline-status').textContent = 'El modo offline requiere HTTPS o localhost y un navegador con service workers.'; }
