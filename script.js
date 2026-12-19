/* Red Dragon Martial Arts demo — vanilla JS, all business data at the top */
{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- BUSINESS DATA (edit here) ---------- */
const SITE={name:'Red Dragon Martial Arts',phone:'(559) 441-0402',tel:'+15594410402',addr:'145 E Olive Ave, Fresno, CA 93728'};
const HOURS=[null,[1020,1230],[1020,1230],[1020,1230],[1020,1230],[1020,1230],[570,690]]; // 0 = Sunday. Evenings 5:00–8:30 pm (Google shows "5:07", a typo), Sat 9:30–11:30 am
const DAYN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const PROGRAMS=[
 {id:'kids',g:'童',t:'Kids Kung Fu',age:[5,12],chips:['Ages 5–12','Beginners welcome','Not too intense'],x:'Southern Shaolin basics: stances, blocks, forms and focus games. Kids learn respect and confidence, at a pace that fits their age.',goal:['conf','fit','trad']},
 {id:'kungfu',g:'拳',t:'Kung Fu · Teens & Adults',age:[13,99],chips:['13+','Forms & weapons','Point sparring'],x:'Shao Lin Chuan forms, staff and sword, conditioning and point sparring. Start as a total beginner, train for years.',goal:['trad','def','spar','fit']},
 {id:'kick',g:'踢',t:'Kickboxing',age:[16,99],chips:['16+','Pads & bags','Self-defense'],x:'Punches, kicks and knees on pads and bags. A hard workout with real self-defense skills, no experience needed.',goal:['fit','def','spar']},
 {id:'escrima',g:'棍',t:'Escrima Night',age:[16,99],chips:['16+','Sticks','Largo Mano'],x:'Filipino stick fighting in the Largo Mano range. Footwork, timing and partner drills. Sticks provided for your first class.',goal:['def','trad']}];
// sample timetable: [day 1-6, start min, length min, program id, title]
const CLASSES=[[1,1050,45,'kids','Kids Kung Fu'],[1,1110,60,'kungfu','Adult Kung Fu'],[2,1050,45,'kids','Kids Kung Fu'],[2,1110,50,'kungfu','Forms & weapons'],[2,1200,30,'kick','Kickboxing'],
 [3,1050,45,'kids','Kids Kung Fu'],[3,1110,60,'kungfu','Adult Kung Fu'],[4,1050,45,'kids','Kids Kung Fu'],[4,1110,50,'kungfu','Point sparring'],[4,1200,30,'kick','Kickboxing'],
 [5,1050,60,'kungfu','Family class'],[5,1140,60,'escrima','Escrima night'],[6,570,60,'kids','Saturday family kung fu'],[6,630,60,'kick','Kickboxing']];
const PLANS=[{t:'Kids',p:85,l:['2 classes a week','Rank testing included','Uniform at cost']},{t:'Adult',p:95,l:['Unlimited kung fu','Weapons & sparring','Kickboxing add-on $20']},
 {t:'Family',p:150,hot:1,l:['2 members, unlimited','Each extra member $40','One bill, one app']},{t:'Drop-in',p:15,l:['Any single class','Visitors welcome','First class free']}];
const REVIEWS=[{q:'Family friendly karate place. They are great with kids and not too intense.',s:'Google review'},{q:'It\u2019s like my second home.',s:'Google review'},{q:'This martial arts studio is so welcoming. I\u2019m new to martial arts and they are awesome!',s:'Google review'},{q:'They are very friendly and you get to have the first day free to see if it\u2019s for your child.',s:'Google review'}];
const STEPS1=[['We meet you','Text when you park. Someone meets you at the door and shows you where to change.'],['Quick tour','Mats, bench for parents, water, bathrooms. Two minutes, no pressure.'],['Train with the class','Warm-up, basics with a senior student beside you, and a short game or drill.'],['Talk after','How it felt, which class fits, and prices. Join only if you want to.']];
const FAQ=[['Is it karate?','Our main style is Southern Shaolin kung fu (Shao Lin Chuan). We also teach kickboxing and escrima. Different from karate, but kids love both.'],['How old does my child need to be?','Kids kung fu starts at 5. Some 5-year-olds need a few weeks to focus, so the first class is free to see.'],['What should we wear?','Comfortable workout clothes and water. Bare feet on the mat. A uniform comes later if you join.'],['Do I need to be fit?','No. Start where you are. Instructors scale every drill.'],['Is there parking?','Street parking on Olive Ave and side streets. Text us when you park and we meet you at the door.'],['Are there contracts?','No contracts in this demo. Month to month, cancel or pause anytime from the member app.'],['Can I pay over time?','Yes. Ask Sifu about payment plans. Affordability matters to us.'],['Do you do birthday parties or seminars?','Seminars a few times a year, announced in the member app and on Instagram.']];
const STUDENTS=[{id:'leo',n:'Leo',age:8,prog:'kids',rank:2,att:[2,4,7,9,11,14,16,18]},{id:'ana',n:'Ana',age:14,prog:'kungfu',rank:4,att:[1,3,6,8,10,13,15,17]},{id:'maria',n:'Maria (parent)',age:38,prog:'kick',rank:1,att:[3,10,17]}];
const RANKS=['White','Yellow','Orange','Green','Blue','Purple','Brown','Black'];

/* ---------- time helpers ---------- */
const now=new Date(), today=new Date(now.getFullYear(),now.getMonth(),now.getDate()), nowM=now.getHours()*60+now.getMinutes();
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const m2t=m=>{const h=Math.floor(m/60),mm=m%60;return (h%12||12)+(mm?':'+String(mm).padStart(2,'0'):'')+(h<12?' am':' pm')};
const fmtD=d=>d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
const progOf=id=>PROGRAMS.find(p=>p.id===id);
const nextOf=pid=>{for(let i=0;i<14;i++){const d=addD(today,i);for(const c of CLASSES.filter(c=>c[0]===d.getDay()&&(!pid||c[3]===pid)).sort((a,b)=>a[1]-b[1]))if(i>0||c[1]+c[2]>nowM)return {d,c,live:i===0&&c[1]<=nowM}}return null};

/* ---------- toast / modal ---------- */
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2800)};
let lastFocus=null;
const modal=html=>{lastFocus=document.activeElement;$('#mBody').innerHTML=html;$('#modal').hidden=false;$('#mClose').focus()};
const closeModal=()=>{$('#modal').hidden=true;lastFocus&&lastFocus.focus()};
$('#mClose').onclick=closeModal;$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
const confirmBox=(t,x,yes,fn)=>{modal(`<h3 id="mTitle">${t}</h3><p>${x}</p><div class="lact"><button class="btn rd" id="mYes">${yes}</button><button class="btn ghost dk" id="mNo">Keep it</button></div>`);$('#mYes').onclick=()=>{closeModal();fn()};$('#mNo').onclick=closeModal};

/* ---------- views ---------- */
const VIEWS=['site','trial','member','admin','research'];
const show=v=>{if(!VIEWS.includes(v))v='site';$$('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));$$('.dtabs button').forEach(b=>b.classList.toggle('on',b.dataset.view===v));
  drag.run(v==='site');if(v==='trial'){if(!('step' in T))tInit();tRender()}if(v==='member')memRender();if(v==='admin')admRender();if(v==='research')rsRender();scrollTo(0,0);onScroll()};
const go=v=>{if(location.hash.slice(1)===v||(v==='site'&&!location.hash))show(v);else location.hash=v==='site'?'top':v};
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(VIEWS.includes(h))show(h);else if(!$('#v-site').classList.contains('on'))show('site')});
$$('.dtabs button').forEach(b=>b.onclick=()=>go(b.dataset.view));
document.addEventListener('click',e=>{const g=e.target.closest('[data-goto]');if(g){e.preventDefault();go(g.dataset.goto)}
  const t=e.target.closest('[data-trial]');if(t){e.preventDefault();startTrial({prog:t.dataset.trial||null})}
  const m=e.target.closest('[data-modal]');if(m)modal(m.dataset.modal==='privacy'?'<h3 id="mTitle">Privacy</h3><p>This demo keeps everything in your browser tab. A live site stores members securely and uses your number only for class texts and billing receipts.</p>':'<h3 id="mTitle">Terms</h3><p>Demo terms. Prices are samples set by the school before launch. Month to month, no contracts.</p>')});

/* ---------- nav ---------- */
const nav=$('#nav'),mbar=$('.mbar');const secs=['programs','schedule','first','plans','here','faq'].map(i=>document.getElementById(i));
function onScroll(){mbar&&mbar.classList.toggle('show',scrollY>innerHeight*.7);let cur='';secs.forEach(s=>{if(s&&s.getBoundingClientRect().top<innerHeight*.4)cur=s.id});$$('.links a').forEach(a=>a.classList.toggle('act',a.getAttribute('href')==='#'+cur))}
addEventListener('scroll',onScroll,{passive:true});
const burger=$('#burger'),mnav=$('#mnav');const setMenu=o=>{burger.setAttribute('aria-expanded',o);mnav.classList.toggle('open',o);mnav.setAttribute('aria-hidden',!o);document.body.style.overflow=o?'hidden':''};
burger.onclick=()=>setMenu(burger.getAttribute('aria-expanded')!=='true');$$('#mnav a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape'){setMenu(false);if(!$('#modal').hidden)closeModal()}});

/* ---------- the ink dragon (canvas, follows the pointer) ---------- */
const drag=(()=>{if(!$('#dragon'))return{run(){}};const c=$('#dragon'),x=c.getContext('2d'),hero=$('.hcard');const N=64,GAP=13;let W=0,H=0,d=1,P=[],tx=0,ty=0,on=false,pointer=false,t0=performance.now(),last=0;
  const size=()=>{const r=hero.getBoundingClientRect();d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);if(!P.length)for(let i=0;i<N;i++)P.push({x:W*.62-i*GAP,y:H*.42})};
  const wander=t=>{const s=Math.min(W,H),m=W<760;return [W*(m?.5:.56)+Math.cos(t*.42)*W*(m?.3:.2),H*(m?.2:.5)+Math.sin(t*.84)*s*(m?.12:.24)]};
  const step=dt=>{const h=P[0];const k=1-Math.exp(-dt*(pointer?6:2.2));h.x+=(tx-h.x)*k;h.y+=(ty-h.y)*k;
    for(let i=1;i<N;i++){const a=P[i-1],b=P[i];const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;b.x=a.x+dx/L*GAP;b.y=a.y+dy/L*GAP}};
  const wid=i=>{const u=i/(N-1);return (u<.08?22+u*120:32*(1-u)+4)*(Math.min(W,1400)/1400*.6+.55)};
  const body=(off,alpha,scale)=>{x.beginPath();for(let i=0;i<N;i++){const p=P[i],q=P[Math.min(i+1,N-1)],a=Math.atan2(q.y-p.y,q.x-p.x)+Math.PI/2,w=wid(i)*scale;const px=p.x+Math.cos(a)*w*off,py=p.y+Math.sin(a)*w*off;i?x.lineTo(px,py):x.moveTo(px,py)}x.globalAlpha=alpha;x.stroke()};
  const draw=time=>{x.clearRect(0,0,W,H);x.lineCap='round';x.lineJoin='round';x.strokeStyle='#e0241b';
    // dry-brush body: many thin offset strokes
    for(let s=-1;s<=1.001;s+=.12){x.lineWidth=2.4+Math.random()*.6;body(s*.5,.55+.4*(1-Math.abs(s)),1)}
    x.globalAlpha=1;
    // spine spikes
    x.fillStyle='#7d130e';for(let i=4;i<N-4;i+=3){const p=P[i],q=P[i+1],a=Math.atan2(q.y-p.y,q.x-p.x)-Math.PI/2,w=wid(i)*.5;x.beginPath();x.moveTo(p.x+Math.cos(a)*w-Math.cos(a+Math.PI/2)*4,p.y+Math.sin(a)*w-Math.sin(a+Math.PI/2)*4);x.lineTo(p.x+Math.cos(a)*(w+wid(i)*.55),p.y+Math.sin(a)*(w+wid(i)*.55));x.lineTo(p.x+Math.cos(a)*w+Math.cos(a+Math.PI/2)*6,p.y+Math.sin(a)*w+Math.sin(a+Math.PI/2)*6);x.fill()}
    // belly scales in gold
    x.strokeStyle='#e8c46a';x.lineWidth=1.6;for(let i=6;i<N-6;i+=2){const p=P[i],q=P[i+1],a=Math.atan2(q.y-p.y,q.x-p.x),w=wid(i)*.32;x.globalAlpha=.55;x.beginPath();x.arc(p.x,p.y,w,a+.6,a+Math.PI-.6);x.stroke()}
    x.globalAlpha=1;
    // head
    const h=P[0],n=P[3],a=Math.atan2(h.y-n.y,h.x-n.x),s=wid(0)/22;x.save();x.translate(h.x,h.y);x.rotate(a);x.scale(s,s);
    x.fillStyle='#e0241b';x.strokeStyle='#7d130e';x.lineWidth=2.5;x.beginPath();x.moveTo(-18,-20);x.quadraticCurveTo(20,-26,46,-8);x.lineTo(54,0);x.lineTo(44,10);x.quadraticCurveTo(14,26,-18,20);x.closePath();x.fill();x.stroke();
    x.strokeStyle='#d9a441';x.lineWidth=5;x.beginPath();x.moveTo(-6,-18);x.quadraticCurveTo(-26,-46,-52,-50);x.moveTo(2,-18);x.quadraticCurveTo(-10,-42,-30,-58);x.stroke(); // horns
    x.lineWidth=2.2;const wv=Math.sin(time*3)*8;x.beginPath();x.moveTo(44,-6);x.bezierCurveTo(70,-30+wv,90,-10-wv,120,-34);x.moveTo(44,8);x.bezierCurveTo(70,30-wv,92,12+wv,122,36);x.stroke(); // whiskers
    x.fillStyle='#e8c46a';x.beginPath();x.ellipse(18,-8,6,4,0,0,7);x.fill();x.fillStyle='#161412';x.beginPath();x.arc(19,-8,2,0,7);x.fill(); // eye
    x.fillStyle='#fff';x.beginPath();x.moveTo(40,6);x.lineTo(44,14);x.lineTo(36,10);x.fill();x.restore();
    // claws near front
    [10,26].forEach(i=>{const p=P[i],q=P[i+1],a2=Math.atan2(q.y-p.y,q.x-p.x)+Math.PI/2,w=wid(i);x.strokeStyle='#e0241b';x.lineWidth=4;x.beginPath();x.moveTo(p.x,p.y);const fx=p.x+Math.cos(a2)*(w+18),fy=p.y+Math.sin(a2)*(w+18);x.lineTo(fx,fy);for(let k=-1;k<=1;k++){x.moveTo(fx,fy);x.lineTo(fx+Math.cos(a2+k*.5)*10,fy+Math.sin(a2+k*.5)*10)}x.stroke()});
  };
  const frame=now2=>{if(!on)return;const dt=Math.min(.05,(now2-last)/1000);last=now2;const t=(now2-t0)/1000;if(!pointer){[tx,ty]=wander(t)}step(dt);draw(t);requestAnimationFrame(frame)};
  size();addEventListener('resize',()=>{size();if(calm)still();else if(!on)draw(0)});
  hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top;pointer=true;clearTimeout(drag.p);drag.p=setTimeout(()=>pointer=false,2500);$('.hint').classList.add('gone')},{passive:true});
  const still=()=>{const m=W<=760,cx=m?W*.5:W*.6,cy=m?H*.14:H*.52,R=m?W*.34:Math.min(W*.17,H*.3);for(let i=0;i<N;i++){const u=i/(N-1);P[i].x=cx-R*1.05*(1-2*u);P[i].y=cy+R*.9*(.55-u*.2)+Math.sin(u*Math.PI*2.2+.6)*R*.32}draw(0)};
  const io=new IntersectionObserver(([e])=>api.run(e.isIntersecting&&$('#v-site').classList.contains('on')));
  const api={run(v){if(calm){still();return}if(v&&!on){on=true;last=performance.now();requestAnimationFrame(frame)}if(!v)on=false}};
  io.observe(hero);if(calm)still();return api})();
const drag_=drag;

/* ---------- hero now-pill, marquee, reveal ---------- */
requestAnimationFrame(()=>setTimeout(()=>$('.hero').classList.add('go'),60));
const nx=nextOf();$('#nowPill').innerHTML=nx?(nx.live?`<b>● On now</b> ${nx.c[4]} until ${m2t(nx.c[1]+nx.c[2])}`:`Next class <b>${nx.d.getTime()===today.getTime()?'today':fmtD(nx.d)} ${m2t(nx.c[1])}</b> · ${nx.c[4]}`):'';
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
const watch=()=>$$('.rv:not(.in)').forEach(e=>io.observe(e));

/* ---------- programs (hanging scrolls) ---------- */
const BELT={kids:['#f2c230','#fff4cf'],kungfu:['#1f4fd1','#dfe7ff'],kick:['#e0241b','#ffe1de'],escrima:['#15151a','#e6e7ea']};
const beltArt=(id,g)=>{const [c,bg]=BELT[id];return `<svg viewBox="0 0 320 240" aria-hidden="true"><rect width="320" height="240" fill="${bg}"/><text x="300" y="200" text-anchor="end" font-size="200" font-family="serif" font-weight="700" fill="${c}" opacity=".12">${g}</text><g transform="rotate(-8 160 120)"><rect x="-20" y="98" width="360" height="34" fill="${c}"/><rect x="-20" y="108" width="360" height="4" fill="#00000022"/><path d="M150 132 L118 222 L146 226 L170 140Z" fill="${c}"/><path d="M170 132 L214 216 L240 204 L186 128Z" fill="${c}"/><path d="M124 210 L146 214 M200 206 L226 196" stroke="#00000033" stroke-width="3"/><rect x="138" y="90" width="48" height="50" rx="8" fill="${c}" stroke="#00000030" stroke-width="3"/></g></svg>`};
const PHOTO={kids:['kids.jpg','Kids in uniform holding a ready stance'],kungfu:['kungfu.jpg','Kung fu stylist in a red uniform holding a low stance'],kick:['kick.jpg','Roundhouse kick on a pad'],escrima:['escrima.jpg','Escrima practitioner with two sticks']};
$('#plist').innerHTML=PROGRAMS.map((p,i)=>{const n=nextOf(p.id);return `<article class="prog rv"><div class="part"><img src="img/${PHOTO[p.id][0]}" alt="${PHOTO[p.id][1]}" loading="lazy"><span class="age">${p.chips[0]}</span></div><div class="pbody"><h3>${p.t}</h3><p>${p.x}</p><div class="chips">${p.chips.slice(1).map(c=>`<span>${c}</span>`).join('')}</div>${n?`<p class="when">Next: ${n.d.getTime()===today.getTime()?'today':fmtD(n.d)}, ${m2t(n.c[1])}</p>`:''}<a class="lk" href="#" data-trial="${p.id}">Try it free →</a></div></article>`}).join('');

/* ---------- class finder ---------- */
let goal='conf';
const fRender=()=>{const age=+$('#age').value;$('#ageOut').textContent=age;
  const fit=PROGRAMS.filter(p=>age>=p.age[0]&&age<=p.age[1]);const best=fit.sort((a,b)=>(b.goal.includes(goal)?1:0)-(a.goal.includes(goal)?1:0))[0];const n=nextOf(best.id);
  const also=fit.filter(p=>p!==best).map(p=>p.t).join(', ');
  $('#fres').innerHTML=`<small>Best fit for age ${age}</small><h3>${best.t}</h3>${n?`<span class="nx">Next class <b>${n.d.getTime()===today.getTime()?'today':fmtD(n.d)} · ${m2t(n.c[1])}</b></span>`:''}<p>${best.x}${also?` Also open to you: ${also}.`:''}${age<7?' Five and six year olds sometimes need a few weeks to settle. That is normal.':''}</p><a class="btn rd" href="#" data-trial="${best.id}">Book a free ${best.t.split(' ·')[0].toLowerCase()} class →</a>`};
$('#age').oninput=fRender;$('#goal').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#goal button').forEach(x=>x.classList.toggle('on',x===b));goal=b.dataset.g;fRender()});fRender();

/* ---------- schedule ---------- */
let sF='all';
$('#sFilter').innerHTML=[['all','All'],...PROGRAMS.map(p=>[p.id,p.t.split(' ·')[0]])].map(([id,t],i)=>`<button type="button" class="${i?'':'on'}" data-f="${id}">${t}</button>`).join('');
const wRender=()=>{$('#week').innerHTML=[1,2,3,4,5,6].map(d=>`<div class="day ${d===now.getDay()?'today':''}"><h3>${DAYN[d].slice(0,3)}</h3>${CLASSES.filter(c=>c[0]===d).map(c=>{const live=d===now.getDay()&&nowM>=c[1]&&nowM<c[1]+c[2];return `<button class="cls ${{kids:'ckd',kick:'ckx',escrima:'cke'}[c[3]]||''} ${live?'live':''} ${sF!=='all'&&sF!==c[3]?'hide':''}" data-c="${CLASSES.indexOf(c)}"><small>${m2t(c[1])} – ${m2t(c[1]+c[2])}</small><b>${c[4]}</b><small>${progOf(c[3]).chips[0]}</small></button>`}).join('')}</div>`).join('')};
$('#sFilter').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#sFilter button').forEach(x=>x.classList.toggle('on',x===b));sF=b.dataset.f;wRender()});
$('#week').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const c=CLASSES[b.dataset.c];modal(`<h3 id="mTitle">${c[4]}</h3><p>${DAYN[c[0]]}s, ${m2t(c[1])} to ${m2t(c[1]+c[2])}. ${progOf(c[3]).x}</p><div class="lact"><button class="btn rd" id="mTry">Try this class free</button></div>`);$('#mTry').onclick=()=>{closeModal();startTrial({prog:c[3]})}});
wRender();

/* ---------- first class, plans, reviews, faq, hours ---------- */
const ICO=['<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>','<path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>','<path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/>','<path d="M4 4h16v12H7l-3 3zm4 5h8v2H8z"/>'];
$('#steps1').innerHTML=STEPS1.map(([t,x],i)=>`<li class="rv"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[i]}</svg></span><span class="n">Step ${i+1}</span><h3>${t}</h3><p>${x}</p></li>`).join('');
$('#pgrid').innerHTML=PLANS.map(p=>`<div class="plan ${p.hot?'hot':''} rv">${p.hot?'<span class="tag">Most families</span>':''}<h3>${p.t}</h3><div class="pr">$${p.p}<small>${p.t==='Drop-in'?' / class':' / month'}</small></div><ul>${p.l.map(x=>`<li>${x}</li>`).join('')}</ul><a class="btn ${p.hot?'ink':'ghost dk'}" href="#" data-trial="">Start with a free class</a></div>`).join('');
$('#rtrack').innerHTML=REVIEWS.map(r=>`<figure class="rq"><blockquote>\u201C${r.q}\u201D</blockquote><footer>★★★★★ · ${r.s}</footer></figure>`).join('');
const rStep=d=>{const t=$('#rtrack'),w=t.querySelector('.rq').offsetWidth+24;t.scrollBy({left:d*w,behavior:'smooth'})};$('#rPrev').onclick=()=>rStep(-1);$('#rNext').onclick=()=>rStep(1);
$('#rtrack').addEventListener('keydown',e=>{if(e.key==='ArrowRight')rStep(1);if(e.key==='ArrowLeft')rStep(-1)});
$('#qa').innerHTML=FAQ.map(([q,a])=>`<details><summary>${q}</summary><div class="ans"><p>${a}</p></div></details>`).join('');
$$('#qa details').forEach(d=>{const s=d.querySelector('summary'),a=d.querySelector('.ans');s.addEventListener('click',e=>{e.preventDefault();if(d.open){a.style.height=a.scrollHeight+'px';requestAnimationFrame(()=>a.style.height='0px');setTimeout(()=>{d.open=false;a.style.height=''},380)}else{d.open=true;const h=a.scrollHeight;a.style.height='0px';requestAnimationFrame(()=>a.style.height=h+'px');setTimeout(()=>a.style.height='',400)}})});
const hTxt=h=>h?m2t(h[0])+' – '+m2t(h[1]):'Closed';
$('#hours tbody').innerHTML=[1,2,3,4,5,6,0].map(d=>`<tr class="${d===now.getDay()?'today':''}"><td>${DAYN[d]}${d===now.getDay()?' · today':''}</td><td>${hTxt(HOURS[d])}</td></tr>`).join('');
$('#openTxt').textContent='Mon–Fri 5–8:30 pm · Sat 9:30–11:30 am';
const phoneOk=v=>v.replace(/\D/g,'').length>=10;
$('#cform').onsubmit=e=>{e.preventDefault();let ok=true;[['cName',v=>v.trim().length>1],['cPhone',phoneOk],['cMsg',v=>v.trim().length>3]].forEach(([id,f])=>{const el=$('#'+id),g=f(el.value);el.classList.toggle('bad',!g);el.setAttribute('aria-invalid',!g);ok=ok&&g});
  const o=$('#cOut');if(!ok){o.textContent='Please add your name, a 10-digit mobile and a message.';o.style.color='#c02c1c';return}o.style.color='';o.textContent='Sending…';setTimeout(()=>{o.textContent='Thanks! In the live site this goes to Sifu by text. Demo only, nothing was sent.';e.target.reset()},700)};
$('#toTop').onclick=()=>scrollTo({top:0,behavior:'smooth'});

/* =================== FREE CLASS BOOKING =================== */
const TRIALS=[];let T={};
function tInit(o={}){T={step:0,who:o.prog&&o.prog!=='kids'?'adult':'child',age:o.prog==='kids'?8:o.prog?25:8,prog:o.prog||null,slot:null,name:o.name||'',student:'',phone:o.phone||'',email:'',waiver:false,park:true};if(o.prog)T.step=1}
function startTrial(o={}){tInit(o);go('trial');if(location.hash==='#trial')tRender()}
const sessions=pid=>{const r=[];for(let i=0;i<14&&r.length<8;i++){const d=addD(today,i);CLASSES.filter(c=>c[0]===d.getDay()&&c[3]===pid).forEach(c=>{if(i>0||c[1]>nowM+60)r.push({d,c})})}return r};
function tSum(){const p=T.prog&&progOf(T.prog);$('#tSum').innerHTML=`<h3>Your free class</h3><dl><dt>Student</dt><dd>${T.who==='child'?'Child, '+T.age:'Adult, '+T.age}</dd><dt>Class</dt><dd>${p?p.t:'—'}</dd><dt>When</dt><dd>${T.slot?fmtD(T.slot.d)+' · '+m2t(T.slot.c[1]):'—'}</dd></dl><div class="tot"><span>Price</span><b>Free</b></div><p class="note" style="color:#b4adba">No card needed. Wear workout clothes, bring water.</p>`;
  $$('#tSteps li').forEach((l,i)=>l.className=i===T.step?'on':i<T.step?'dn':'')}
function tRender(){const p=$('#tPanel');let h='';
  if(T.step===0){const fit=PROGRAMS.filter(x=>T.age>=x.age[0]&&T.age<=x.age[1]);if(!fit.find(x=>x.id===T.prog))T.prog=fit[0].id;
    h=`<h2>Who's coming?</h2><p class="mut">We match the class to the age.</p><div class="seg" id="tWho" style="margin-bottom:18px"><button type="button" class="${T.who==='child'?'on':''}" data-w="child">My child</button><button type="button" class="${T.who==='adult'?'on':''}" data-w="adult">Me (13+)</button></div>
    <label class="fl" style="color:inherit">Age <output id="tAgeOut" style="color:var(--red)">${T.age}</output><input type="range" id="tAge" min="5" max="65" value="${T.age}"></label>
    <h3 style="font:700 16px var(--b);margin:22px 0 8px">Classes that fit</h3><div class="opts">${fit.map(x=>`<button class="opt ${T.prog===x.id?'on':''}" data-p="${x.id}"><b>${x.t}</b><small>${x.chips.join(' · ')}</small></button>`).join('')}</div>`}
  if(T.step===1){const ss=sessions(T.prog);h=`<h2>Pick a class</h2><p class="mut">${progOf(T.prog).t}. Times from the school timetable.</p><div class="opts">${ss.map((s,i)=>`<button class="opt ${T.slot&&T.slot.d.getTime()===s.d.getTime()&&T.slot.c===s.c?'on':''}" data-s="${i}"><b>${fmtD(s.d)}</b><small>${m2t(s.c[1])} – ${m2t(s.c[1]+s.c[2])} · ${s.c[4]}</small></button>`).join('')}</div>`;T._ss=ss}
  if(T.step===2)h=`<h2>Your details</h2><p class="mut">We text you a reminder and the parking tip.</p><form class="bf" id="tForm" novalidate>
    <label>${T.who==='child'?'Parent name':'Your name'}<input id="tName" autocomplete="name" value="${esc(T.name)}"><span class="err" id="eName"></span></label>
    ${T.who==='child'?`<label>Child's first name<input id="tStudent" value="${esc(T.student)}"><span class="err" id="eStu"></span></label>`:'<span></span>'}
    <label>Mobile<input id="tPhone" type="tel" autocomplete="tel" placeholder="(559) 555-0123" value="${esc(T.phone)}"><span class="err" id="ePhone"></span></label>
    <label>Email (optional)<input id="tEmail" type="email" autocomplete="email" value="${esc(T.email)}"><span class="err" id="eEmail"></span></label>
    <label class="chk full"><input type="checkbox" id="tPark" ${T.park?'checked':''}> Text me the parking tip and meet me at the door</label>
    <label class="chk full"><input type="checkbox" id="tWaiver" ${T.waiver?'checked':''}> I agree to the activity waiver${T.who==='child'?' as the parent or guardian':''}<span class="err" id="eWaiver"></span></label></form>`;
  if(T.step===3){const r=TRIALS[TRIALS.length-1];h=`<div class="done"><div class="okc">✓</div><h2>See you on the mat</h2><p class="mut">${esc(r.student||r.name)} · ${progOf(r.prog).t} · ${fmtD(r.slot.d)} at ${m2t(r.slot.c[1])}</p>
    <div class="sms"><small>Text preview · from Red Dragon</small><div>Hi ${esc(r.name.split(' ')[0])}! ${esc(r.student||'You')}'s free ${progOf(r.prog).t.split(' ·')[0].toLowerCase()} class is ${fmtD(r.slot.d)} at ${m2t(r.slot.c[1])}, 145 E Olive Ave. Park on Olive or a side street and text us when you arrive, we'll meet you at the door.</div><small>Reminder set for 3 hours before.</small></div>
    <p class="note">Demo booking: saved in this tab only, nothing was sent.</p><div class="lact" style="justify-content:center;margin-top:18px"><button class="btn rd" data-goto="admin">See it in school admin →</button><button class="btn ghost dk" data-goto="member">Member app</button></div></div>`}
  if(T.step<3)h+=`<div class="bnav"><button class="btn ghost dk" id="tBack" ${T.step?'':'disabled'}>← Back</button><button class="btn rd" id="tNext">${T.step===2?'Book my free class':'Continue'} <i>→</i></button></div>`;
  p.innerHTML=h;tSum();$('#tSum').style.display=T.step===3?'none':''}
function tKeep(){const v=id=>{const e=$('#'+id);return e?e.value:''};if($('#tName')){T.name=v('tName');T.student=v('tStudent');T.phone=v('tPhone');T.email=v('tEmail');T.park=$('#tPark').checked;T.waiver=$('#tWaiver').checked}}
$('#tPanel').addEventListener('input',e=>{if(e.target.id==='tAge'){T.age=+e.target.value;if(T.age>=13&&T.who==='child')T.who='adult';if(T.age<13)T.who='child';tRender();$('#tAge').focus()}});
$('#tPanel').addEventListener('click',e=>{const t=e.target;const w=t.closest('[data-w]');if(w){T.who=w.dataset.w;T.age=T.who==='child'?Math.min(T.age,12):Math.max(T.age,16);tRender();return}
  const pp=t.closest('[data-p]');if(pp){T.prog=pp.dataset.p;T.slot=null;tRender();return}
  const s=t.closest('[data-s]');if(s){T.slot=T._ss[+s.dataset.s];tRender();return}
  if(t.closest('#tBack')){tKeep();T.step--;tRender();return}
  if(t.closest('#tNext')){tKeep();if(T.step===1&&!T.slot)return toast('Pick a class time');
    if(T.step===2){let ok=true;const set=(id,eid,msg)=>{const el=$('#'+id);if(el){el.classList.toggle('bad',!!msg);el.setAttribute('aria-invalid',!!msg)}$('#'+eid).textContent=msg||'';if(msg)ok=false};
      set('tName','eName',T.name.trim().length<2?'Please enter a name':'');if(T.who==='child')set('tStudent','eStu',T.student.trim()?'':"Add your child's first name");
      set('tPhone','ePhone',phoneOk(T.phone)?'':'Enter a 10-digit mobile');set('tEmail','eEmail',T.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(T.email)?'Check the email':'');
      $('#eWaiver').textContent=T.waiver?'':' Please tick to continue';if(!T.waiver)ok=false;if(!ok)return toast('Please check the highlighted fields');
      const b=$('#tNext');b.disabled=true;b.textContent='Booking…';setTimeout(()=>{TRIALS.push({...T,at:new Date()});T.step=3;tRender();scrollTo(0,0)},700);return}
    T.step++;tRender();scrollTo({top:0,behavior:'smooth'})}});

/* =================== MEMBER APP =================== */
let who='leo';const ATT={};STUDENTS.forEach(s=>ATT[s.id]=[...s.att]);let paused=false;
function memRender(){const s=STUDENTS.find(x=>x.id===who),p=progOf(s.prog),n=nextOf(s.prog),att=ATT[s.id],dim=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),first=new Date(now.getFullYear(),now.getMonth(),1).getDay();
  let sd=s.id.charCodeAt(0)*977+s.id.length*31;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;const fin=(x,y)=>[[0,0],[8,0],[0,8]].some(([a,b])=>x>=a&&x<a+3&&y>=b&&y<b+3);const qr=[...Array(121)].map((_,i)=>{const x=i%11,y=Math.floor(i/11);return fin(x,y)?!(x%8===1&&y%8===1)||true:rnd()<.48}).map((b,i)=>b?`<rect x="${i%11}" y="${Math.floor(i/11)}" width="1" height="1"/>`:'').join('');
  $('#memWrap').innerHTML=`<div class="who"><span>Family account</span>${STUDENTS.map(x=>`<button class="btn ${x.id===who?'rd':'ghost dk'}" data-who="${x.id}">${x.n}</button>`).join('')}</div>
  <div class="mhero"><div><span class="pill ${paused?'gd':'ok'}">${paused?'Paused':'Active member'}</span><h2>${s.n.split(' ')[0]}'s next class</h2><p>${n?`${n.d.getTime()===today.getTime()?'Today':fmtD(n.d)} · ${m2t(n.c[1])} · ${n.c[4]}`:'No class this week'}</p>
    <div class="acts"><button class="btn rd" id="mCheck">Check in now</button><button class="btn ghost" id="mLate">Running late</button></div></div>
    <div class="qr" aria-label="Check-in code"><svg viewBox="0 0 11 11" shape-rendering="crispEdges">${qr}</svg></div></div>
  <div class="card"><h3>Attendance</h3><p class="mut" style="margin:0">${att.length} classes this month · streak ${Math.min(att.length,4)} weeks</p><div class="cal">${'<i></i>'.repeat(first).replace(/<i><\/i>/g,'<i style="visibility:hidden"></i>')}${[...Array(dim)].map((_,i)=>`<i class="${att.includes(i+1)?'y':''} ${i+1===now.getDate()?'t':''}">${i+1}</i>`).join('')}</div></div>
  <div class="card"><h3>Rank</h3><p class="mut" style="margin:0">${RANKS[s.rank]} sash · ${p.t}</p><div class="rank">${RANKS.map((r,i)=>`<i class="${i<s.rank?'y':i===s.rank?'c':''}" title="${r}"></i>`).join('')}</div><dl class="kv"><dt>Classes to next test</dt><dd>${Math.max(0,24-att.length*2)}</dd><dt>Next testing day</dt><dd>${fmtD(addD(today,23))}</dd></dl></div>
  <div class="card"><h3>Billing</h3><dl class="kv"><dt>Plan</dt><dd>Family · $150 / month</dd><dt>Autopay</dt><dd>Visa ending 4417</dd><dt>Next charge</dt><dd>${paused?'Paused':fmtD(new Date(now.getFullYear(),now.getMonth()+1,1))}</dd></dl>
    <div class="lact" style="margin-top:14px"><button class="btn rd" id="mCard">Update card</button><button class="btn ghost dk" id="mPause">${paused?'Resume':'Pause membership'}</button></div></div>
  <div class="card"><h3>Receipts</h3><ul class="list">${[0,1,2].map(i=>{const d=new Date(now.getFullYear(),now.getMonth()-i,1);return `<li><span>${d.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</span><span>$150 · <span class="pill ok">Paid</span></span></li>`}).join('')}</ul><p class="note">Sample family. Card details are never shown in full.</p></div>`;
  $$('[data-who]').forEach(b=>b.onclick=()=>{who=b.dataset.who;memRender()});
  $('#mCheck').onclick=()=>{if(!att.includes(now.getDate()))att.push(now.getDate());toast(`${s.n.split(' ')[0]} checked in. Sifu sees it on the roster (demo).`);memRender()};
  $('#mLate').onclick=()=>toast('Sent: "Running 10 minutes late" to the front desk (demo)');
  $('#mCard').onclick=()=>modal('<h3 id="mTitle">Update card</h3><p>In the live app this opens the payment provider\u2019s secure form (for example Stripe). Card numbers never touch this page.</p>');
  $('#mPause').onclick=()=>paused?(paused=false,memRender(),toast('Membership resumed')):confirmBox('Pause the membership?','Billing stops after this month and attendance holds your rank progress. Resume anytime.','Pause',()=>{paused=true;memRender();toast('Paused. Demo only.')})}

/* =================== ADMIN =================== */
const ANAV=[['today','Today',''],['members','Members','62'],['billing','Billing','3'],['trials','Free classes','5'],['reviews','Reviews','!'],['listings','Listings','!']];let aTab='today';
$('#anav').innerHTML=ANAV.map(([id,t,c])=>`<button data-a="${id}" class="${id===aTab?'on':''}">${t}${c?`<i>${c}</i>`:''}</button>`).join('');
$('#anav').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;aTab=b.dataset.a;$$('#anav button').forEach(x=>x.classList.toggle('on',x===b));admRender()});
const MEM=[['Leo R.','Kids Kung Fu','Yellow','Active','Family'],['Ana R.','Kung Fu','Blue','Active','Family'],['Maria R.','Kickboxing','White','Active','Family'],['David K.','Kung Fu','Brown','Active','Adult'],['Sam T.','Kickboxing','White','Past due','Adult'],['Mia L.','Kids Kung Fu','Orange','Active','Kids'],['Jon P.','Escrima','Green','Paused','Adult'],['Eva S.','Kids Kung Fu','White','Past due','Kids'],['Chris M.','Kung Fu','Purple','Active','Adult']];
const ROSTER={};
const PIPE={Booked:['Noah (7) · Kids','Kim · Kickboxing'],Came:['Liam (9) · Kids','Jess · Kung Fu'],Offer:['Ray · Escrima'],Joined:['Mia (6) · Kids']};
function admRender(){const A=$('#amain');const tc=CLASSES.filter(c=>c[0]===(now.getDay()||1));
  if(aTab==='today'){A.innerHTML=`<div class="ah"><div><p class="eb">${fmtD(today)}</p><h2>On the mat today</h2></div><button class="btn rd" data-trial="">New free class</button></div>
    <div class="kp"><div class="k"><small>Checked in today</small><b id="kIn">0</b></div><div class="k"><small>Free classes this week</small><b>${5+TRIALS.length}</b></div><div class="k"><small>Active members</small><b>62</b></div><div class="k"><small>Past due</small><b>3</b></div></div>
    ${tc.map((c,ci)=>`<div class="card"><h3>${m2t(c[1])} · ${c[4]}</h3><table class="tbl"><tbody>${[...MEM.filter(m=>progOf(c[3]).t.startsWith(m[1].split(' ')[0])).slice(0,4),...TRIALS.filter(t=>t.prog===c[3]).map(t=>[(t.student||t.name)+' (free class)',progOf(t.prog).t,'—','Trial'])].map((m,i)=>{const k=ci+'-'+i;return `<tr><td><b>${esc(m[0])}</b></td><td>${m[2]==='—'?'First class':m[2]+' sash'}</td><td><span class="pill ${m[3]==='Past due'?'rd':m[3]==='Trial'?'gd':'ok'}">${m[3]}</span></td><td style="text-align:right"><button class="tg" aria-pressed="${!!ROSTER[k]}" aria-label="Check in ${esc(m[0])}" data-k="${k}"></button></td></tr>`}).join('')||'<tr><td>No one booked yet</td></tr>'}</tbody></table></div>`).join('')||'<div class="card"><h3>No classes today</h3></div>'}`;
    const upd=()=>$('#kIn').textContent=Object.values(ROSTER).filter(Boolean).length;upd();$$('.tg',A).forEach(b=>b.onclick=()=>{ROSTER[b.dataset.k]=!ROSTER[b.dataset.k];b.setAttribute('aria-pressed',ROSTER[b.dataset.k]);upd()})}
  if(aTab==='members')A.innerHTML=`<div class="ah"><h2>Members</h2><span class="pill">62 active · sample list</span></div><div class="scroll"><table class="tbl"><thead><tr><th>Name</th><th>Program</th><th>Rank</th><th>Plan</th><th>Status</th></tr></thead><tbody>${MEM.map(m=>`<tr><td><b>${m[0]}</b></td><td>${m[1]}</td><td>${m[2]}</td><td>${m[4]}</td><td><span class="pill ${m[3]==='Past due'?'rd':m[3]==='Paused'?'gd':'ok'}">${m[3]}</span></td></tr>`).join('')}</tbody></table></div>`;
  if(aTab==='billing'){A.innerHTML=`<div class="ah"><h2>Billing</h2><span class="pill ok">Autopay on 59 of 62</span></div><div class="kp"><div class="k"><small>This month</small><b>$5,640</b></div><div class="k"><small>Past due</small><b>$255</b></div><div class="k"><small>Paused</small><b>2</b></div></div>
    <div class="card"><h3>Past due</h3><table class="tbl"><tbody>${[['Sam T.','$95','8 days'],['Eva S.','$85','3 days'],['Kim J.','$75','1 day']].map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]} late</td><td style="text-align:right"><button class="btn ghost dk" data-rem="${r[0]}">Text a kind reminder</button></td></tr>`).join('')}</tbody></table></div>`;
    $$('[data-rem]',A).forEach(b=>b.onclick=()=>{b.textContent='Sent ✓';b.disabled=true;toast(`Reminder with a pay link texted to ${b.dataset.rem} (demo)`)})}
  if(aTab==='trials'){TRIALS.forEach(t=>{const s=`${t.student||t.name} · ${progOf(t.prog).t.split(' ·')[0]}`;if(!Object.values(PIPE).flat().includes(s))PIPE.Booked.unshift(s)});
    A.innerHTML=`<div class="ah"><h2>Free classes</h2><span class="pill">Booked → came → offer → joined</span></div><div class="pipe">${Object.entries(PIPE).map(([k,v],i)=>`<div class="col4"><h4>${{Booked:'Booked',Came:'Came to class',Offer:'Offer sent',Joined:'Joined'}[k]}<span>${v.length}</span></h4>${v.map(x=>`<div class="tc"><b>${esc(x)}</b>${i<3?`<button class="btn ghost dk" style="min-height:34px;margin-top:8px;padding:0 10px;font-size:12px" data-mv="${k}|${esc(x)}">Move on →</button>`:''}</div>`).join('')}</div>`).join('')}</div>`;
    $$('[data-mv]',A).forEach(b=>b.onclick=()=>{const [k,x]=b.dataset.mv.split('|');const ks=Object.keys(PIPE),nk=ks[ks.indexOf(k)+1];PIPE[k]=PIPE[k].filter(y=>y!==x);PIPE[nk].push(x);admRender();toast(nk==='Offer'?'Welcome offer texted (demo)':'Moved')})}
  if(aTab==='reviews'){A.innerHTML=`<div class="ah"><h2>Reviews</h2><span class="pill rd">14 on Google · 2 this year</span></div><div class="card"><h3>Ask happy families</h3><p class="mut">Members with 10+ classes this month. One tap sends a short text with your Google review link.</p><table class="tbl"><tbody>${['Leo R. (parent Maria)','Ana R.','David K.','Mia L. (parent)','Chris M.'].map(n=>`<tr><td><b>${n}</b></td><td style="text-align:right"><button class="btn rd" data-ask="${n}">Ask for a review</button></td></tr>`).join('')}</tbody></table></div>
    <div class="card"><h3>Reply to the 1★ review</h3><p class="mut">"No one there actively wanted to talk to me…"</p><p style="background:var(--chalk);padding:12px">Thank you for telling us. You should be greeted the moment you walk in. We now meet every visitor at the door and walk them through a free class. We'd love to show you. – Sifu</p><button class="btn rd" id="rPost">Post reply</button></div>`;
    $$('[data-ask]',A).forEach(b=>b.onclick=()=>{b.textContent='Sent ✓';b.disabled=true;toast('Review request texted (demo)')});$('#rPost').onclick=e=>{e.target.textContent='Posted ✓';e.target.disabled=true}}
  if(aTab==='listings'){A.innerHTML=`<div class="ah"><h2>Listings</h2><span class="pill rd">2 unclaimed</span></div><div class="scroll"><table class="tbl"><thead><tr><th>Where</th><th>Problem</th><th></th></tr></thead><tbody>${[['Google','Unclaimed · hours show "5:07 pm" · no website'],['Yelp','Unclaimed'],['Facebook','No link to a website or booking'],['Instagram','Bio says "contact for more info", no link'],['Directories','Some list karate, BJJ or Muay Thai'],['Search','Other "Red Dragon" schools (Ajax, NY) rank above you']].map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td style="text-align:right"><button class="btn ghost dk" data-fix>Fix</button></td></tr>`).join('')}</tbody></table></div>`;
    $$('[data-fix]',A).forEach(b=>b.onclick=()=>{b.textContent='Queued ✓';b.disabled=true;toast('Added to the setup checklist (demo)')})}}

/* =================== RESEARCH =================== */
const FIND=[['No website, and other "Red Dragon" schools show up first','Searches surface Red Dragon schools in Ajax and New York. Parents can land on the wrong one.','A real site that says "The Red Dragon on Olive Ave, Fresno" up top, with address and phone.','top'],
 ['Classes and styles are unclear','Kung fu, kickboxing and escrima are spread across Facebook and directories; some list karate, BJJ or Muay Thai. One parent calls it a "karate place".','Four class scrolls with ages and pace, a class finder by age, and an FAQ "Is it karate?".','programs'],
 ['Hours are wrong or different everywhere','Google shows "5:07 pm" opening; MapQuest and social posts differ; a Tue/Thu 8 pm class runs past Google\u2019s close.','One weekly timetable with "on now", one hours table, and a listings checklist in admin.','schedule'],
 ['Unwelcoming first visit','A 1★ visitor: nobody talked to him until he asked for a pitch.','Free first class booking, a 4-step "your first class" promise, and a door greeting.','first'],
 ['Area and parking worries','Tower District "a bit rough", street parking, people living outside (2024 update).','"Park, text, we\u2019ll walk you in" with a map, a one-tap text and an inside pick-up rule for kids.','here'],
 ['No prices anywhere','Facebook just says "$". Parents call it affordable and flexible.','Clear sample plans with a family plan and drop-in, payment plans mentioned.','plans'],
 ['Billing and attendance by hand','No member login, autopay or attendance tracking.','Member app: check-in code, attendance calendar, rank progress, autopay, pause, receipts.','member'],
 ['Very few reviews, no owner replies','14 Google reviews, 2 in the last year, none answered.','Admin "ask happy families" and a calm reply to the 1★ review.','admin']];
function rsRender(){$('#rsWrap').innerHTML=`<p class="lead">Red Dragon is loved as "a second home" that is great with kids and affordable. The problems are about being found, being clear and welcoming first-timers.</p>
  <div class="kp" style="margin-bottom:24px"><div class="k"><small>Google</small><b>4.6★</b></div><div class="k"><small>Reviews</small><b>14</b></div><div class="k"><small>Facebook</small><b>94%</b></div><div class="k"><small>Website</small><b>None</b></div></div>
  ${FIND.map((f,i)=>`<div class="find"><span class="n">${String(i+1).padStart(2,'0')}</span><div><h3>${f[0]}</h3><p>${f[1]}</p></div><div class="fix"><b>In this demo</b>${f[2]}<br><button class="btn ghost dk" data-see="${f[3]}" style="min-height:38px;padding:0 14px">Show me</button></div></div>`).join('')}
  <div class="srcs"><b>Links:</b> <a href="https://www.facebook.com/p/Red-Dragon-Martial-Arts-Fresno-California-100057380983079/">Facebook</a><a href="https://www.instagram.com/reddragon_martialarts/">Instagram</a><a href="https://m.yelp.com/biz/red-dragon-martial-arts-fresno">Yelp</a><a href="https://www.google.com/maps/place/Red+Dragon+Martial+Arts/@36.7577728,-119.8099474,17z">Google Maps</a></div>`;
  $$('[data-see]').forEach(b=>b.onclick=()=>{const s=b.dataset.see;if(['member','admin'].includes(s))go(s);else{go('site');setTimeout(()=>document.getElementById(s).scrollIntoView({behavior:'smooth'}),80)}})}

/* =================== TOUR =================== */
const TOUR=[['site','#top','The ink dragon','A live brush-ink dragon follows the cursor. The headline says it plainly: kung fu for the whole family, first class free.'],
 ['site','#programs','Four clear classes','Ages, pace and the next class on every scroll. Fixes "is it karate?" confusion.'],
 ['site','#finder','Class finder','Pick an age and a goal, get the right class and its next time.'],
 ['site','#schedule','One timetable','"On now" highlight, filters, and the same hours everywhere.'],
 ['site','#here','Parking & door greeting','Text when you park and someone meets you at the door.'],
 ['trial','.bk','Free class booking','Three steps with a waiver and a text with the parking tip.'],
 ['member','.mem','Member app','Family switcher, check-in code, attendance, rank, autopay, pause.'],
 ['admin','.amain','School admin','Roster check-in, billing reminders, free-class pipeline, reviews and listings.'],
 ['research','.rs','Research','Every finding and where the demo fixes it.']];let tI=0;
const tShow=()=>{$$('.hl-on').forEach(e=>e.classList.remove('hl-on'));const [v,sel,t,x]=TOUR[tI];if(!$('#v-'+v).classList.contains('on'))go(v);
  setTimeout(()=>{const el=$(sel);if(el){el.scrollIntoView({behavior:'smooth',block:'start'});if(v==='site'&&sel!=='#top')el.classList.add('hl-on')}},120);$('#tStep').textContent=`Step ${tI+1} of ${TOUR.length}`;$('#tTitle').textContent=t;$('#tText').textContent=x;$('#tNext').textContent=tI===TOUR.length-1?'Finish':'Next →'};
$('#tourBtn').onclick=()=>{tI=0;$('#tour').hidden=false;tShow()};
$('#tNext').onclick=()=>{if(tI<TOUR.length-1){tI++;tShow()}else{$('#tour').hidden=true;$$('.hl-on').forEach(e=>e.classList.remove('hl-on'))}};
$('#tSkip').onclick=()=>{$('#tour').hidden=true;$$('.hl-on').forEach(e=>e.classList.remove('hl-on'))};

/* quick trial forms (hero pass + red bar) */
/* custom program dropdown (replaces the plain browser select) */
function makeDD(box){const id=box.dataset.for,lid=id+'L';
  box.innerHTML=`<input type="hidden" id="${id}" value=""><button type="button" class="ddb" aria-haspopup="listbox" aria-expanded="false" aria-controls="${lid}"><span class="ddv">Choose a program</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><ul class="ddl" id="${lid}" role="listbox" tabindex="-1" aria-label="Program">${PROGRAMS.map(p=>`<li role="option" aria-selected="false" data-v="${p.id}"><span class="ddd" style="background:${({kids:'#f2c230',kungfu:'#1f4fd1',kick:'#e0241b',escrima:'#15151a'})[p.id]}"></span><b>${p.t}</b><small>${p.chips[0]}</small></li>`).join('')}</ul>`;
  const b=box.querySelector('.ddb'),l=box.querySelector('.ddl'),inp=box.querySelector('input'),opts=[...l.children];let act=0;
  const open=o=>{box.classList.toggle('open',o);b.setAttribute('aria-expanded',o);if(o){act=Math.max(0,opts.findIndex(x=>x.dataset.v===inp.value));hi();l.focus()}};
  const hi=()=>opts.forEach((x,i)=>x.classList.toggle('act',i===act));
  const pick=i=>{const x=opts[i];inp.value=x.dataset.v;opts.forEach(o=>o.setAttribute('aria-selected',o===x));box.querySelector('.ddv').innerHTML=`<span class="ddd" style="background:${x.querySelector('.ddd').style.background}"></span>${x.querySelector('b').textContent} <small>${x.querySelector('small').textContent}</small>`;box.classList.add('has');open(false);b.focus()};
  b.onclick=()=>open(!box.classList.contains('open'));
  opts.forEach((x,i)=>{x.onclick=()=>pick(i);x.onmousemove=()=>{act=i;hi()}});
  l.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){act=(act+1)%opts.length;hi();e.preventDefault()}else if(e.key==='ArrowUp'){act=(act-1+opts.length)%opts.length;hi();e.preventDefault()}else if(e.key==='Enter'||e.key===' '){pick(act);e.preventDefault()}else if(e.key==='Escape'||e.key==='Tab'){open(false);b.focus()}});
  b.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){open(true);e.preventDefault()}});
  document.addEventListener('click',e=>{if(!box.contains(e.target))open(false)});}
$$('.dd').forEach(makeDD);
[['qForm','qName','qPhone','qProg']].forEach(([f,n,ph,pr])=>{$('#'+f).onsubmit=e=>{e.preventDefault();const P=$('#'+ph).value;if(P&&!phoneOk(P)){$('#'+ph).classList.add('bad');$('#'+ph).setAttribute('aria-invalid','true');return toast('Enter a 10-digit mobile, or leave it for the next step')}startTrial({prog:$('#'+pr).value||null,name:$('#'+n).value.trim(),phone:P})}});
$('#playBtn').onclick=()=>modal('<h3 id="mTitle">Class video</h3><p>In the live site this plays a one-minute clip of a real Red Dragon kids class, filmed on a phone. Demo placeholder.</p>');
/* hero photo drifts with the cursor */
(()=>{const card=$('.hcard'),img=$('.hbg');if(!card||!img||calm)return;img.style.transform='scale(1.06)';
card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;img.style.transform=`scale(1.06) translate(${-x*14}px,${-y*10}px)`},{passive:true});
card.addEventListener('pointerleave',()=>img.style.transform='scale(1.06)')})();
watch();const h0=location.hash.slice(1);if(VIEWS.includes(h0)&&h0!=='site')show(h0);onScroll();
}
