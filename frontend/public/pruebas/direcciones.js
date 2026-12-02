const byId=id=>document.getElementById(id);
const cover=byId('inicio'), art=document.querySelector('.visual'), choice=byId('edition');
const preferStill=matchMedia('(prefers-reduced-motion: reduce)');
let paused=preferStill.matches,visible=true,onlySaved=false,current,clock=0,frame=0,last=0;
let pen,width,height,aim=0,drift=0;
let favorites=new Set();
try{
 const values=JSON.parse(localStorage.getItem('wis-direcciones-favoritas')||'[]');
 if(Array.isArray(values))favorites=new Set(visualDirections.map(([id])=>id).filter(id=>values.includes(id)));
}catch{}
function options(){return visualDirections.filter(([id])=>!onlySaved||favorites.has(id))}
function updateControls(){
 if(!favorites.size)onlySaved=false;
 choice.replaceChildren(...options().map(item=>new Option(item[1],item[0],false,item===current)));
 const saved=favorites.has(current[0]);
 byId('save').textContent=saved?'★ Guardada':'☆ Guardar';
 byId('save').setAttribute('aria-pressed',String(saved));
 byId('shortlist').textContent='Favoritas ('+favorites.size+')';
 byId('shortlist').setAttribute('aria-pressed',String(onlySaved));
 byId('shortlist').disabled=!favorites.size;
 byId('prev').disabled=byId('next').disabled=options().length<2;
}
function paint(){
 if(!pen||!width||!height)return;
 const t=clock,w=width,h=height,small=innerWidth<=730;
 pen.clearRect(0,0,w,h);
 if(current[0]==='frecuencia'){
  for(let j=0;j<38;j++){
   pen.beginPath();
   for(let x=-4;x<w+6;x+=4){
    const u=x/w, envelope=.2+.8*Math.pow(Math.abs(Math.cos(u*Math.PI)),1.3);
    const wave=Math.sin(u*9-t*1.2+j*.06)+.32*Math.cos(u*14+t*.68+j*.085);
    const y=h*(small?.54:.5)+wave*envelope*h*.17+(j-19)*h*.005;
    if(x===-4)pen.moveTo(x,y);else pen.lineTo(x,y);
   }
   pen.strokeStyle='hsla('+(14+j*.8)+',80%,'+(53+j*.65)+'%,.65)';pen.lineWidth=1.3;pen.stroke();
  }
 }else if(current[0]==='relieve'){
  const cx=w*(small?.5:.82)+drift*w*.025,cy=h*.49;
  for(let j=1;j<=64;j++){
   const r=j*Math.min(w,h)*.012;pen.beginPath();
   for(let k=0;k<=144;k++){
    const a=k/144*Math.PI*2;
    const bend=1+.16*Math.cos(3*a+t*.32+j*.025)+.12*Math.sin(5*a-t*.22);
    const x=cx+r*bend*Math.cos(a)*1.3, y=cy+r*bend*Math.sin(a)*.8;
    if(!k)pen.moveTo(x,y);else pen.lineTo(x,y);
   }
   pen.closePath();pen.strokeStyle=j%6===0?'#607254':'#849578b3';pen.lineWidth=j%6===0?1.8:.8;pen.stroke();
  }
 }else if(current[0]==='danza'){
  const n=280;
  for(let i=0;i<n;i++){
   const u=i/n, a=u*Math.PI*2, breathe=.5+.5*Math.sin(t*.35);
   const x=w*.5+w*(.41+.055*Math.sin(a*3+t*.55))*Math.cos(a+t*.12);
   const y=h*.5+h*(.35+.07*Math.cos(a*4-t*.5))*Math.sin(a+t*.12)+Math.sin(i*.89+t)*h*.037*breathe;
   pen.beginPath();pen.arc(x+drift*8,y,1.2+2.7*(1+Math.sin(a+t))*.5,0,Math.PI*2);
   pen.fillStyle=i%4?'#c3c7ac':'#ebb85d';pen.fill();
  }
 }else{
  const cx=w*(small?.5:.79),cy=h*.48,r=Math.min(h*.39,w*.29);
  for(let i=0;i<78;i++){
   const layer=i/78, limit=4.9+.43*Math.sin(t*.6);
   pen.beginPath();
   for(let j=0;j<=90;j++){
    const a=-1.95+limit*j/90,pressure=.33+.67*Math.sin(Math.PI*j/90);
    const size=r*(.82+layer*.33*pressure+.024*Math.sin(9*a+i*.04+t*.27));
    const x=cx+size*Math.cos(a)*1.12,y=cy+size*Math.sin(a)*.89+layer*r*.1;
    if(j===0)pen.moveTo(x,y);else pen.lineTo(x,y);
   }
   pen.lineWidth=1.5;pen.strokeStyle=i%7===0?'#6d6f62':'#20261dda';pen.stroke();
  }
 }
}
function scaleCanvas(){
 const canvas=art.querySelector('canvas');
 if(!canvas){pen=null;return}
 const rect=art.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,1.5);
 width=rect.width;height=rect.height;
 canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
 pen=canvas.getContext('2d');
 if(pen){pen.setTransform(ratio,0,0,ratio,0,0);paint()}
}
function tick(now){
 clock+=Math.min((now-last)/1000,.06);last=now;drift+=(aim-drift)*.07;
 paint();frame=requestAnimationFrame(tick);
}
function playback(){
 const stopped=paused||document.hidden||!visible;
 document.body.dataset.stop=String(stopped);
 byId('play').textContent=paused?'Reproducir animación':'Pausar animación';
 byId('play').setAttribute('aria-pressed',String(paused));
 cancelAnimationFrame(frame);
 if(!stopped&&pen){last=performance.now();frame=requestAnimationFrame(tick)}
 const video=art.querySelector('video');
 if(video){if(stopped)video.pause();else video.play().catch(()=>{})}
}
function select(){
 const item=visualDirections.find(row=>'#'+row[0]===location.hash);
 if(!item&&current)return;
 current=item||visualDirections[0];clock=.85;
 if(!favorites.has(current[0]))onlySaved=false;
 const id=current[0];
 const classes=[id];
 if(['frecuencia','danza','escenario','aurora'].includes(id))classes.push('center');
 if(['cine','eclipse'].includes(id))classes.push('low');
 if(['bauhaus','arquitectura'].includes(id))classes.push('reverse');
 if(['manifiesto','bauhaus','dialogo','cromia','danza'].includes(id))classes.push('sans');
 cover.className='cover '+classes.join(' ');art.innerHTML=current[2];
 scaleCanvas();updateControls();playback();
}
function go(id){
 history.pushState(null,'','#'+id);select();window.scrollTo(0,0);
}
function step(n){
 const list=options();go(list[(list.indexOf(current)+n+list.length)%list.length][0]);
}
choice.onchange=()=>go(choice.value);
byId('prev').onclick=()=>step(-1);byId('next').onclick=()=>step(1);
byId('save').onclick=()=>{
 const id=current[0];if(favorites.has(id))favorites.delete(id);else favorites.add(id);
 try{localStorage.setItem('wis-direcciones-favoritas',JSON.stringify([...favorites]))}catch{}
 if(onlySaved&&favorites.size&&!favorites.has(id))go(options()[0][0]);else updateControls();
};
byId('shortlist').onclick=()=>{onlySaved=!onlySaved;if(onlySaved&&!favorites.has(current[0]))go(options()[0][0]);else updateControls()};
byId('play').onclick=()=>{paused=!paused;playback()};
preferStill.addEventListener('change',()=>{paused=preferStill.matches;playback()});
document.addEventListener('visibilitychange',playback);
cover.addEventListener('pointermove',e=>{aim=2*e.clientX/innerWidth-1});
new ResizeObserver(scaleCanvas).observe(art);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playback()}).observe(cover);
addEventListener('hashchange',select);
select();

const way=byId('way'),marker=byId('point'),stops=document.querySelector('.stops');
let distance=0,routeFrame=0;
function place(at){
 distance=at;const pos=way.getPointAtLength(at);
 marker.setAttribute('cx',pos.x);marker.setAttribute('cy',pos.y);
}
function showStage(index){
 const [name,title,detail]=stages[index];
 document.querySelector('.method-note h3').textContent=title;
 document.querySelector('.method-note p').textContent=detail;
 for(const button of stops.children)button.setAttribute('aria-pressed',String(button.textContent===name));
 cancelAnimationFrame(routeFrame);
 const start=distance,end=way.getTotalLength()*[0,.31,.65,1][index],began=performance.now();
 function travel(now){
   const u=Math.min(1,(now-began)/750);place(start+(end-start)*u*u*(3-2*u));
   if(u<1)routeFrame=requestAnimationFrame(travel);
 }
 if(preferStill.matches||paused)place(end);else routeFrame=requestAnimationFrame(travel);
}
stages.forEach(([name],index)=>{const button=document.createElement('button');button.type='button';button.textContent=name;button.onclick=()=>showStage(index);stops.append(button)});
showStage(0);

const overview=byId('overview');
const browse=document.createElement('button');
browse.textContent='Ver los 15';
browse.onclick=()=>overview.showModal();
document.querySelector('.review').prepend(browse);
byId('close-grid').onclick=()=>overview.close();
visualDirections.forEach(([id,name],i)=>{
 const button=document.createElement('button');
 const image=document.createElement('span');
 image.style.backgroundPosition=(i%3)*50+'% '+Math.floor(i/3)*25+'%';
 button.append(image,document.createTextNode(name));
 button.onclick=()=>{overview.close();go(id)};
 overview.querySelector('.thumbs').append(button);
});
