const el=id=>document.getElementById(id);
const movie=el('movie'), room=el('room'), walls=room.querySelector('.walls');
const still=matchMedia('(prefers-reduced-motion: reduce)');
const cases=[
 {name:'Hotel Bristol',slug:'hotel-bristol',service:'CRM de ventas',logo:'bristol.png',wall:'#e8dfc9',type:'#293c43',pattern:'repeating-radial-gradient(ellipse at 50% 100%,transparent 0 15px,#3b5c60 16px 18px,transparent 19px 26px)',before:'Datos de contactos y congresos',after:'Correo listo para revisión'},
 {name:'IMEPHO',slug:'imepho',service:'Digitalización de documentos',logo:'imepho.webp',wall:'#b9cabe',type:'#173c32',pattern:'repeating-linear-gradient(0deg,transparent 0 12px,#355e4e 13px 15px,transparent 16px 24px)',before:'Documentos recibidos',after:'Datos extraídos para revisar'},
 {name:'Metzeler Joyas',slug:'metzeler-joyas',service:'Gestión de pedidos',logo:'metzeler-joyas.png',wall:'#ccc1ad',type:'#423629',pattern:'repeating-conic-gradient(from 25deg at 25% 50%,#837650 0 18deg,transparent 18deg 42deg)',before:'Mercado Libre y Tiendanube',after:'Pedidos de ambos canales reunidos'}
];
const shots=['Un pedido entra por WhatsApp.','El asistente reúne los datos.','El equipo recibe el pedido para revisarlo.'];
let mode='pelicula',yaw=0,active=-1,flight=0,drag=null;
let paused=still.matches,inView=true,shot=-1;

function setCaseLink(name,slug){
 const link=el('case-link');link.textContent='Ver caso '+name+' ↗';link.href='/casos/'+slug;
}
function updateShot(){
 const index=Math.min(2,Math.floor(movie.currentTime/(88/24)));
 if(index===shot)return;
 shot=index;el('shot').textContent=shots[index];
 document.querySelectorAll('.film-track i').forEach((bar,i)=>bar.classList.toggle('on',i===index));
}
function playback(){
 if(mode==='pelicula' && !paused && !document.hidden && inView && !movie.error){
   movie.play().catch(()=>{updateButton()});
 }else movie.pause();
}
function updateButton(){
 el('play').textContent=movie.error?'Reintentar video':movie.paused?'Reproducir película':'Pausar película';
 el('play').setAttribute('aria-pressed',String(movie.paused));
}
el('play').onclick=()=>{
 if(movie.error)movie.load();
 paused=!movie.paused;playback();
};
movie.addEventListener('play',updateButton);movie.addEventListener('pause',updateButton);
movie.addEventListener('error',updateButton);movie.addEventListener('timeupdate',updateShot);
if(matchMedia('(max-width:720px)').matches)movie.poster='dugas-vertical.webp';
still.addEventListener('change',()=>{paused=still.matches;playback()});
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;playback()}).observe(document.querySelector('.hero'));
document.addEventListener('visibilitychange',playback);

function populate(){
 for(let i=0;i<9;i++){
   const offset=(i+1)%3,index=Math.floor((i+1)/3)%3,project=cases[index];
   const panel=document.createElement('div');
   panel.className='wall '+(offset===1?'project exhibit-'+index:'side');
   panel.style.setProperty('--angle',(-40*i)+'deg');
   panel.style.setProperty('--wall',project.wall);panel.style.setProperty('--type',project.type);
   panel.style.setProperty('--pattern',project.pattern);
   if(offset===1){
     const image=document.createElement('img');image.src='/cases/'+project.logo;image.alt=project.name;image.draggable=false;
     const title=document.createElement('strong');title.textContent=project.service;
     panel.append(image,title);
   }else{
     const label=document.createElement('small');label.textContent=offset===0?'Entrada':'Resultado';
     const text=document.createElement('b');text.textContent=offset===0?project.before:project.after;
     panel.append(label,text);
   }
   walls.append(panel);
 }
}
function draw(){
 walls.style.setProperty('--look',yaw+'deg');
 const next=((Math.round(yaw/120)%3)+3)%3;
 if(next!==active){
   active=next;const item=cases[next];
   setCaseLink(item.name,item.slug);el('announce').textContent=item.name+'. '+item.service;
 }
}
function resize(){
 const width=room.clientWidth;
 if(!width)return;
 const lens=width*(width<=720?1.08:.84),radius=lens*1.04;
 room.style.setProperty('--lens',lens+'px');room.style.setProperty('--radius',radius+'px');
 room.style.setProperty('--face',(2*radius*Math.tan(Math.PI/9)+1.3)+'px');
}
function travel(target){
 cancelAnimationFrame(flight);
 if(still.matches){yaw=target;draw();return}
 const start=yaw,begin=performance.now();
 function move(now){
   const t=Math.min(1,(now-begin)/580);
   yaw=start+(target-start)*(1-Math.pow(1-t,3));draw();
   if(t<1)flight=requestAnimationFrame(move);
 }
 flight=requestAnimationFrame(move);
}
function turn(direction){travel((Math.round(yaw/120)+direction)*120)}
room.addEventListener('pointerdown',event=>{
 if(!event.isPrimary || event.button!==0)return;
 cancelAnimationFrame(flight);
 drag={id:event.pointerId,x:event.clientX,yaw,delta:0};
 room.setPointerCapture(event.pointerId);
});
room.addEventListener('pointermove',event=>{
 if(!drag||event.pointerId!==drag.id)return;
 drag.delta=event.clientX-drag.x;
 yaw=drag.yaw-drag.delta/Math.max(240,room.clientWidth*.74)*120;
 draw();
});
function release(event){
 if(!drag||event.pointerId!==drag.id)return;
 let target=Math.round(yaw/40)*40;
 if(event.type==='pointerup' && Math.abs(drag.delta)>38 && target===Math.round(drag.yaw/40)*40)
   target-=Math.sign(drag.delta)*40;
 drag=null;travel(target);
}
room.addEventListener('pointerup',release);room.addEventListener('pointercancel',release);
room.addEventListener('keydown',event=>{
 if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();turn(event.key==='ArrowRight'?1:-1)}
});
el('next').onclick=()=>turn(1);el('prev').onclick=()=>turn(-1);
new ResizeObserver(resize).observe(room);populate();

function select(next){
 cancelAnimationFrame(flight);drag=null;mode=next;
 document.body.dataset.mode=mode;
 el('gallery').hidden=mode!=='sala';el('film').hidden=el('play').hidden=mode==='sala';
 document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',String(a.hash==='#'+mode)));
 if(mode==='sala'){resize();active=-1;draw()}else{setCaseLink('DUGAS','dugas');updateShot()}
 playback();updateButton();
}
function fromHash(){
 if(location.hash==='#sala'||location.hash==='#pelicula'){select(location.hash.slice(1));window.scrollTo(0,0)}
}
window.addEventListener('hashchange',fromHash);
select(location.hash==='#sala'?'sala':'pelicula');

const stages=[
 ['Auditoría','Auditoría operativa','Relevamos cómo entra la información, quién decide y dónde se acumula trabajo.'],
 ['Factibilidad','Análisis de factibilidad','Evaluamos qué se puede automatizar con los datos disponibles y qué decisiones conserva el equipo.'],
 ['Prototipo','Diseño y prototipo','Probamos el recorrido con un ejemplo de la operación y acordamos el alcance.'],
 ['Implementación','Implementación y evolución','Ponemos el sistema en marcha, capacitamos al equipo y revisamos cómo funciona en el uso diario.']
];
const path=el('path'),pin=el('pin');let distance=0,routeFrame=0;
function stage(i){
 el('step-name').textContent=stages[i][1];el('detail').textContent=stages[i][2];
 [...el('stages').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 const end=path.getTotalLength()*[0,.31,.65,1][i],start=distance,begin=performance.now();
 cancelAnimationFrame(routeFrame);
 function move(now){
   const t=still.matches?1:Math.min(1,(now-begin)/650);
   distance=start+(end-start)*t*t*(3-2*t);
   const p=path.getPointAtLength(distance);pin.setAttribute('cx',p.x);pin.setAttribute('cy',p.y);
   if(t<1)routeFrame=requestAnimationFrame(move);
 }
 move(begin);
}
stages.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>stage(i);el('stages').append(b)});stage(0);
