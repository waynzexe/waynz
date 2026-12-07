const c=document.getElementById("fx"),x=c.getContext("2d");
let W,H,stars=[],trail=[],mouse={x:-999,y:-999};
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

function resize(){
  const d=devicePixelRatio||1;W=innerWidth;H=innerHeight;
  c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
  const n=Math.round(W*H/9000);
  stars=Array.from({length:n},()=>({
    x:Math.random()*W,y:Math.random()*H,
    r:Math.random()*1.6+.4,
    s:Math.random()*.03+.008,      // yanıp sönme hızı
    p:Math.random()*Math.PI*2,
    big:Math.random()<.12           // bazılarında artı (✦) parıltı
  }));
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

  // yıldızlar
  for(const s of stars){
    const a=reduce?.6:Math.max(0,Math.sin(t*s.s*.1+s.p))**2;
    if(a<.02)continue;
    x.shadowColor="#fff";x.shadowBlur=8+s.r*4;
    x.fillStyle=`rgba(255,255,255,${a})`;
    x.beginPath();x.arc(s.x,s.y,s.r,0,7);x.fill();
    if(s.big){
      x.shadowBlur=0;x.strokeStyle=`rgba(255,255,255,${a*.8})`;x.lineWidth=1;
      const l=s.r*5*a+2;
      x.beginPath();x.moveTo(s.x-l,s.y);x.lineTo(s.x+l,s.y);x.moveTo(s.x,s.y-l);x.lineTo(s.x,s.y+l);x.stroke();
    }
  }
  x.shadowBlur=0;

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
