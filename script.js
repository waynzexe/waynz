const c=document.getElementById("fx"),x=c.getContext("2d");
let W,H,stars=[],trail=[],mouse={x:-999,y:-999};
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

function resize(){
  const d=devicePixelRatio||1;W=innerWidth;H=innerHeight;
  c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
}
addEventListener("resize",resize);resize();

addEventListener("pointermove",e=>{
  mouse.x=e.clientX;mouse.y=e.clientY;
  trail.push({x:e.clientX,y:e.clientY,life:1});
});

function glow(px,py,r,a){
  const g=x.createRadialGradient(px,py,0,px,py,r);
  g.addColorStop(0,`rgba(255,255,255,${a})`);
  g.addColorStop(.4,`rgba(255,255,255,${a*.35})`);
  g.addColorStop(1,"rgba(255,255,255,0)");
  x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill();
}

function frame(t){
  x.clearRect(0,0,W,H);
  x.globalCompositeOperation="lighter";

  // fare ışığı: büyük hale + arkasından sönen iz
  if(!reduce){
    for(const p of trail){p.life-=.025;}
    trail=trail.filter(p=>p.life>0);
    for(const p of trail)glow(p.x,p.y,6+40*p.life,.22*p.life);
    if(mouse.x>-900){glow(mouse.x,mouse.y,90,.28);glow(mouse.x,mouse.y,10,.9);}
  }
  x.globalCompositeOperation="source-over";
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ses */
const music=document.getElementById("music"),enter=document.getElementById("enter"),mute=document.getElementById("mute");
music.volume=0.5; // 0 ile 1 arası
enter.onclick=()=>{
  enter.classList.add("hide");mute.hidden=false;
  music.play().catch(()=>{});
  document.getElementById("bg").play().catch(()=>{});
};
mute.onclick=()=>{music.muted=!music.muted;mute.textContent=music.muted?"🔇":"🔊"};
