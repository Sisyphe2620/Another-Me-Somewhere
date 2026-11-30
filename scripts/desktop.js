const $=id=>document.getElementById(id);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};

const art={"map": "./assets/journal/map.webp", "icon3": "./assets/toolbar/icon-3.webp", "music": "./assets/journal/music.webp", "icon0": "./assets/toolbar/icon-0.webp", "train": "./assets/train/train.webp", "cafe": "./assets/journal/cafe.webp", "garden": "./assets/journal/garden.webp", "tunnel": "./assets/train/tunnel.webp", "clock": "./assets/journal/clock.webp", "icon1": "./assets/toolbar/icon-1.webp", "icon4": "./assets/toolbar/icon-4.webp", "camera": "./assets/journal/camera.webp", "icon2": "./assets/toolbar/icon-2.webp", "icon5": "./assets/toolbar/icon-5.webp"};

function loadDesktopArt(){
 document.querySelectorAll('.toolrow span').forEach((slot,index)=>{
  const image=document.createElement('img');
  image.src=art['icon'+index];
  image.alt='';
  slot.replaceChildren(image);
 });
 $('train').src=art.train;
 $('tunnel').src=art.tunnel;
}

function wrapRailDistance(v,n){return ((v%n)+n)%n}

function createRailEnvironment(){
 const farEl=$('far'),nearEl=$('near'),railEl=document.querySelector('.railscene .rail'),tunnelEl=$('tunnel');
 const far='<svg viewBox="0 0 1440 135" preserveAspectRatio="none"><path d="M0 103 110 31l105 50 115-65 116 79 136-63 140 60 120-71 132 62 132-40 134 62 100-59v89H0z" fill="#91aea0"/><path d="M0 125 150 69l144 35 130-57 140 55 175-37 142 35 140-49 144 51 175-40v73H0z" fill="#789b86"/><g fill="#537c65"><path d="M100 120l29-68 29 68zm62 0 23-54 23 54zm410 0 30-78 30 78zm53 0 20-49 20 49zm450 0 28-62 28 62zm70 0 25-58 25 58z"/></g><g fill="#dec7a1"><rect x="310" y="83" width="41" height="36"/><rect x="355" y="98" width="36" height="26"/><rect x="880" y="90" width="49" height="35"/></g><g fill="#b48560"><path d="M305 84l26-22 26 22zm45 15 23-20 23 20zm525-8 29-23 29 23z"/></g></svg>';
 const near='<svg viewBox="0 0 1440 85"><g fill="#638b6f" stroke="#e5e5c8" stroke-width="3" stroke-linejoin="round"><path d="M-10 85Q8 48 30 62q12-38 36-11 22-24 37 12 22-12 36 22z"/><path d="M350 85q13-26 30-17 14-36 35-12 21-14 38 29z"/><path d="M720 85q14-40 35-25 20-31 41 2 26-11 41 23z"/><path d="M1110 85q14-36 35-20 14-28 37-10 24-4 37 30z"/></g></svg>';
 farEl.innerHTML=far+far;
 nearEl.innerHTML=near+near;
 return function renderRailEnvironment(dist){
  farEl.style.transform='translateX('+(-1440+wrapRailDistance(dist*1440/34,1440))+'px)';
  nearEl.style.transform='translateX('+(-1440+wrapRailDistance(dist*96,1440))+'px)';
  railEl.style.backgroundPosition=wrapRailDistance(dist*96,70)+'px 0';
  tunnelEl.style.transform='translateX('+(-225+wrapRailDistance((dist+14)*96,1680))+'px)';
 }
}

function fitStage(){
 const stage=$('stage');
 function resize(){
  const width=document.documentElement.clientWidth||innerWidth;
  const height=document.documentElement.clientHeight||innerHeight;
  stage.style.setProperty('--fit',String(Math.max(.01,Math.min(width/1440,height/900))));
 }
 addEventListener('resize',resize);
 addEventListener('orientationchange',resize);
 if(window.visualViewport)window.visualViewport.addEventListener('resize',resize);
 if(window.ResizeObserver)new ResizeObserver(resize).observe(document.documentElement);
 resize();
}

function startDesktopClock(){
 function clock(){$('clock').textContent=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
 clock();
 setInterval(clock,30000);
}
