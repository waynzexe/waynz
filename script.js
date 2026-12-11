const $ = id => document.getElementById(id);
document.title = CONFIG.name; $("name").textContent = CONFIG.name;

/* ---- Sosyal ikonlar ---- */
const ICONS = {
  telegram:'<svg viewBox="0 0 24 24"><path fill="#2AABEE" d="M22 3 2 11l6 2 2 7 3-4 5 4 4-17zM9 13l9-6-7 8z"/></svg>',
  youtube:'<svg viewBox="0 0 24 24"><rect x="1" y="4" width="22" height="16" rx="5" fill="#f00"/><path fill="#fff" d="m10 8.500 6 3.500-6 3.500z"/></svg>',
  tiktok:'<svg viewBox="0 0 24 24" style="filter:drop-shadow(0 0 6px #fff8)"><path fill="#fff" d="M16.600 2h-3.200v13.200a2.800 2.800 0 1 1-2.800-2.800c.3 0 .6 0 .8.100V9.200a6 6 0 1 0 5.200 5.900V8.400a7.500 7.500 0 0 0 4.400 1.400V6.600A4.400 4.400 0 0 1 16.600 2z"/></svg>',
  instagram:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="#e1306c" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="#e1306c" stroke-width="2"/><circle cx="17.500" cy="6.500" r="1.200" fill="#e1306c"/></svg>',
  discord:'<svg viewBox="0 0 24 24"><path fill="#5865f2" d="M20 5a17 17 0 0 0-4.200-1.300l-.5 1a15 15 0 0 0-4.600 0l-.5-1A17 17 0 0 0 4 5C1.500 9 .8 13 1.100 16.800A17 17 0 0 0 6.300 19.400l1.100-1.800a11 11 0 0 1-1.700-.8l.4-.3a12 12 0 0 0 11.800 0l.4.300c-.5.300-1.100.600-1.700.8l1.100 1.800a17 17 0 0 0 5.200-2.600C23.200 12.500 22.300 8.500 20 5zM8.500 14.600c-1 0-1.800-.9-1.800-2s.8-2 1.800-2 1.800.9 1.800 2-.8 2-1.800 2zm7 0c-1 0-1.800-.9-1.800-2s.8-2 1.800-2 1.800.9 1.800 2-.8 2-1.800 2z"/></svg>',
  github:'<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 2a10 10 0 0 0-3.200 19.500c.5.100.7-.2.7-.5v-1.800c-2.800.6-3.400-1.200-3.400-1.200-.5-1.200-1.100-1.500-1.100-1.500-.9-.6.100-.6.100-.6 1 .1 1.500 1 1.500 1 .9 1.500 2.400 1.100 3 .8.100-.7.400-1.100.7-1.400-2.200-.3-4.600-1.100-4.600-5 0-1.100.4-2 1-2.700-.1-.3-.4-1.300.1-2.700 0 0 .8-.3 2.800 1a9.600 9.600 0 0 1 5 0c1.900-1.300 2.800-1 2.800-1 .5 1.400.2 2.400.1 2.700.6.700 1 1.600 1 2.700 0 3.900-2.400 4.700-4.600 5 .4.300.7.900.7 1.900v2.800c0 .3.200.6.700.5A10 10 0 0 0 12 2z"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path fill="#fff" d="M17.800 3h3L14.200 10.600 22 21h-6.100l-4.800-6.300L5.600 21h-3l7-8.100L2 3h6.200l4.300 5.700zm-1 16.200h1.700L7.300 4.700H5.500z"/></svg>'
};
CONFIG.socials.forEach(s=>{
  const a=document.createElement("a");
  a.href=s.url;a.target="_blank";a.rel="noopener noreferrer";a.ariaLabel=s.icon;
  a.innerHTML=ICONS[s.icon]||"";$("socials").appendChild(a);
});

$("u-name").textContent=CONFIG.cardName;

/* ---- Görüntülenme sayacı ---- */
(async()=>{
  try{
    const seen=sessionStorage.getItem("v");
    const url="https://api.counterapi.dev/v1/"+CONFIG.viewCounterKey+"/views"+(seen?"":"/up");
    const r=await (await fetch(url)).json();
    sessionStorage.setItem("v","1");$("view-count").textContent=r.count;
  }catch{$("view-count").textContent="–"}
})();

/* ---- Müzik çalar ---- */
const audio=$("audio");let i=0;
const fmt=t=>isFinite(t)?Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0"):"0:00";
function load(n){
  i=(n+CONFIG.tracks.length)%CONFIG.tracks.length;
  audio.src=CONFIG.tracks[i].src;$("p-cover").src=CONFIG.tracks[i].cover;
}
audio.volume=CONFIG.volume;load(0);
audio.onloadedmetadata=()=>$("p-dur").textContent=fmt(audio.duration);
audio.ontimeupdate=()=>{$("p-cur").textContent=fmt(audio.currentTime);$("p-bar").value=audio.currentTime/audio.duration*100||0};
audio.onended=()=>{load(i+1);audio.play()};
audio.onplay=()=>$("p-play").textContent="⏸";
audio.onpause=()=>$("p-play").textContent="▶";
$("p-bar").oninput=e=>audio.currentTime=e.target.value/100*audio.duration;
$("p-play").onclick=()=>audio.paused?audio.play():audio.pause();
$("p-prev").onclick=()=>{load(i-1);audio.play()};
$("p-next").onclick=()=>{load(i+1);audio.play()};
$("mute").onclick=()=>{audio.muted=!audio.muted;$("mute").style.opacity=audio.muted?.4:.85};
$("enter").onclick=()=>{document.getElementById("bg").play().catch(()=>{});$("enter").classList.add("hide");audio.play().catch(()=>{})};
