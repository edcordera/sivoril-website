// Project a twisting ribbon into the hero, using the banner palette along its folds.
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const hero = document.querySelector(".hero");
const button = document.querySelector(".art button");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let paused = reduced.matches, visible = true, frame = 0, time = 0, previous = 0;
let pointer = 0, eased = 0, width = 1, height = 1;

function draw(stamp) {
  frame = 0;
  if (!paused && previous) time += Math.min(stamp - previous, 50) / 1000;
  previous = stamp;
  eased += (pointer - eased) * .045;
  ctx.clearRect(0, 0, width, height);
  const mobile = width < 760;
  const drift = paused ? 0 : Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / height));
  const ink = ctx.createLinearGradient(width*.18,0,width,0);
  ink.addColorStop(0,"#7674ff"); ink.addColorStop(.36,"#788dff"); ink.addColorStop(.62,"#31c7ff"); ink.addColorStop(.83,"#67a7ff"); ink.addColorStop(1,"#c756db");
  ctx.lineWidth = mobile ? .85 : 1.1;
  for (let i=0; i<112; i++) {
    const v=i/111*2-1;
    ctx.beginPath();
    for (let j=0;j<=130;j++) {
      const t=j/130;
      const twist=t*6.9 + .51*Math.sin(time*.22) + eased*.23;
      const center=(mobile?.38:.51)+.16*Math.sin(6*t-.7+time*.06);
      const x=width*((mobile?-.12:.18)+t*(mobile?1.38:1.06)+v*.095*Math.sin(twist));
      const y=height*(center+v*(mobile?.15:.32)*Math.cos(twist)+.055*Math.sin(11*t+v*2+time*.16)+drift*.055);
      if(j===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.strokeStyle=i%11===0?"#f27cfa":ink;
    ctx.globalAlpha=.55+.35*Math.cos(v*2);
    ctx.stroke();
  }
  ctx.globalAlpha=1;
  if (!mobile) {
    const fade=ctx.createLinearGradient(width*.14,0,width*.48,0);
    fade.addColorStop(0,"#4023b8"); fade.addColorStop(1,"rgba(64,35,184,0)");
    ctx.fillStyle=fade; ctx.fillRect(0,0,width*.48,height);
  }
  if (!paused && visible && !document.hidden) frame=requestAnimationFrame(draw);
}
function refresh() {
  cancelAnimationFrame(frame); previous=0;
  if (visible && !document.hidden) frame=requestAnimationFrame(draw);
}
new ResizeObserver(()=>{
  width=hero.clientWidth; height=hero.clientHeight;
  const ratio=Math.min(devicePixelRatio,2);
  canvas.width=Math.round(width*ratio); canvas.height=Math.round(height*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0); refresh();
}).observe(hero);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(hero);
hero.addEventListener("pointermove",e=>{pointer=e.clientX/width*2-1});
hero.addEventListener("pointerleave",()=>{pointer=0});
function controls() {
  button.hidden=reduced.matches;
  button.textContent=paused?"▷":"Ⅱ";
  button.setAttribute("aria-label",paused?"Resume artwork motion":"Pause artwork motion");
  button.title=button.getAttribute("aria-label");
}
button.addEventListener("click",()=>{paused=!paused;controls();if(paused)cancelAnimationFrame(frame);else refresh()});
reduced.addEventListener("change",()=>{paused=reduced.matches;controls();refresh()});
document.addEventListener("visibilitychange",refresh);
controls();
