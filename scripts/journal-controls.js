// The CSS and Three.js renderers share this book and chapter state.
const JOURNAL_COVER_SRC="./assets/journal/cover.webp";
const JOURNAL_CLOTH_SRC="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22128%22%20height%3D%22128%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3Cpattern%20id%3D%22w%22%20width%3D%224%22%20height%3D%224%22%20patternUnits%3D%22userSpaceOnUse%22%3E%3Cpath%20d%3D%22M0%201h4M0%203h4%22%20stroke%3D%22%23062b30%22%20stroke-width%3D%22.8%22%20opacity%3D%22.55%22%2F%3E%3Cpath%20d%3D%22M1%200v4M3%200v4%22%20stroke%3D%22%23438383%22%20stroke-width%3D%22.65%22%20opacity%3D%22.40%22%2F%3E%3Cpath%20d%3D%22M0%201h2M2%203h2%22%20stroke%3D%22%238ca79a%22%20stroke-width%3D%22.5%22%20opacity%3D%22.20%22%2F%3E%3C%2Fpattern%3E%3Cfilter%20id%3D%22n%22%20x%3D%220%22%20y%3D%220%22%20width%3D%22100%25%22%20height%3D%22100%25%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%22.75%22%20numOctaves%3D%223%22%20stitchTiles%3D%22stitch%22%2F%3E%3CfeColorMatrix%20type%3D%22saturate%22%20values%3D%220%22%2F%3E%3C%2Ffilter%3E%3C%2Fdefs%3E%3Cpath%20fill%3D%22%2316494d%22%20d%3D%22M0%200h128v128H0z%22%2F%3E%3Cpath%20fill%3D%22url%28%23w%29%22%20d%3D%22M0%200h128v128H0z%22%2F%3E%3Cpath%20filter%3D%22url%28%23n%29%22%20opacity%3D%22.11%22%20d%3D%22M0%200h128v128H0z%22%2F%3E%3C%2Fsvg%3E";
document.getElementById("cover").style.backgroundImage="url("+JOURNAL_COVER_SRC+")";
(()=>{const cover=document.getElementById('cover'),base=document.getElementById('base'),edge=document.createElement('div');edge.className='lab-edge';cover.before(edge);
function rim(parent){const w=485,h=604,r=17,n=12,pts=[];for(const [cx,cy,start] of [[w-r,r,-90],[w-r,h-r,0],[r,h-r,90],[r,r,180]])for(let j=0;j<=n;j++){const a=(start+j*90/n)*Math.PI/180;pts.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}let u=0;for(let i=0;i<pts.length;i++){const [x,y]=pts[i],[xx,yy]=pts[(i+1)%pts.length],dx=xx-x,dy=yy-y,len=Math.hypot(dx,dy);if(len<.001)continue;const f=document.createElement('i');f.className='lab-facet';f.style.width=(len+.18)+'px';f.style.height='8px';f.style.transform='translate3d('+x+'px,'+y+'px,-8px) rotateZ('+Math.atan2(dy,dx)*180/Math.PI+'deg) rotateX(90deg)';f.style.backgroundPosition='0 0,'+(-u)+'px 0';parent.append(f);u+=len}}
rim(edge);rim(base);const rear=document.createElement('div');rear.className='lab-backface';rear.textContent='✧  Somewhere, the journey continues.';base.append(rear)})();
const cssbook=$('cssbook'), slider=$('slider'), toggle=$('toggle'), pct=$('pct');
const assets=[{key:'clock',side:'left',x:28,y:25,w:232,h:164,delay:.03},{key:'garden',side:'left',x:246,y:64,w:212,h:149,delay:.08},{key:'cafe',side:'left',x:62,y:244,w:338,h:189,delay:.18},{key:'map',side:'right',x:31,y:50,w:405,h:190,delay:.06},{key:'camera',side:'right',x:21,y:263,w:216,h:147,delay:.15},{key:'music',side:'right',x:224,y:257,w:233,h:126,delay:.21}];
for(const a of assets){const card=document.createElement('div');card.className='card';Object.assign(card.style,{left:a.x+'px',top:a.y+'px',width:a.w+'px',height:a.h+'px'});const im=document.createElement('img');im.src=art[a.key];im.alt=a.key;const stand=document.createElement('div');stand.className='stand';card.append(stand,im);$(a.side).append(card);a.el=card}
loadDesktopArt();
const renderEnvironment=createRailEnvironment();

let q=0,target=0,raf=0,paused=false,three=null,yaw=0,pitch=0,drag=null;
let section=chapterBookmarks[0].chapter,fold=1,turning=false,turnAngle=0,turnVisible=false,turnRaf=0;

function makeLeatherGrain(){
 const grain=document.createElement('canvas');
 grain.width=128;grain.height=352;
 const ctx=grain.getContext('2d'),pixels=ctx.createImageData(grain.width,grain.height);
 let seed=741;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<pixels.data.length;i+=4){
  const shade=222+Math.floor(random()*33);
  pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=shade;pixels.data[i+3]=255;
 }
 ctx.putImageData(pixels,0,0);
 for(let i=0;i<3700;i++){
  const x=random()*grain.width,y=random()*grain.height,r=.45+random()*1.9;
  ctx.strokeStyle=i%3?'#493f352c':'#ffffff80';
  ctx.lineWidth=.55;
  ctx.beginPath();ctx.ellipse(x,y,r,r*(.4+random()*.45),random()*Math.PI,.35,Math.PI*1.62);ctx.stroke();
 }
 return grain;
}

function paintBookmark(bookmark,grain){
 const canvas=document.createElement('canvas');
 canvas.width=grain.width;canvas.height=grain.height;
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 ctx.fillStyle=bookmark.color;ctx.fillRect(0,0,w,h);
 ctx.globalCompositeOperation='multiply';ctx.drawImage(grain,0,0);ctx.globalCompositeOperation='source-over';
 const finish=ctx.createLinearGradient(0,0,w,0);
 for(const [at,color] of [[0,'#342114a0'],[.025,'#34211465'],[.06,'#ffe4b52c'],
  [.14,'#ffe4b501'],[.83,'#38221408'],[.95,'#ffe3b422'],[1,'#342114a0']])finish.addColorStop(at,color);
 ctx.fillStyle=finish;ctx.fillRect(0,0,w,h);
 for(const x of [12,w-12]){
  ctx.strokeStyle='#3d281755';ctx.lineWidth=2.5;
  ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();
  for(let y=12;y<h-9;y+=15){
   ctx.fillStyle='#3220157a';ctx.beginPath();ctx.arc(x,y,2.5,0,Math.PI*2);ctx.moveTo(x+3.1,y+8);ctx.arc(x+.6,y+8,2.5,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle=bookmark.thread;ctx.lineWidth=3.45;ctx.lineCap='round';
   ctx.beginPath();ctx.moveTo(x-.45,y);ctx.lineTo(x+.6,y+8);ctx.stroke();
  }
 }
 return canvas;
}
const bookmarkGrain=makeLeatherGrain();
const bookmarkRoot=document.querySelector('.chapter-bookmarks');
const access=document.createElement('div');
access.className='chapter-access';access.setAttribute('role','group');access.setAttribute('aria-label','章节导航');
access.hidden=true;$('zone').append(access);

function buildBookmarkButton(root,bookmark){
 const button=document.createElement('button');
 button.type='button';button.dataset.chapter=bookmark.chapter;
 button.setAttribute('aria-label',chapters[bookmark.chapter].sub);
 button.addEventListener('pointerdown',event=>event.stopPropagation());
 button.addEventListener('click',()=>activateBookmark(bookmark.chapter));
 root.append(button);
 return button;
}

for(const bookmark of chapterBookmarks){
 bookmark.texture=paintBookmark(bookmark,bookmarkGrain);
 const button=buildBookmarkButton(bookmarkRoot,bookmark);
 button.style.setProperty('--leather','url('+bookmark.texture.toDataURL()+')');
 button.style.setProperty('--edge',bookmark.edge);
 button.style.setProperty('--length',Math.round(bookmark.length*100)+'px');
 const keyButton=buildBookmarkButton(access,bookmark);
 keyButton.addEventListener('focus',()=>{
  if(keyButton.matches(':focus-visible'))three?.focusBookmark(bookmark.chapter);
 });
 keyButton.addEventListener('blur',()=>three?.focusBookmark(-1));
}
const bookmarkButtons=[...bookmarkRoot.children,...access.children];

function activateBookmark(i){
 if(turning||raf)return;
 if(q<.05){
  section=i;syncChapter();animate(1);
 }else if(q>=.98){
  selectChapter(i);
 }
}
const headings=['left','right'].map(id=>{const h=document.createElement('div');h.className='chapter-heading';$(id).append(h);return h});
const leaf=document.createElement('div');leaf.className='turn-leaf';leaf.innerHTML='<i></i><i></i>';cssbook.append(leaf);
function inChapter(a){return chapters[section].keys.includes(a.key)}
function syncChapter(){
 const chapter=chapters[section],number=chapterNumber(section);
 headings[0].innerHTML=chapter.en+'<small>'+chapter.sub+'</small>';
 headings[1].innerHTML='CHAPTER '+String(number).padStart(2,'0')+'<small>Another Me Somewhere</small>';
 document.querySelector('#left .pageNum').textContent=String(number*2-1).padStart(2,'0');
 document.querySelector('#right .pageNum').textContent=String(number*2).padStart(2,'0');
 $('chapter-notice').textContent=chapter.sub+' · 点击书签翻页 · 拖动改变视角';
 for(const button of bookmarkButtons)button.setAttribute('aria-current',String(+button.dataset.chapter===section));
 if(three)three.chapter(section);
}
function selectChapter(i){if(i===section||turning||q<.98||raf)return;turning=true;const old=section,forward=i>old;const start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const duration=reduced?120:1450;$('toggle').disabled=slider.disabled=true;let swapped=false;
function tick(now){const f=clamp((now-start)/duration);if(f<.24){fold=1-smooth(f/.24);turnVisible=false}else if(f<.76){fold=0;turnVisible=true;const k=smooth((f-.24)/.52);turnAngle=Math.PI*(forward?k:1-k);if(k>=.5&&!swapped){section=i;swapped=true;syncChapter()}}else{if(!swapped){section=i;swapped=true;syncChapter()}turnVisible=false;fold=smooth((f-.76)/.24)}
pose(q);if(f<1)turnRaf=requestAnimationFrame(tick);else{turnRaf=0;turning=false;fold=1;turnVisible=false;$('toggle').disabled=slider.disabled=false;pose(q)}}turnRaf=requestAnimationFrame(tick)}
syncChapter();
function rise(a,p){if(!inChapter(a))return 0;const start=.60+popOrder[a.key]*.053;const order=chapters[section].keys.indexOf(a.key);return smooth((p-start)/.135)*smooth(clamp((fold-order*.16)/(1-order*.16)))}
function pose(p){q=clamp(p);cssbook.style.setProperty('--shift',(-237.5*(1-q))+'px');cssbook.style.setProperty('--hinge',180*(1-smooth((q-.16)/.84))+'deg');cssbook.style.setProperty('--clasp',(-115*smooth(q/.16))+'deg');$('base').style.left=(50*(1-q)-1)+'%';for(const a of assets){let k=rise(a,q);a.el.style.setProperty('--rise',-90*k+'deg');a.el.style.setProperty('--upright',k);a.el.style.visibility=!inChapter(a)||(a.side==='left'&&q<.51)?'hidden':'visible'}leaf.style.display=turnVisible?'block':'none';leaf.style.transform='translateZ(8px) rotateY('+(-turnAngle*180/Math.PI)+'deg)';for(const b of bookmarkButtons)b.setAttribute('aria-disabled',String((q>=.05&&q<.98)||turning));for(const child of $('left').querySelectorAll('.path,.pageNum,.chapter-heading'))child.style.visibility=q<.51?'hidden':'visible';$('cover').style.pointerEvents=q<.08?'auto':'none';$('cover').tabIndex=q<.05?0:-1;slider.value=Math.round(q*100);pct.textContent=Math.round(q*100)+'%';toggle.textContent=q>.5?'合上手账':'打开手账';toggle.setAttribute('aria-expanded',String(q>.5));if(three)three.pose(q)}
function animate(end){if(turning)return;cancelAnimationFrame(raf);target=end;let start=performance.now(),old=q,duration=Math.max(150,(end>old?2600:2200)*Math.abs(end-old));function tick(t){let f=clamp((t-start)/duration);pose(old+(end-old)*smooth(f));if(f<1)raf=requestAnimationFrame(tick);else raf=0}raf=requestAnimationFrame(tick)}
toggle.onclick=()=>animate(raf?1-target:q>.5?0:1);$('cover').onclick=()=>animate(1);$('cover').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();animate(1)}};slider.oninput=()=>{cancelAnimationFrame(raf);raf=0;pose(+slider.value/100);target=q};

const trainMotion=createTrainMotion({clamp,smooth,renderEnvironment});

function view(){cssbook.style.setProperty('--tilt',(48+pitch*20)+'deg');cssbook.style.setProperty('--roll',(-2+yaw*28)+'deg');if(three)three.view(yaw,pitch)}$('reset').onclick=()=>{yaw=pitch=0;view()};const zone=$('zone');
zone.addEventListener('pointerdown',event=>{
 if(drag||!event.isPrimary||event.button!==0)return;
 event.preventDefault();
 drag={id:event.pointerId,x:event.clientX,y:event.clientY,yaw,pitch,moved:false};
 zone.setPointerCapture(event.pointerId);
});
zone.addEventListener('pointermove',event=>{
 if(!drag||event.pointerId!==drag.id)return;
 const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
 if(Math.hypot(dx,dy)>5)drag.moved=true;
 if(drag.moved){yaw=clamp(drag.yaw+dx/500,-.7,.7);pitch=clamp(drag.pitch+dy/350,-.55,.55);view()}
});
zone.addEventListener('pointerup',event=>{
 if(!drag||event.pointerId!==drag.id)return;
 const click=!drag.moved&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<=5;
 drag=null;
 if(!click)return;
 const chapter=three&&(q<.05||q>=.98)&&!turning&&!raf?three.pick(event.clientX,event.clientY):-1;
 if(chapter>=0)activateBookmark(chapter);
 else if(q<.05)animate(1);
});
function cancelDrag(event){if(drag?.id===event.pointerId)drag=null}
zone.addEventListener('pointercancel',cancelDrag);
zone.addEventListener('lostpointercapture',cancelDrag);
fitStage();
pose(0);
startDesktopClock();
