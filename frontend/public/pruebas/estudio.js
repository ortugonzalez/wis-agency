const get = id => document.getElementById(id);
const choice = get('select');
const scene = get('scene');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
let onlySaved = false;
let selected;
let saved = new Set();
try {
  const ids = JSON.parse(localStorage.getItem('wis-estudio-favoritas') || '[]');
  saved = new Set(aperturas.map(item=>item.id).filter(id=>ids.includes(id)));
} catch {}
const pool = () => aperturas.filter(item=>!onlySaved || saved.has(item.id));
function playback(){
  document.body.dataset.paused = String(paused || document.hidden);
  get('pause').textContent = paused ? 'Reproducir' : 'Pausar';
}
function controls(){
  if(!saved.size) onlySaved=false;
  choice.replaceChildren(...pool().map(item=>{
    const index = String(aperturas.indexOf(item)+1).padStart(2,'0');
    return new Option(index+' · '+item.title,item.id,false,item===selected);
  }));
  const favorite = saved.has(selected.id);
  get('star').setAttribute('aria-pressed',String(favorite));
  get('star').textContent = favorite ? '★ Guardada' : '☆ Guardar';
  get('filter').textContent = 'Favoritas ('+saved.size+')';
  get('filter').disabled = !saved.size;
  get('filter').setAttribute('aria-pressed',String(onlySaved));
  get('prev').disabled=get('next').disabled=pool().length<2;
}
function render(){
  selected = aperturas.find(item=>'#'+item.id===location.hash) || aperturas[0];
  if(!saved.has(selected.id)) onlySaved=false;
  document.body.dataset.layout=selected.layout;
  document.body.style.setProperty('--surface',selected.surface);
  scene.className=selected.id;
  scene.innerHTML=selected.art;
  get('caption').textContent=selected.caption;
  get('status').textContent=selected.title+'. '+selected.caption;
  controls();playback();
}
function move(n){
  const list=pool();
  location.hash=list[(list.indexOf(selected)+n+list.length)%list.length].id;
}
choice.onchange=()=>{location.hash=choice.value};
get('prev').onclick=()=>move(-1);
get('next').onclick=()=>move(1);
get('star').onclick=()=>{
  if(saved.has(selected.id))saved.delete(selected.id);else saved.add(selected.id);
  try{localStorage.setItem('wis-estudio-favoritas',JSON.stringify([...saved]))}catch{}
  if(onlySaved && saved.size && !saved.has(selected.id))location.hash=pool()[0].id;
  controls();
};
get('filter').onclick=()=>{
  onlySaved=!onlySaved;
  if(onlySaved && !saved.has(selected.id))location.hash=pool()[0].id;
  controls();
};
get('pause').onclick=()=>{paused=!paused;playback()};
reduced.addEventListener('change',()=>{paused=reduced.matches;playback()});
document.addEventListener('visibilitychange',playback);
addEventListener('hashchange',render);
new ResizeObserver(([entry])=>{
  const {width,height}=entry.contentRect;
  scene.style.setProperty('--scale',Math.min(width/620,height/450));
}).observe(get('stage'));
render();
