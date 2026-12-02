const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const art = document.querySelector('.art');
const sheets = [...document.querySelectorAll('.sheet')];
const choices = [...document.querySelectorAll('nav a')];
const pause = document.querySelector('#pause');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const tau = Math.PI * 2;
let paused = reduced.matches;
let mode, width, height, time = 0, last = 0, frame;
let aimX = 0, aimY = 0, driftX = 0, driftY = 0;

function pliegue() {
  const mobile = innerWidth <= 760;
  const x = width * (mobile ? .51 : .775);
  const y = height * .48;
  const radius = Math.min(height * (mobile ? .49 : .42), width * (mobile ? .32 : .22));
  const t = time * .42;
  // Project a continuous pleated band. Draw its far edge first for self-occlusion.
  const strips = [];
  function point(a, edge) {
    const twist = a * 1.5 + t;
    const radial = 1 + .13 * Math.sin(a*3 - t) + edge * .35 * Math.cos(twist);
    const u = Math.cos(a) * radial;
    const v = Math.sin(a) * radial;
    const z = .40 * Math.sin(2*a + t) + edge * .38 * Math.sin(twist);
    const pitch = .72 + .21 * Math.sin(t*.65) + driftY*.15;
    const roll = -.52 + Math.sin(t*.48)*.35 + driftX*.14;
    const projected = v*Math.cos(pitch) - z*Math.sin(pitch);
    return [x+radius*1.28*(u*Math.cos(roll)-projected*Math.sin(roll)),
      y+radius*1.28*(u*Math.sin(roll)+projected*Math.cos(roll)),
      v*Math.sin(pitch)+z*Math.cos(pitch)];
  }
  for(let i=0;i<256;i++){
    const a=i*tau/256, b=(i+1)*tau/256;
    strips.push({a, points:[point(a,-1),point(b,-1),point(b,1),point(a,1)]});
  }
  strips.sort((a,b)=>a.points[0][2]-b.points[0][2]);
  for(const strip of strips){
    const p=strip.points, angle=strip.a;
    const light=.5+.5*Math.cos(angle*2.4+t+.65*Math.sin(angle*3));
    const shine=Math.pow(light,5);
    ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);
    for(let i=1;i<4;i++)ctx.lineTo(p[i][0],p[i][1]);
    ctx.closePath();
    ctx.fillStyle='hsl('+(37+light*6)+' '+(54-shine*26)+'% '+(17+light*35+shine*34)+'%)';
    ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.75;ctx.stroke();
    ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);ctx.lineTo(p[1][0],p[1][1]);ctx.strokeStyle='#f7d896';ctx.lineWidth=1.1;ctx.stroke();
  }
}
function archivo() {
  const span = Math.min(width*(innerWidth<=760?.20:.095),155);
  sheets.forEach((sheet,i)=>{
    const a=i*tau/3 + time*.54;
    const depth=Math.cos(a);
    const x=Math.sin(a)*span + driftX*9;
    const y=(1-depth)*-height*.052 + driftY*8;
    sheet.style.zIndex=String(Math.round((depth+1)*100));
    sheet.style.transform='translate(-50%,-45%) translate('+x+'px,'+y+'px) rotate('+Math.sin(a)*17+'deg) rotateY('+Math.sin(a)*-36+'deg) scale('+(.87+depth*.17)+')';
  });
}
function umbral(){
  const mobile=innerWidth<=760;
  const cx=width*(mobile?.50:.68)+width*(.07*Math.sin(time*.24)+driftX*.025);
  const cy=height*(mobile?.48:.30)+height*.06*Math.sin(time*.31);
  const scale=Math.min(width,height*1.9);
  for(let i=28;i>=0;i--){
    const depth=(i+1-(time*.95%1))*.21+.25;
    const size=scale*.51/depth;
    const turn=.42*Math.sin(depth*.8-time*.19)+driftY*.1;
    ctx.save();
    ctx.translate(cx+Math.sin(depth*1.7-time*.26)*size*.2,cy);
    ctx.rotate(turn);
    const grad=ctx.createLinearGradient(-size,-size*.65,size,size*.65);
    grad.addColorStop(0,'#484948');grad.addColorStop(.27,'#ede6d5');grad.addColorStop(.49,'#706b5c');grad.addColorStop(.75,'#d9a74f');grad.addColorStop(1,'#34312c');
    ctx.globalAlpha=Math.max(.13,1-depth*.13);
    ctx.strokeStyle=grad;ctx.lineWidth=Math.max(1,size*.058);
    ctx.beginPath();ctx.roundRect(-size,-size*.68,size*2,size*1.36,size*.16);ctx.stroke();
    ctx.restore();
  }
}
function paint(){
  ctx.clearRect(0,0,width,height);
  if(mode==='pliegue')pliegue();
  if(mode==='archivo')archivo();
  if(mode==='umbral')umbral();
}
function loop(now){
  time+=Math.min((now-last)/1000,.045);last=now;
  driftX+=(aimX-driftX)*.045;driftY+=(aimY-driftY)*.045;
  paint();frame=requestAnimationFrame(loop);
}
function playback(){
  cancelAnimationFrame(frame);
  pause.textContent=paused?'Reproducir':'Pausar';
  pause.setAttribute('aria-pressed',String(paused));
  paint();
  if(!paused && !document.hidden){last=performance.now();frame=requestAnimationFrame(loop)}
}
function resize(){
  const rect=art.getBoundingClientRect();
  width=rect.width;height=rect.height;
  const resolution=Math.min(devicePixelRatio||1,1.6);
  canvas.width=Math.round(width*resolution);canvas.height=Math.round(height*resolution);
  ctx.setTransform(resolution,0,0,resolution,0,0);paint();
}
function select(){
  mode=choices.some(link=>link.hash===location.hash)?location.hash.slice(1):'pliegue';
  document.body.dataset.mode=mode;time=0;
  for(const link of choices)link.setAttribute('aria-current',String(link.hash==='#'+mode));
  resize();playback();
}
document.addEventListener('pointermove',event=>{aimX=2*event.clientX/innerWidth-1;aimY=2*event.clientY/innerHeight-1});
pause.addEventListener('click',()=>{paused=!paused;playback()});
reduced.addEventListener('change',()=>{paused=reduced.matches;playback()});
document.addEventListener('visibilitychange',playback);
window.addEventListener('hashchange',select);
new ResizeObserver(resize).observe(art);
select();
