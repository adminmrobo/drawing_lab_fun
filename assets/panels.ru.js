/* 구조 먼저 그리기 연구실 · 웃음 편 — 실험 패널 모음 (외부 라이브러리 없음) */
(function(){
'use strict';

/* ---- js_common.js ---- */
var NS='http://www.w3.org/2000/svg';
var C={teal:'#0f8f84',orange:'#e8731a',navy:'#1e2f6e',blue:'#2458d6',green:'#13733a',red:'#c9302c',purple:'#6b4fb0',grid:'#e3e8ee',muted:'#5b6874',ink:'#16212b'};
var KFONT='"IBM Plex Sans KR","Malgun Gothic","Noto Sans KR",sans-serif';
var RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var P={};

/* ---------- 공용 도구 ---------- */
function el(tag,a,parent){var e=document.createElementNS(NS,tag);for(var k in a){if(a[k]!=null)e.setAttribute(k,a[k]);}if(parent)parent.appendChild(e);return e;}
function ktxt(p,x,y,s,a){a=a||{};var t=el('text',{x:x,y:y,'font-size':a.size||13,fill:a.fill||C.muted,'font-family':KFONT,'text-anchor':a.anchor||'start','font-weight':a.weight||'normal'},p);t.textContent=s;return t;}
function svgOf(h,W,H,label){h.innerHTML='';return el('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Экспериментальная картинка: '+(label||noteOf(h))},h);}
function noteOf(h){var n=h.parentNode&&h.parentNode.querySelector('.ph small');return n?n.textContent:'';}
function canvasOf(h,W,H,mw){h.innerHTML='';var c=document.createElement('canvas');c.width=W;c.height=H;c.style.width='100%';c.style.maxWidth=(mw||W*1.2)+'px';c.style.margin='0 auto';c.style.height='auto';c.style.display='block';c.style.borderRadius='10px';c.setAttribute('role','img');c.setAttribute('aria-label','Экспериментальная картинка: '+noteOf(h));h.appendChild(c);return c;}
function out(h){return h.parentNode.querySelector('.readout');}
function ctl(h){return h.parentNode.querySelector('.ctrl');}
function f2(v,d){d=d==null?2:d;if(d===0)return String(Math.round(v));var m=Math.pow(10,d);var s=(Math.round(v*m)/m).toFixed(d);s=s.replace(/\.?0+$/,'');if(s==='-0')s='0';return s;}
function num(v,d){return v<0?'−'+f2(-v,d):f2(v,d);}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function lerp(a,b,t){return a+(b-a)*t;}
function hex(c){c=c.replace('#','');return[parseInt(c.substr(0,2),16),parseInt(c.substr(2,2),16),parseInt(c.substr(4,2),16)];}
function rgb(a){return 'rgb('+a.map(function(v){return Math.round(clamp(v,0,255));}).join(',')+')';}
function mix(c1,c2,t){var a=hex(c1),b=hex(c2);return rgb([lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]);}
function shade(c,k){var a=hex(c);return rgb([a[0]*k,a[1]*k,a[2]*k]);}
function rad(d){return d*Math.PI/180;}
function seg(h,sel,cb){var bs=ctl(h).querySelectorAll(sel);bs.forEach(function(b){b.addEventListener('click',function(){bs.forEach(function(x){x.classList.remove('on');});b.classList.add('on');cb(b);});});}
function rng(seed){var s=seed>>>0||1;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function onIn(inp,f){inp.addEventListener('input',f);}
function svgPt(s,e){var m=s.getScreenCTM().inverse();var q=s.createSVGPoint();q.x=e.clientX;q.y=e.clientY;return q.matrixTransform(m);}

function board(el_,items){el_.innerHTML=items.map(function(it){return '<div class="'+(it[2]?'good':'bad')+'"><span>'+it[0]+'</span><b>'+it[1]+'</b></div>';}).join('');}
function say(el_,lines){el_.innerHTML=lines.map(function(l){return '<div class="line"><img src="../assets/chars/'+l[0]+'_'+l[1]+'.webp" alt="" width="48" height="48"><div class="bub"><b>'+l[2]+'</b>'+l[3]+'</div></div>';}).join('');}
function missions(el_,state,touched){el_.querySelectorAll('li').forEach(function(li,i){if(touched&&state[i])li.classList.add('done');});}
var DONE={};
function pick(h,sel){return ctl(h).querySelector(sel);}
function rv(h,name){var e=pick(h,'[name='+name+']');return e?(e.type==='checkbox'?e.checked:+e.value):null;}
function allIn(h,f){ctl(h).querySelectorAll('input,select').forEach(function(i){i.addEventListener(i.tagName==='SELECT'||i.type==='checkbox'?'change':'input',f);});}
function bg(s,W,H){el('rect',{x:0,y:0,width:W,height:H,fill:'#fbfcfd'},s);}
function seg2(h,cb){var bs=ctl(h).querySelectorAll('button[data-v]');bs.forEach(function(b){b.addEventListener('click',function(){bs.forEach(function(x){x.classList.remove('on');});b.classList.add('on');cb(b.dataset.v);});});}
function verdict(ok,txt){return '<span style="color:'+(ok?C.green:C.red)+';font-weight:700">'+(ok?'✔ ':'⚠ ')+txt+'</span>';}

/* ---- js_draw.js ---- */
/* ===================== 공용 그리기 도구: SD 캐릭터·재생 ===================== */
var SK='#F8E3D3',INK='#2a2230';
var HAIR={haru:['#f2a0b8','#2b3a7a'],moa:['#d8c09a','#ffffff'],sia:['#2c2c36','#2c2c36'],doc:['#3a3a44','#f2f2f2'],gen:['#9aa5b1','#9aa5b1']};
function circ(s,x,y,r,a){a=a||{};return el('circle',{cx:x,cy:y,r:r,fill:a.fill||'none',stroke:a.stroke||INK,'stroke-width':a.w==null?2.2:a.w,opacity:a.op==null?null:a.op,'stroke-dasharray':a.dash||null},s);}
function pathD(s,d,a){a=a||{};return el('path',{d:d,fill:a.fill||'none',stroke:a.stroke||INK,'stroke-width':a.w==null?2.2:a.w,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':a.dash||null,opacity:a.op==null?null:a.op},s);}
function ell(s,x,y,rx,ry,a){a=a||{};return el('ellipse',{cx:x,cy:y,rx:rx,ry:ry,fill:a.fill||'none',stroke:a.stroke||INK,'stroke-width':a.w==null?2:a.w,opacity:a.op==null?null:a.op},s);}
/* SD 머리. o: who, cx, cy, r, eye(배율), mouth(배율), mood('calm','surp','hot','blank','smile'), noFace */
function sdHead(s,o){var cx=o.cx,cy=o.cy,r=o.r,who=o.who||'haru',hc=HAIR[who]||HAIR.gen,g=el('g',{},s);
  circ(g,cx,cy,r,{fill:SK,w:2.4});
  /* 머리카락 덮개 */
  pathD(g,'M'+(cx-r*1.02)+','+(cy+r*0.15)+' C'+(cx-r*1.1)+','+(cy-r*1.25)+' '+(cx+r*1.1)+','+(cy-r*1.25)+' '+(cx+r*1.02)+','+(cy+r*0.15)+' Q'+(cx+r*0.6)+','+(cy-r*0.55)+' '+(cx+r*0.1)+','+(cy-r*0.42)+' Q'+(cx-r*0.4)+','+(cy-r*0.6)+' '+(cx-r*1.02)+','+(cy+r*0.15)+'Z',{fill:hc[0],w:2.2});
  if(who==='haru'){circ(g,cx-r*0.62,cy-r*0.92,r*0.26,{fill:hc[0]});circ(g,cx+r*0.62,cy-r*0.92,r*0.26,{fill:hc[0]});pathD(g,'M'+cx+','+(cy-r*0.98)+' L'+(cx+r*0.04)+','+(cy-r*0.45),{stroke:hc[1],w:Math.max(3,r*0.09)});}
  if(who==='moa'){pathD(g,'M'+(cx-r*0.85)+','+(cy-r*0.55)+' Q'+cx+','+(cy-r*1.2)+' '+(cx+r*0.85)+','+(cy-r*0.55),{stroke:'#fff',w:Math.max(4,r*0.12)});pathD(g,'M'+(cx-r*0.85)+','+(cy-r*0.55)+' Q'+cx+','+(cy-r*1.2)+' '+(cx+r*0.85)+','+(cy-r*0.55),{stroke:'#c9b79a',w:1});
    /* 리본: 인물의 왼쪽 귀 = 화면 오른쪽 */var bx=cx+r*0.95,by=cy-r*0.15;pathD(g,'M'+bx+','+by+' l'+(r*0.2)+','+(-r*0.14)+' l0,'+(r*0.28)+'Z M'+bx+','+by+' l'+(-r*0.2)+','+(-r*0.14)+' l0,'+(r*0.28)+'Z',{fill:'#fff',w:1.6});}
  if(who==='doc'){pathD(g,'M'+(cx-r*0.1)+','+(cy-r*0.95)+' L'+(cx+r*0.15)+','+(cy-r*0.45),{stroke:hc[1],w:Math.max(3,r*0.1)});}
  if(o.noFace)return g;
  var es=(o.eye||1),ms=(o.mouth||1),ey=cy+r*0.12,ex=r*0.38,er=r*0.14*es,mood=o.mood||'calm';
  if(mood==='blank'){pathD(g,'M'+(cx-ex-er)+','+ey+' h'+(2*er),{w:2.6});pathD(g,'M'+(cx+ex-er)+','+ey+' h'+(2*er),{w:2.6});circ(g,cx,cy+r*0.52,1.8,{fill:INK});}
  else{[-1,1].forEach(function(sd){ell(g,cx+sd*ex,ey,er*0.85,er*1.1,{fill:'#fff',w:2});ell(g,cx+sd*ex,ey+er*0.1,er*0.5,er*0.7,{fill:who==='moa'?'#c88a2a':who==='sia'?'#6c6f80':who==='doc'?'#3c3c46':'#3a64c8',w:0});circ(g,cx+sd*ex-er*0.2,ey-er*0.25,Math.max(1.2,er*0.18),{fill:'#fff',w:0});});
    var my=cy+r*0.55,mw=r*0.16*ms;
    if(mood==='surp'||mood==='hot')ell(g,cx,my,mw*0.75,mw*(mood==='hot'?0.9:1),{fill:'#b8464f',w:2});
    else if(mood==='smile')pathD(g,'M'+(cx-mw)+','+my+' Q'+cx+','+(my+mw*0.9)+' '+(cx+mw)+','+my,{w:2.2});
    else pathD(g,'M'+(cx-mw*0.6)+','+my+' h'+(mw*1.2),{w:2.2});}
  if(who==='doc'){[-1,1].forEach(function(sd){el('rect',{x:cx+sd*ex-er*1.25,y:ey-er*1.1,width:er*2.5,height:er*2.1,rx:3,fill:'none',stroke:'#1aa39a','stroke-width':2.4},g);});pathD(g,'M'+(cx-ex+er*1.25)+','+ey+' H'+(cx+ex-er*1.25),{stroke:'#1aa39a',w:2});}
  return g;}
/* 몸통: 키 H, 머리 높이 hh, 발 y=foot */
function sdBody(s,cx,foot,H,hh,col,squat){squat=squat||0;var g=el('g',{},s);var bodyH=(H-hh)*(1-squat*0.35);var top=foot-bodyH,w=Math.max(hh*0.55,H*0.13);
  var legH=bodyH*0.45,torso=bodyH-legH;
  pathD(g,'M'+(cx-w*0.5)+','+(top+torso)+' L'+(cx-w*0.45-squat*w*0.4)+','+(foot-legH*0.5)+' L'+(cx-w*0.3)+','+foot,{w:Math.max(3,w*0.22),stroke:'#4b4f5c'});
  pathD(g,'M'+(cx+w*0.5)+','+(top+torso)+' L'+(cx+w*0.45+squat*w*0.4)+','+(foot-legH*0.5)+' L'+(cx+w*0.3)+','+foot,{w:Math.max(3,w*0.22),stroke:'#4b4f5c'});
  el('rect',{x:cx-w*0.6,y:top,width:w*1.2,height:torso+2,rx:Math.min(14,w*0.3),fill:col||'#c8c0e8',stroke:INK,'stroke-width':2},g);
  return {g:g,top:top};}
/* 애니메이션 재생기: dur(초), f(t 0~1) 매 프레임 호출 */
function player(h,dur,f){var raf=0;function stop(){if(raf)cancelAnimationFrame(raf);raf=0;}
  return function(){stop();if(RM){f(1);return;}var t0=null;function step(ts){if(t0==null)t0=ts;var t=(ts-t0)/1000/dur;if(t>=1){f(1);raf=0;return;}f(t);raf=requestAnimationFrame(step);}raf=requestAnimationFrame(step);};}
function btn(h,act){return ctl(h).querySelector('[data-act='+act+']');}
function filmbox(s,x,y,w,hgt,on){return el('rect',{x:x,y:y,width:w,height:hgt,rx:6,fill:on?'#fff4e8':'#fff',stroke:on?C.orange:'#d0d6de','stroke-width':on?2:1},s);}

/* ---- js_p0.js ---- */
/* ===================== 프롤로그: 위상 전환기 ===================== */
/* [그림, 위상, 고정값이 남았나, 설명] — 사이트에 실제로 들어간 그림만 */
var PHASEIMG={
  haru:[['ph_lineup_haru','Четыре фазы: пиксель, SD, аниме, полуреализм',true,'Во всех четырёх позах: 2 заколки, тёмно-синяя прядь на чёлке, лавандовое худи'],['cover_01','Фаза пикселей',true,'Большой шлем в руках, но два пучка и тёмно-синяя полоска остались прежними'],['p1_haru_sd_compare','Фаза аниме + фаза SD',true,'На одной картинке 7 голов и SD вместе. У обоих по два пучка'],['p1_haru_exag_eyes','Фаза SD (верхняя часть тела)',true,'Даже при преувеличенном лице тёмно-синяя прядь на чёлке остаётся'],['d1_haru_hot','Фаза аниме (верхняя часть тела)',true,'Даже с высунутым языком лавандовый капюшон и пучок остаются прежними'],['p4_comic_cake','Фаза SD (4 кадра)',true,'Все четыре кадра — один и тот же день Haru']],
  sia:[['ph_lineup_sia','Четыре фазы: пиксель, SD, аниме, полуреализм',true,'Во всех четырёх позах — чёрные волосы без украшений и серебряные серьги'],['cover_03','Фаза пикселей',true,'Чёрные прямые волосы и костюм горничной сохранены'],['p3_sia_jump_keys','Фаза SD',true,'Во всех четырёх позах — чёрные волосы без украшений'],['f3_fail','Фаза аниме (7 голов)',true,'Даже после того как наступил на банан, серебряные серьги на месте'],['d2_sia_lookup','Фаза SD',true,'Даже при запрокинутой голове чёрные волосы и костюм горничной остаются'],['p4_comic_three','Фаза SD (3 кадра)',true,'Во всех трёх сценах одна и та же Sia']],
  moa:[['ph_lineup_moa','Четыре фазы: пиксель, SD, аниме, полуреализм',true,'На всех четырёх изображениях с подносом — белая оборка на ободке и бант'],['ph_collapse','Распад фазы (в отражении)',false,'Моа в зеркале — светлые волосы и зелёные глаза: постоянные признаки изменились, это другой человек'],['cover_02','Фаза пикселей',true,'Белая оборка на ободке и бант остаются прежними'],['p2_moa_lookup_styles','Полуреализм + аниме + фаза SD',true,'Три смены на одной картинке, но ободок и бант остались прежними'],['p2_moa_deadpan','Фаза SD',true,'Даже облитая краской, лента остаётся над левым ухом'],['d4_lab_zoomout','Фаза аниме',true,'Моа одна и та же и крупным планом, и при отдалении'],['f8_fail','Распад фазы',false,'Изменились цвет волос и глаз — стал другим человеком']],
  doc:[['ph_lineup_doc','Четыре фазы: пиксель, SD, аниме, полуреализм',true,'Во всех четырёх позах — белая прядь на чёлке, густые брови, бирюзовые очки'],['ph_collapse','Распад фазы (в отражении)',false,'Доктор в зеркале — каштановые волосы и круглые очки: другой человек'],['cover_06','Фаза пикселей',true,'Белая прядь чёлки и бирюзовые очки остаются прежними'],['p3_doctor_bounce_keys','Фаза SD',true,'Даже после удара мячом густые брови остаются'],['d5_doctor_sticker','Фаза стикера',true,'Даже с белой обводкой очки и брови остаются прежними'],['p6_f7_fixed','Фаза SD (3 кадра)',true,'Даже когда очки отлетели, это снова тот же доктор'],['p5_lab_reaction_sheet_b','Распад фазы',false,'Каштановые волосы и чёрные очки — стал другим человеком']]};
var WHO0={haru:'Хару',sia:'Sia',moa:'Моа',doc:'Доктор'};
P.p0_phase=function(h){var root=document.body.getAttribute('data-root')||'',last={},n=0;
  function show(i){var who=pick(h,'[name=who]').value,L=PHASEIMG[who],it=L[i];last[who]=i;
    h.innerHTML='<figure class="art" style="margin:0"><img src="'+root+'assets/img/'+it[0]+'.webp" alt="'+WHO0[who]+' — '+it[1]+'" loading="lazy" style="width:100%;border-radius:8px"></figure>';
    out(h).innerHTML='Переход '+n+'раз · '+WHO0[who]+' → <b>'+it[1]+'</b> · '+verdict(it[2],(it[2]?'Постоянные признаки сохранились — тот же человек: ':'Постоянные признаки пропали — ')+it[3]);}
  function zap(){var who=pick(h,'[name=who]').value,L=PHASEIMG[who],i;do{i=Math.floor(Math.random()*L.length);}while(L.length>1&&i===last[who]);n++;show(i);}
  pick(h,'[name=who]').addEventListener('change',function(){show(0);});
  ctl(h).querySelector('[data-act=zap]').addEventListener('click',zap);show(0);};

/* ---- js_p1.js ---- */
/* ===================== 1부 과장과 데포르메(하루) ===================== */
var GAPSCN=['Хару идёт с кофе (обычная повседневность)','Чашка слегка покачивается','Капля кофе брызгает','Хару пошатывается, но держится','Чашка выскальзывает из руки','Чашка улетает и переворачивается, оказываясь на пучке волос над головой','Кофе взлетает до потолка','Пол лаборатории превращается в кофейное море','AbaBot поскальзывается на пролитом кофе и катится','Звучит пожарная тревога','Лаборатория взрывается'];
function laugh(d,c){return c/10*d*(10-d)/2.5;}
P.p1_gap=function(h){var W=520,H=300;
  function draw(){var d=rv(h,'d'),c=rv(h,'c');var s=svgOf(h,W,H);bg(s,W,H);var x0=60,x1=480,y0=250,y1=40;
    el('line',{x1:x0,y1:y0,x2:x1,y2:y0,stroke:'#b8c2cc'},s);el('line',{x1:x0,y1:y0,x2:x0,y2:y1,stroke:'#b8c2cc'},s);
    el('rect',{x:x0+(x1-x0)*0.3,y:y1,width:(x1-x0)*0.4,height:y0-y1,fill:'rgba(15,143,132,.07)'},s);
    ktxt(s,(x0+x1)/2,y1+14,'Зона смеха',{size:12,fill:C.teal,anchor:'middle'});
    var pts=[],pts10=[];for(var i=0;i<=50;i++){var dd=i/5;pts.push((x0+(x1-x0)*dd/10).toFixed(1)+','+(y0-(y0-y1)*laugh(dd,c)/10).toFixed(1));pts10.push((x0+(x1-x0)*dd/10).toFixed(1)+','+(y0-(y0-y1)*laugh(dd,10)/10).toFixed(1));}
    el('polyline',{points:pts10.join(' '),fill:'none',stroke:'#d0d6de','stroke-dasharray':'4 4','stroke-width':1.5},s);
    el('polyline',{points:pts.join(' '),fill:'none',stroke:C.orange,'stroke-width':3},s);
    var sc=laugh(d,c),px=x0+(x1-x0)*d/10,py=y0-(y0-y1)*sc/10;el('circle',{cx:px,cy:py,r:8,fill:C.orange,stroke:'#fff','stroke-width':2},s);
    for(var k=0;k<=10;k+=2){ktxt(s,x0+(x1-x0)*k/10,y0+18,String(k),{size:12,anchor:'middle'});}
    ktxt(s,(x0+x1)/2,y0+38,'Несоответствие',{size:12.5,anchor:'middle'});ktxt(s,x0-8,y1+4,'10 баллов',{size:12,anchor:'end'});ktxt(s,x0-8,y0,'0',{size:12,anchor:'end'});
    var zone=d<=2?'Скука — выглядит как обычный день':d>=8?'Удивление · происшествие — сначала испуг, потом смех':'Зона смеха';
    out(h).innerHTML='Ожидание: Haru осторожно несёт кофе → результат: <b>'+GAPSCN[d]+'</b><br>Оценка смешного = '+c+' ÷ 10 × '+d+' × '+(10-d)+' ÷ 2.5 = <b>'+f2(sc,1)+'точка</b> · '+verdict(d>=3&&d<=7&&c>=7,zone+(c<7?' · низкая узнаваемость снижает оценку':''));}
  allIn(h,draw);draw();};
function headZone(n){return n<=3?['Комедийная стилистика (SD)',true]:n<=5?['Промежуточная зона — милота и стиль легко теряются',false]:['Серьёзная манера рисовки',true];}
function figureN(s,cx,n,top,H,who,col){var hh=H/n,foot=top+H;var b=sdBody(s,cx,foot,H,hh,col);sdHead(s,{who:who,cx:cx,cy:top+hh*0.5,r:hh*0.5,mood:'calm'});return hh;}
P.p1_heads=function(h){var W=520,H=430;
  function draw(){var n=rv(h,'n');var s=svgOf(h,W,H);bg(s,W,H);var top=30,TH=360;
    for(var i=0;i<=Math.ceil(n);i++){var y=top+TH/n*i;if(y>top+TH+0.1)break;el('line',{x1:70,y1:y,x2:450,y2:y,stroke:'#e3e8ee','stroke-dasharray':'3 4'},s);if(i<n)ktxt(s,62,y+TH/n/2+4,String(i+1),{size:12,anchor:'end',fill:C.teal});}
    el('line',{x1:470,y1:top,x2:470,y2:top+TH,stroke:C.navy,'stroke-width':2},s);ktxt(s,476,top+TH/2,'Рост 360',{size:12,fill:C.navy});
    var hh=figureN(s,260,n,top,TH,'haru','#c8c0e8');var z=headZone(n);
    out(h).innerHTML='Высота головы = 360 ÷ '+f2(n,1)+' = <b>'+f2(hh,1)+'</b> (1/'+f2(n,1)+') · '+verdict(z[1],z[0]);}
  allIn(h,draw);draw();};
function focusOf(k,all){return all?1/3:k/(k+2);}
P.p1_exag=function(h){var W=520,H=360;
  function draw(){var part=pick(h,'[name=part]').value,k=rv(h,'k'),all=rv(h,'all');var s=svgOf(h,W,H);bg(s,W,H);
    var ke=all||part==='eye'?k:1,km=all||part==='mouth'?k:1,ks=all||part==='sweat'?k:1;
    var r=all?Math.min(150,110*(1+(k-1)*0.15)):110;
    sdHead(s,{who:'haru',cx:250,cy:200,r:r,eye:ke,mouth:km,mood:km>1.05?'hot':ke>1.05?'surp':'calm'});
    var dx=250+r*0.95,dy=200-r*0.55,ds=14*ks;pathD(s,'M'+dx+','+(dy-ds*1.4)+' Q'+(dx+ds)+','+dy+' '+dx+','+(dy+ds*0.6)+' Q'+(dx-ds)+','+dy+' '+dx+','+(dy-ds*1.4)+'Z',{fill:'#bfe3ff',stroke:'#3a7bd5',w:2});
    if(all){for(var i=0;i<6;i++){var a=i/6*Math.PI*2;pathD(s,'M'+(250+Math.cos(a)*(r+18))+','+(200+Math.sin(a)*(r+18))+' l'+(Math.cos(a)*16)+','+(Math.sin(a)*16),{stroke:'#e0a020',w:3});}}
    var fo=focusOf(k,all);var nm={eye:'Глаза',mouth:'Рот',sweat:'Капля пота'}[part];
    out(h).innerHTML=(all?'Все части '+f2(k,1)+'увеличено в раза → концентрация = '+f2(k,1)+' ÷ ('+f2(k,1)+' × 3) ≈ <b>0.33</b>':nm+'тыс. '+f2(k,1)+'раза → концентрация = '+f2(k,1)+' ÷ ('+f2(k,1)+' + 2) = <b>'+f2(fo,2)+'</b>')+' · '+
      verdict(!all&&k>=1.5&&k<=2.5,all?'Преувеличение везде — непонятно, куда смотреть':k<1.5?'Преувеличение слабое':k>2.5?'Форма начинает ломаться':'Взгляд сосредоточивается в одной точке');}
  allIn(h,draw);draw();};
var SYMN={sweat:'Растерянность',vein:'Раздражение',gloom:'Уныние',spark:'Восторг',q:'Недоумение'};
function symRead(on){var k=Object.keys(SYMN).filter(function(x){return on[x];});
  if(!k.length)return ['Нет знаков — читается только по выражению лица, в уменьшенном виде эмоции размыты',false];
  if(k.length>2)return ['Эмоции сталкиваются — знак '+k.length+'Две собаки выражают разные эмоции',false];
  if(k.length===1)return [SYMN[k[0]]+' читается отчётливо',true];
  var j=k.sort().join('+');var M={'gloom+sweat':'"Всё пропало…" (растерянность + тоска)','q+sweat':'Растерянное недоумение','sweat+vein':'Раздражённое смущение','gloom+q':'Пустая тоска','q+vein':'"Что?!" раздражение','gloom+vein':'Кипящая тоска','q+spark':'Удивление'};
  if(M[j])return [M[j]+'воспринимается как',true];return ['Противоположные эмоции вместе — чтение занимает много времени ('+k.map(function(x){return SYMN[x];}).join(' + ')+')',false];}
P.p1_sym=function(h){var W=520,H=340;
  function draw(){var on={};Object.keys(SYMN).forEach(function(x){on[x]=rv(h,x);});var s=svgOf(h,W,H);bg(s,W,H);var cx=250,cy=190,r=105;
    sdHead(s,{who:'haru',cx:cx,cy:cy,r:r,mood:on.spark?'smile':'calm'});
    if(on.sweat){var dx=cx+r*1.0,dy=cy-r*0.6;pathD(s,'M'+dx+','+(dy-22)+' Q'+(dx+15)+','+dy+' '+dx+','+(dy+9)+' Q'+(dx-15)+','+dy+' '+dx+','+(dy-22)+'Z',{fill:'#bfe3ff',stroke:'#3a7bd5',w:2});}
    if(on.vein){var vx=cx-r*0.95,vy=cy-r*0.95;['M-14,-4 Q-4,-4 -4,-14','M4,-14 Q4,-4 14,-4','M14,4 Q4,4 4,14','M-4,14 Q-4,4 -14,4'].forEach(function(d){el('path',{d:d,transform:'translate('+vx+','+vy+')',fill:'none',stroke:C.red,'stroke-width':3.2,'stroke-linecap':'round'},s);});}
    if(on.gloom){for(var i=0;i<5;i++)pathD(s,'M'+(cx-r*0.6+i*r*0.3)+','+(cy-r*1.35)+' v'+(r*0.55),{stroke:'#6b4fb0',w:2.4,op:0.7});}
    if(on.spark){[[cx-r*1.25,cy-r*0.3],[cx+r*1.3,cy+r*0.1],[cx-r*1.0,cy+r*0.8]].forEach(function(p){pathD(s,'M'+p[0]+','+(p[1]-12)+' L'+(p[0]+3)+','+(p[1]-3)+' L'+(p[0]+12)+','+p[1]+' L'+(p[0]+3)+','+(p[1]+3)+' L'+p[0]+','+(p[1]+12)+' L'+(p[0]-3)+','+(p[1]+3)+' L'+(p[0]-12)+','+p[1]+' L'+(p[0]-3)+','+(p[1]-3)+'Z',{fill:'#ffd84a',stroke:'#c99a00',w:1.4});});}
    if(on.q)ktxt(s,cx+r*1.05,cy-r*1.0,'?',{size:44,fill:C.navy,weight:'bold'});
    var rd=symRead(on);out(h).innerHTML='Воспринимаемая эмоция: '+verdict(rd[1],rd[0]);}
  allIn(h,draw);draw();};

/* ---- js_p2.js ---- */
/* ===================== 2부 리액션과 올려다보기(모아) ===================== */
/* 올려다보는 머리: 구 + ∩ 눈선 + 턱. st 0(실사)~1(동그라미), a 고개 든 각도 */
function lookupHead(s,o){var cx=o.cx,cy=o.cy,R=o.R,a=o.a==null?30:o.a,st=o.st||0,who=o.who||'moa',g=el('g',{},s),hc=HAIR[who];
  var bend=R*Math.sin(rad(a))*0.55,y0=cy+R*0.18;var jaw=R*0.55*(1-st);
  /* 목 */pathD(g,'M'+(cx-R*0.28)+','+(cy+R*0.75)+' L'+(cx-R*0.3)+','+(cy+R*1.5)+' M'+(cx+R*0.28)+','+(cy+R*0.75)+' L'+(cx+R*0.3)+','+(cy+R*1.5),{w:2});
  /* 턱 방패(아래에서 본 밑면) */
  if(jaw>2){pathD(g,'M'+(cx-R*0.92)+','+(cy+R*0.25)+' Q'+(cx-R*0.75)+','+(cy+R*0.75+jaw*0.6)+' '+cx+','+(cy+R*0.85+jaw)+' Q'+(cx+R*0.75)+','+(cy+R*0.75+jaw*0.6)+' '+(cx+R*0.92)+','+(cy+R*0.25),{fill:SK,w:2.2});
    pathD(g,'M'+(cx-R*0.55)+','+(cy+R*0.72+jaw*0.4)+' Q'+cx+','+(cy+R*0.95+jaw*0.7)+' '+(cx+R*0.55)+','+(cy+R*0.72+jaw*0.4),{fill:'rgba(201,140,120,.25)',w:0});}
  circ(g,cx,cy,R,{fill:SK,w:2.4});
  pathD(g,'M'+(cx-R*1.02)+','+(cy-R*0.05)+' C'+(cx-R*1.05)+','+(cy-R*1.3)+' '+(cx+R*1.05)+','+(cy-R*1.3)+' '+(cx+R*1.02)+','+(cy-R*0.05)+' Q'+(cx+R*0.5)+','+(cy-R*0.75)+' '+cx+','+(cy-R*0.62)+' Q'+(cx-R*0.5)+','+(cy-R*0.75)+' '+(cx-R*1.02)+','+(cy-R*0.05)+'Z',{fill:hc[0],w:2});
  if(who==='moa'){var bx=cx+R*0.98,by=cy-R*0.25;pathD(g,'M'+bx+','+by+' l'+(R*0.18)+','+(-R*0.13)+' l0,'+(R*0.26)+'Z M'+bx+','+by+' l'+(-R*0.18)+','+(-R*0.13)+' l0,'+(R*0.26)+'Z',{fill:'#fff',w:1.6});}
  /* 귀: 눈선 양 끝 */var ey=y0;[-1,1].forEach(function(sd){ell(g,cx+sd*R*0.98,ey+R*0.08,R*0.1,R*0.16,{fill:SK,w:2});});
  /* 눈 */var es=lerp(0.55,1.7,st),er=R*0.11*es;[-1,1].forEach(function(sd){var t=0.42,x=cx+sd*R*t,y=y0-bend*Math.sqrt(1-t*t);
    if(st>0.85){circ(g,x,y,Math.max(2.5,er*0.45),{fill:INK,w:0});}else{ell(g,x,y,er,er*0.75,{fill:'#fff',w:1.8});circ(g,x,y,er*0.5,{fill:'#c88a2a',w:0});}});
  /* 코·입 */if(st<0.6){pathD(g,'M'+(cx-R*0.06)+','+(y0-bend*0.6+R*0.28)+' q'+(R*0.06)+','+(R*0.05)+' '+(R*0.12)+',0',{w:1.6,op:1-st});}
  pathD(g,'M'+(cx-R*0.12)+','+(y0-bend*0.45+R*0.5)+' h'+(R*0.24),{w:2});
  if(o.guide){var pts=[];for(var i=0;i<=24;i++){var th=Math.PI*i/24;pts.push((cx+R*Math.cos(th)).toFixed(1)+','+(y0-bend*Math.sin(th)).toFixed(1));}
    el('polyline',{points:pts.join(' '),fill:'none',stroke:'#e0337f','stroke-width':2,'stroke-dasharray':'6 4'},g);
    pathD(g,'M'+cx+','+(cy-R)+' Q'+(cx)+','+(cy)+' '+cx+','+(cy+R*0.85+jaw),{stroke:'#e0337f',w:1.6,dash:'4 4'});}
  return {bend:bend};}
P.p2_style=function(h){var W=520,H=380;
  function draw(){var st=rv(h,'st')/100,gd=rv(h,'guide');var s=svgOf(h,W,H);bg(s,W,H);lookupHead(s,{cx:260,cy:175,R:105,a:30,st:st,guide:gd});
    var nm=st<0.33?'Ближе к реализму':st<0.7?'Аниме-стиль':'Круглая стилистика';
    out(h).innerHTML='Стиль рисовки: <b>'+nm+'</b> · изменилось: размер глаз '+f2(lerp(0.55,1.7,st),2)+'раза, длина подбородка '+f2(1-st,2)+'раза · '+verdict(true,'Что сохранено: наклон головы 30°, линия глаз ∩, уши ниже глаз');}
  allIn(h,draw);draw();};
P.p2_tilt=function(h){var W=520,H=380;
  function draw(){var a=rv(h,'a');var s=svgOf(h,W,H);bg(s,W,H);var cx=260,cy=185,R=120;
    circ(s,cx,cy,R,{fill:'#fbf3ee',stroke:'#b8c2cc',w:2});
    var b=R*Math.sin(rad(a));var front=[],back=[];for(var i=0;i<=36;i++){var th=Math.PI*i/36;front.push((cx+R*Math.cos(th)).toFixed(1)+','+(cy-b*Math.sin(th)).toFixed(1));back.push((cx+R*Math.cos(th)).toFixed(1)+','+(cy+b*Math.sin(th)).toFixed(1));}
    el('polyline',{points:back.join(' '),fill:'none',stroke:'#e0337f','stroke-width':1.4,'stroke-dasharray':'3 5',opacity:0.5},s);
    el('polyline',{points:front.join(' '),fill:'none',stroke:'#e0337f','stroke-width':3},s);
    var cl=[];for(var j=0;j<=36;j++){var ph=-Math.PI/2+Math.PI*j/36;cl.push((cx+R*0.0).toFixed(1)+','+(cy+R*Math.sin(ph)*Math.cos(rad(a))-0).toFixed(1));}
    pathD(s,'M'+cx+','+(cy-R)+' L'+cx+','+(cy+R),{stroke:'#9aa5b1',w:1.4,dash:'5 4'});
    [-1,1].forEach(function(sd){var t=0.42,x=cx+sd*R*t,y=cy-b*Math.sqrt(1-t*t);ell(s,x,y,14,10,{fill:'#fff',w:2});circ(s,x,y,6,{fill:'#c88a2a',w:0});});
    [-1,1].forEach(function(sd){ell(s,cx+sd*R*0.99,cy+6,10,18,{fill:'#f8e3d3',w:2});});
    if(a>0){pathD(s,'M'+(cx-R*0.6)+','+(cy+R*0.8)+' Q'+cx+','+(cy+R*(0.8+a/90))+' '+(cx+R*0.6)+','+(cy+R*0.8),{stroke:C.orange,w:2.4});ktxt(s,cx,cy+R+26,'Видна нижняя часть подбородка',{size:12.5,fill:C.orange,anchor:'middle'});}
    el('line',{x1:cx+R+14,y1:cy,x2:cx+R+14,y2:cy-b,stroke:C.teal,'stroke-width':3},s);ktxt(s,cx+R+20,cy-b/2+4,'Изгиб '+f2(Math.abs(b)/R*100,0),{size:12.5,fill:C.teal,weight:'bold'});
    var bend=100*Math.sin(rad(a));var shape=a>2?'форма ∩ — уши ниже глаз':a<-2?'форма ∪ — взгляд сверху, уши выше глаз':'Почти прямо — фронтально';
    out(h).innerHTML='Изгиб линии глаз = 100 × sin('+a+'°) = <b>'+num(bend,1)+'</b> · '+verdict(a>=20,shape+(a>=20?'':' (слабый взгляд снизу)'));}
  allIn(h,draw);draw();};
P.p2_chibi=function(h){var W=560,H=360;
  function draw(){var a=rv(h,'a');var s=svgOf(h,W,H);bg(s,W,H);
    lookupHead(s,{cx:150,cy:160,R:95,a:a,st:0,guide:false});lookupHead(s,{cx:410,cy:170,R:95,a:a,st:1,guide:false});
    ktxt(s,150,335,'Лицо в реалистичном стиле',{size:13,anchor:'middle',fill:C.ink});ktxt(s,410,335,'Круглое лицо',{size:13,anchor:'middle',fill:C.ink});
    var n1=a>0?5:0,n2=a>0?1:0;
    if(a>0){[[150,250],[150,190],[120,160],[60,175],[150,140]].forEach(function(p){circ(s,p[0],p[1],7,{fill:'rgba(201,48,44,.85)',w:0});});circ(s,410,175,8,{fill:'rgba(201,48,44,.85)',w:0});}
    out(h).innerHTML='Наклон головы '+a+'° — место для пересборки — реалистичный <b>'+n1+'места</b> (подбородок · нос · скулы · уши · линия глаз), кружок <b>'+n2+'места</b> (глаза · рот) · '+verdict(true,'Чем проще, тем устойчивее к ракурсу');}
  allIn(h,draw);draw();};
function gapType(sit,face){var g=Math.abs(sit-face);if(g>=6)return [sit>face?'Дед-пэн комедия — невозмутимость перед лицом беды':'Комедия чрезмерной реакции — большая реакция на мелочь',true];if(g>=3)return ['Слабое несоответствие — немного смешно',false];return ['Естественная реакция — сочувствие важнее смеха',false];}
P.p2_deadpan=function(h){var W=520,H=360;
  function draw(){var sit=rv(h,'sit'),face=rv(h,'face');var s=svgOf(h,W,H);bg(s,W,H);var cx=260,cy=215,r=100;
    /* 상황: 떨어지는 페인트 */var n=Math.round(sit);el('rect',{x:cx-60,y:20,width:120,height:22,rx:6,fill:'#d9e1ea',stroke:INK,'stroke-width':2},s);
    for(var i=0;i<n;i++){var x=cx-70+((i*37)%140),y=55+(i%3)*18;pathD(s,'M'+x+','+y+' q6,10 0,16 q-6,-6 0,-16Z',{fill:'#f6b6c8',stroke:'#d0708c',w:1.4});}
    if(sit>=6)pathD(s,'M'+(cx-r*0.95)+','+(cy-r*0.6)+' Q'+cx+','+(cy-r*1.6)+' '+(cx+r*0.95)+','+(cy-r*0.6),{fill:'rgba(246,182,200,.75)',w:0});
    var mood=face<=2?'blank':face>=7?'surp':'calm';sdHead(s,{who:'moa',cx:cx,cy:cy,r:r,mood:mood,eye:face>=7?1+(face-6)*0.18:1,mouth:face>=7?1+(face-6)*0.35:1});
    var g=Math.abs(sit-face),t=gapType(sit,face);
    out(h).innerHTML='Разрыв = |'+sit+' − '+face+'| = <b>'+g+'</b> · '+verdict(t[1],t[0]);}
  allIn(h,draw);draw();};

/* ---- js_p3.js ---- */
/* ===================== 3부 움직임과 타이밍(시아·박사) ===================== */
function sdPerson(s,cx,foot,H,who,col,squat,lift,mood){var hh=H/2.5;var f=foot-(lift||0);sdBody(s,cx,f,H*(1-(squat||0)*0.25),hh,col,squat||0);var top=f-H*(1-(squat||0)*0.25);sdHead(s,{who:who,cx:cx,cy:top+hh*0.5,r:hh*0.5,mood:mood||'calm'});}
/* 점프 프레임 목록: 예비 a장 + 상승 4 + 하강 4 + 착지 2 */
function jumpFrames(a){var F=[];for(var i=1;i<=a;i++)F.push({sq:0.7*i/a,lift:0,k:'Замах'});for(i=1;i<=4;i++)F.push({sq:0,lift:110*Math.sin(Math.PI/2*i/4),k:'Подъём'});for(i=3;i>=0;i--)F.push({sq:0,lift:110*Math.sin(Math.PI/2*i/4),k:'Спуск'});F.push({sq:0.4,lift:0,k:'Приземление'});F.push({sq:0,lift:0,k:'Завершение'});F.unshift({sq:0,lift:0,k:'Стоя'});return F;}
function anticVerdict(a){return a===0?['Без замаха — появляется внезапно',false]:a<=2?['Слишком коротко — подготовка почти не видна',false]:a<=5?['Подходяще — видна подготовка и нет растянутости',true]:['Пар — ждёшь, когда же начнётся "бег"',false];}
P.p3_antic=function(h){var W=560,H=380,cur=-1;
  function draw(){var a=rv(h,'a');var F=jumpFrames(a);var s=svgOf(h,W,H);bg(s,W,H);var i0=cur<0?0:cur;var fr=F[Math.min(i0,F.length-1)];
    el('line',{x1:30,y1:250,x2:530,y2:250,stroke:'#c9d1da','stroke-width':2},s);
    sdPerson(s,280,250,150,'sia','#3d3d52',fr.sq,fr.lift,fr.k==='Замах'?'calm':fr.k==='Подъём'?'surp':'calm');
    var n=F.length,bw=Math.min(36,500/n-3);for(var i=0;i<n;i++){var x=30+i*(bw+3);filmbox(s,x,290,bw,56,i===i0);var f=F[i];var hgt=36*(1-f.sq*0.35);el('rect',{x:x+bw/2-5,y:340-f.lift*0.18-hgt,width:10,height:hgt,rx:4,fill:f.k==='Замах'?C.orange:'#6c7a89'},s);}
    ktxt(s,30,282,'Лента (один рисунок = 1/12 с) · оранжевый = подготовительное движение',{size:12});
    var v=anticVerdict(a);out(h).innerHTML='Замах '+a+'Кадр = '+a+' ÷ 12 = <b>'+f2(a/12,2)+'с</b> · '+verdict(v[1],v[0]);}
  allIn(h,function(){cur=-1;draw();});draw();
  var go=player(h,1,function(){});btn(h,'play').addEventListener('click',function(){var F=jumpFrames(rv(h,'a'));var n=F.length;if(RM){cur=n-1;draw();return;}var i=0;cur=0;draw();var iv=setInterval(function(){i++;if(i>=n){clearInterval(iv);cur=-1;draw();return;}cur=i;draw();},1000/12);});};
function ballShape(s,cx,by,r,sx,sy,col){el('ellipse',{cx:cx,cy:by-r*sy,rx:r*sx,ry:r*sy,fill:col||'#f58fb0',stroke:INK,'stroke-width':2.2},s);}
P.p3_squash=function(h){var W=560,H=380,t=-1;
  function vals(){var sv=rv(h,'s'),keep=rv(h,'keep');return {s:sv,keep:keep,ws:keep?1/sv:1,ss:1/sv,wsq:keep?sv:1};}
  function draw(){var v=vals();var s=svgOf(h,W,H);bg(s,W,H);var floorY=330;
    /* 박사 머리 받침 */sdHead(s,{who:'doc',cx:420,cy:floorY-40,r:40,mood:'blank'});
    var r=32;
    ballShape(s,80,floorY,r,1,1);ktxt(s,80,floorY+24,'Обычно',{size:12,anchor:'middle'});
    ballShape(s,200,floorY-60,r,v.ws,v.s);ktxt(s,200,floorY+24,'При падении',{size:12,anchor:'middle'});
    ballShape(s,310,floorY,r,v.wsq,v.ss);ktxt(s,310,floorY+24,'При столкновении',{size:12,anchor:'middle'});
    if(t>=0){var p=t<0.5?t/0.5:1-(t-0.5)/0.5;var y=floorY-80-(1-p)*180;var near=p>0.85;ballShape(s,420,near?floorY-80:y,22,near?v.wsq:v.ws,near?v.ss:v.s,'#f58fb0');}
    var A1=v.ws*v.s,A2=v.wsq*v.ss;
    out(h).innerHTML='При падении ширина '+f2(v.ws,2)+' × высота '+f2(v.s,2)+' = ширина <b>'+f2(A1,2)+'</b> · ширина при столкновении '+f2(v.wsq,2)+' × высота '+f2(v.ss,2)+' = ширина <b>'+f2(A2,2)+'</b> · '+verdict(Math.abs(A1-1)<0.02&&Math.abs(A2-1)<0.02,Math.abs(A1-1)<0.02?'Объём сохранён, выглядит как тот же мяч':'Ширина меняется, мяч то раздувается, то сжимается');}
  allIn(h,function(){t=-1;draw();});draw();
  var go=player(h,1.2,function(x){t=x>=1?-1:x;draw();});btn(h,'play').addEventListener('click',go);};
var EASE={lin:function(t){return t;},in:function(t){return t*t;},out:function(t){return 1-(1-t)*(1-t);},io:function(t){return t<0.5?2*t*t:1-2*(1-t)*(1-t);}};
var EASEN={lin:'Равномерно',in:'Медленный старт',out:'Быстрый старт, медленная остановка',io:'Медленный старт, медленная остановка'};
P.p3_timing=function(h){var W=560,H=300,cur=-1;
  function draw(){var n=rv(h,'f'),e=pick(h,'[name=ease]').value;var s=svgOf(h,W,H);bg(s,W,H);var x0=60,x1=500,y=200;
    el('line',{x1:x0,y1:y,x2:x1,y2:y,stroke:'#c9d1da','stroke-width':2},s);
    for(var i=0;i<n;i++){var tt=n===1?1:i/(n-1),x=x0+(x1-x0)*EASE[e](tt);circ(s,x,y,i===cur?9:6,{fill:i===cur?C.orange:C.navy,w:0});}
    var pc=cur<0?0:EASE[e](n===1?1:cur/(n-1));sdHead(s,{who:'sia',cx:x0+(x1-x0)*pc,cy:110,r:44,mood:'calm'});
    ktxt(s,x0,y+30,'Старт',{size:12});ktxt(s,x1,y+30,'Прибытие',{size:12,anchor:'end'});ktxt(s,(x0+x1)/2,y+30,'Там, где точки сгущаются, — медленнее; где расходятся — быстрее',{size:12,anchor:'middle'});
    var sec=n/12;var mid=EASE[e](0.5);
    out(h).innerHTML='Кадр '+n+'Кадров ÷ 12 = <b>'+f2(sec,2)+'с</b> · '+EASEN[e]+'(за половину времени '+f2(mid*100,0)+'% смещения) · '+
      verdict(n>=6&&n<=14&&e!=='lin',n<4?'Слишком коротко, движение не видно':n>18?'Слишком медленно, всё растягивается':e==='lin'?'Постоянная скорость делает движение похожим на механическое':'Время и изменение скорости подобраны верно');}
  allIn(h,function(){cur=-1;draw();});draw();
  btn(h,'play').addEventListener('click',function(){var n=rv(h,'f');if(RM){cur=n-1;draw();return;}var i=0;cur=0;draw();var iv=setInterval(function(){i++;if(i>=n){clearInterval(iv);return;}cur=i;draw();},1000/12);});};
function holdVerdict(x){return x<0.5?['Слишком коротко — реакция слипается с происшествием, и смех теряется',false]:x<=1.2?['Подходяще — реакция взрывается, когда ситуация догнана',true]:x<=1.5?['Немного долго — кажется, что застыло',false]:['Растянутость — выглядит как зависший видеокадр',false];}
P.p3_hold=function(h){var W=560,H=360,ph=null;
  function draw(t){var hd=rv(h,'h');var s=svgOf(h,W,H);bg(s,W,H);var T=0.4+hd+0.6;var cx=280,cy=200,r=70;
    var now=t==null?T:t*T;var hit=now>=0.4,react=now>=0.4+hd;
    sdHead(s,{who:'doc',cx:cx,cy:cy,r:r,mood:react?'surp':hit?'blank':'calm'});
    var by=hit?cy-r-14:60+now/0.4*(cy-r-74);ballShape(s,cx,by+16,18,hit&&!react?1.4:1,hit&&!react?0.7:1);
    if(react){[-1,1].forEach(function(sd){el('rect',{x:cx+sd*r*0.38-16,y:cy-r*0.9-Math.min(40,(now-0.4-hd)*120),width:32,height:22,rx:4,fill:'none',stroke:'#1aa39a','stroke-width':3},s);});}
    /* 시간 막대 */var x0=40,x1=520,ty=330;function X(v){return x0+(x1-x0)*v/T;}
    el('rect',{x:X(0),y:ty-10,width:X(0.4)-X(0),height:20,fill:'#cfd8e3'},s);el('rect',{x:X(0.4),y:ty-10,width:X(0.4+hd)-X(0.4),height:20,fill:'#ffe2c4'},s);el('rect',{x:X(0.4+hd),y:ty-10,width:X(T)-X(0.4+hd),height:20,fill:'#cdeee9'},s);
    ktxt(s,X(0.2),ty+4,'Происшествие',{size:11.5,anchor:'middle',fill:C.ink});if(hd>=0.3)ktxt(s,X(0.4+hd/2),ty+4,'Остановка',{size:11.5,anchor:'middle',fill:C.orange});ktxt(s,X(0.4+hd+0.3),ty+4,'Реакция',{size:11.5,anchor:'middle',fill:C.teal});
    if(t!=null)el('line',{x1:X(now),y1:ty-16,x2:X(now),y2:ty+16,stroke:C.red,'stroke-width':2},s);
    var v=holdVerdict(hd);out(h).innerHTML='Происшествие 0.4 с → пауза <b>'+f2(hd,1)+'с</b> → реакция 0,6 с · '+verdict(v[1],v[0]);}
  allIn(h,function(){draw();});draw();
  btn(h,'play').addEventListener('click',function(){var T=0.4+rv(h,'h')+0.6;player(h,T,function(x){draw(x>=1?null:x);})();});};

/* ---- js_p4.js ---- */
/* ===================== 4부 컷과 이야기 ===================== */
var CARDS4={A:['A','Торт готов','Хару доволен собой'],B:['B','Осторожно несёт','День Haru идёт по коридору'],C:['C','Зацепилось за провод','Торт улетает'],D:['D','Приземлился на голову','Торт над головой AbaBot']};
function miniPanel(s,x,y,w,hh,key,idx){el('rect',{x:x,y:y,width:w,height:hh,rx:8,fill:'#fff',stroke:INK,'stroke-width':2},s);var c=CARDS4[key];
  ktxt(s,x+8,y+18,(idx+1)+'Кадр',{size:12,fill:C.orange,weight:'bold'});
  if(key==='D'){el('rect',{x:x+w/2-22,y:y+hh-58,width:44,height:36,rx:5,fill:'#e8dcc4',stroke:INK,'stroke-width':1.8},s);el('rect',{x:x+w/2-15,y:y+hh-52,width:30,height:20,rx:3,fill:'#2f4f3f'},s);el('rect',{x:x+w/2-16,y:y+hh-80,width:32,height:20,rx:4,fill:'#fde2e8',stroke:INK,'stroke-width':1.6},s);circ(s,x+w/2,y+hh-84,4,{fill:C.red,w:0});}
  else{sdHead(s,{who:'haru',cx:x+w/2,cy:y+hh*0.55,r:hh*0.2,mood:key==='C'?'surp':'smile'});if(key!=='C'){el('rect',{x:x+w/2+hh*0.18,y:y+hh*0.62,width:26,height:18,rx:3,fill:'#fde2e8',stroke:INK,'stroke-width':1.5},s);}else{el('rect',{x:x+w/2+20,y:y+22,width:26,height:18,rx:3,fill:'#fde2e8',stroke:INK,'stroke-width':1.5,transform:'rotate(25 '+(x+w/2+33)+' '+(y+31)+')'},s);}}
  ktxt(s,x+w/2,y+hh-8,c[0]+' · '+c[1],{size:11.5,anchor:'middle',fill:C.ink});}
P.p4_order=function(h){var W=560,H=230;
  function draw(){var o=['c1','c2','c3','c4'].map(function(k){return pick(h,'[name='+k+']').value;});var s=svgOf(h,W,H);bg(s,W,H);
    o.forEach(function(k,i){miniPanel(s,12+i*137,20,128,180,k,i);});
    var dup=o.filter(function(k,i){return o.indexOf(k)!==i;}).length>0;var ok=o.join('')==='ABCD';var posC=o.indexOf('C')+1,posD=o.indexOf('D')+1;
    out(h).innerHTML=dup?verdict(false,'Одна и та же карточка использована дважды. Используйте каждую из четырёх карточек по одному разу'):'Поворот (C падает) '+posC+'Кадр № · результат (D, приземление) '+posD+'Кадр № · '+
      verdict(ok,ok?'Завязка–развитие–поворот–развязка — ожидание копится, и на 3-м кадре всё переворачивается':posD===1?'Результат в первом кадре, остальные кадры становятся объяснением':posC<3?'Поворот слишком рано':'Порядок перепутан — начните с завязки (A) и развития (B)');}
  allIn(h,draw);draw();};
var THREE_SC=[0,3,10,7,4,2];
P.p4_three=function(h){var W=560,H=230;
  function draw(){var n=rv(h,'n');var s=svgOf(h,W,H);bg(s,W,H);var tot=n+1,bw=Math.min(120,(540-tot*6)/tot);
    for(var i=0;i<tot;i++){var x=10+i*(bw+6),last=i===tot-1;el('rect',{x:x,y:30,width:bw,height:150,rx:8,fill:'#fff',stroke:last?C.orange:INK,'stroke-width':last?3:2},s);
      el('rect',{x:x+bw*0.55,y:55,width:bw*0.3,height:110,fill:'#e8dcc4',stroke:INK,'stroke-width':1.5},s);sdHead(s,{who:'sia',cx:x+bw*0.3,cy:120,r:Math.min(24,bw*0.2),mood:last?'blank':'calm'});
      if(last){el('rect',{x:x+bw*0.58,y:85,width:bw*0.24,height:30,rx:4,fill:'#e8dcc4',stroke:INK,'stroke-width':1.6},s);el('rect',{x:x+bw*0.62,y:90,width:bw*0.16,height:18,fill:'#2f4f3f'},s);}
      ktxt(s,x+bw/2,200,last?'Несоответствие':'Повтор '+(i+1),{size:12,anchor:'middle',fill:last?C.orange:C.muted});}
    var sc=THREE_SC[n];var v=n===1?'Нет закономерности — один раз может быть случайностью':n===2?'Правило трёх — паттерн и несоответствие отчётливо видны вместе':n===3?'Немного долго — энергия пропадает до того, как возникает рассогласование':'Скука — интерес падает до того, как появляется рассогласование';
    out(h).innerHTML='Повтор '+n+'раз + несоответствие 1 раз · пример оценки смешного <b>'+sc+'</b> / 10 · '+verdict(n===2,v);}
  allIn(h,draw);draw();};
P.p4_reveal=function(h){var W=560,H=300;
  function draw(){var z=rv(h,'z')/100;var s=svgOf(h,W,H);bg(s,W,H);var mx=200,my=170;
    /* 장면 전체: 모아 + 오른쪽에 주판봇 북 */
    sdHead(s,{who:'moa',cx:mx,cy:my-30,r:42,mood:'smile'});el('rect',{x:mx-40,y:my+12,width:80,height:60,rx:10,fill:'#c8a57a',stroke:INK,'stroke-width':2},s);el('rect',{x:mx-30,y:my+18,width:60,height:30,fill:'#fff',stroke:INK,'stroke-width':1.5},s);
    var bx=470;el('rect',{x:bx-30,y:120,width:60,height:50,rx:6,fill:'#e8dcc4',stroke:INK,'stroke-width':2},s);el('rect',{x:bx-22,y:127,width:44,height:30,fill:'#2f4f3f'},s);circ(s,bx-8,140,3,{fill:'#7fffd4',w:0});circ(s,bx+8,140,3,{fill:'#7fffd4',w:0});
    ell(s,bx-10,215,34,18,{fill:'#f0c060',w:2});pathD(s,'M'+(bx+30)+',170 l30,-30 M'+(bx-40)+',170 l-25,-30',{w:3});for(var i=0;i<3;i++)pathD(s,'M'+(bx+40+i*8)+','+(120-i*6)+' q8,-6 0,-12',{stroke:C.red,w:2});
    /* 프레임 창 */var fw=W*z,fh=H*z,fx=Math.max(0,Math.min(W-fw,mx-fw/2)),fy=Math.max(0,Math.min(H-fh,my-fh/2));
    var m=el('path',{d:'M0,0 H'+W+' V'+H+' H0Z M'+fx+','+fy+' v'+fh+' h'+fw+' v'+(-fh)+'Z','fill-rule':'evenodd',fill:'rgba(255,255,255,.93)'},s);
    el('rect',{x:fx,y:fy,width:fw,height:fh,fill:'none',stroke:C.navy,'stroke-width':3},s);
    var seen=fx+fw>=bx-30;var area=z*z;
    out(h).innerHTML='Видимая ширина = '+f2(z,2)+'² = <b>'+f2(area*100,0)+'%</b> · '+verdict(true,seen?'Поворот виден — так расширяют только в последнем кадре':'Поворот спрятан — выглядит как спокойное чтение');}
  allIn(h,draw);draw();};
P.p4_bubble=function(h){var W=560,H=260;
  function draw(){var a=pick(h,'[name=a]').value,b=pick(h,'[name=b]').value,dir=pick(h,'[name=dir]').value;var s=svgOf(h,W,H);bg(s,W,H);
    el('rect',{x:10,y:10,width:540,height:240,rx:10,fill:'#fff',stroke:INK,'stroke-width':2},s);
    sdHead(s,{who:'haru',cx:150,cy:180,r:44,mood:'calm'});sdHead(s,{who:'doc',cx:410,cy:180,r:44,mood:'smile'});
    function bub(pos,txt,col){var x=pos==='l'?40:300;el('rect',{x:x,y:30,width:220,height:64,rx:30,fill:'#fff',stroke:col,'stroke-width':2.4},s);ktxt(s,x+110,68,txt,{size:13,anchor:'middle',fill:C.ink});}
    if(a===b){bub(a,'(два облачка перекрываются)',C.red);}else{bub(a,'Хару: «Этот эксперимент безопасен, правда?»',C.teal);bub(b,'Доктор: "Конечно."',C.orange);}
    var first=dir==='ltr'?'l':'r';var ok=a!==b&&a===first;
    out(h).innerHTML=(a===b?verdict(false,'Два облачка находятся в одном и том же месте'):'Что читается первым: <b>'+(a===first?'Вопрос Хару (сетап)':'Ответ доктора (панчлайн)')+'</b> · '+verdict(ok,ok?'Читается в порядке: сетап → панчлайн':'Ответ читается первым, и ритм ломается'))+' <span class="hint">('+(dir==='ltr'?'Слева направо':'Справа налево')+' чтение)</span>';}
  allIn(h,draw);draw();};

/* ---- js_p5.js ---- */
/* ===================== 5부 AI로 웃긴 그림 ===================== */
var JQ={who:[['','— кто —'],['haru','Haru (adult lab assistant, pink hair with two hair buns and a navy streak in the bangs)','Хару'],['sia','Sia (adult maid intern, long straight black hair)','Sia'],['moa','Moa (adult maid intern, ash-beige wavy hair, white ribbon over her LEFT ear)','Моа'],['doc','the Professor (adult man in his thirties, teal rectangular glasses)','Доктор']],
  exp:[['','— ожидание (обычно) —'],['coffee','carefully carrying a full cup of coffee','Осторожно несёт кофе'],['read','quietly reading a book','Тихо читает книгу'],['door','opening the lab door as usual','Открывает дверь, как обычно']],
  twist:[['','— несоответствие (результат) —'],['head','but the cup has landed upside down on top of the head, and nobody has noticed','Чашка перевёрнута и лежит на голове'],['band','but right next to them a robot is wildly playing drums','Рядом робот бьёт в барабан'],['robot','but a boxy robot is standing right in the doorway, waving','У двери стоит робот']],
  exag:[['','— где преувеличить —'],['eyes','only the eyes exaggerated to about twice the normal size','Только глаза ×2'],['mouth','only the mouth exaggerated to about twice the normal size','Только рот в 2 раза'],['blank','completely blank deadpan face, flat line eyes, tiny dot mouth','Безэмоциональное (дед-пэн)'],['all','everything exaggerated: huge eyes, huge mouth, sweat, sparkles','Всё преувеличено']],
  style:[['','— стиль · пропорции —'],['sd','cute super-deformed comedy style about 2.5 heads tall, flat cel colors, plain white background','SD 2.5 головы'],['anime','anime illustration with natural proportions about 7 heads tall, plain white background','Аниме-стиль, 7 голов']],
  keep:[['','— что сохранить —'],['full','adult in their twenties drawn in comedy style (not a child), no text, not resembling any existing character or real person','Обозначение взрослого + без текста + не быть похожим'],['notext','no text','Только отсутствие текста']]};
var JQN={who:'Кто',exp:'Ожидание',twist:'Несоответствие',exag:'Где преувеличить',style:'Стиль и пропорции',keep:'Что соблюдать'};
function jokeForm(host,onchange){var form=document.createElement('div');form.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px 14px;width:100%';host.appendChild(form);
  Object.keys(JQ).forEach(function(k){var lab=document.createElement('label');lab.textContent=JQN[k]+' ';var se=document.createElement('select');se.style.maxWidth='100%';se.name='j_'+k;JQ[k].forEach(function(o){var op=document.createElement('option');op.value=o[0];op.textContent=o[0]?o[2]:o[1];se.appendChild(op);});se.addEventListener('change',onchange);lab.appendChild(se);form.appendChild(lab);});
  return function(){var v={};Object.keys(JQ).forEach(function(k){v[k]=form.querySelector('[name=j_'+k+']').value;});return v;};}
function jokePrompt(v){var t=[],n=0,warn=[];function full(k){return JQ[k].filter(function(o){return o[0]===v[k];})[0][1];}
  Object.keys(JQ).forEach(function(k){if(v[k])n++;});
  if(v.who)t.push(full('who'));if(v.exp)t.push(full('exp'));if(v.twist)t.push(full('twist'));if(v.exag)t.push(full('exag'));if(v.style)t.push('Art style: '+full('style'));if(v.keep)t.push(full('keep'));
  if(!v.twist)warn.push('Нет несоответствия — получается картинка "улыбающегося персонажа"');if(v.exag==='all')warn.push('Всё преувеличено — часть 1, этап 3');if(v.style==='sd'&&v.keep!=='full')warn.push('SD без обозначения взрослости может выглядеть как детский персонаж');
  if(v.twist&&v.exp&&((v.exp==='coffee')!==(v.twist==='head')||(v.exp==='read')!==(v.twist==='band')))warn.push('Ожидание и несоответствие рассказывают разные истории');
  return {text:t.length?'Illustration. '+t.join('. ')+'.':'(выбери фрагменты — появится предложение)',n:n,warn:warn};}
P.p5_prompt=function(h){var host=ctl(h).querySelector('.pw');var get=jokeForm(host,draw);
  function draw(){var r=jokePrompt(get());h.innerHTML='<div class="promptbox"><b>Собранное смешное предложение</b><pre aria-live="polite"></pre></div>';h.querySelector('pre').textContent=r.text;
    out(h).innerHTML='Чек-лист <b>'+r.n+' / 6</b> · '+(r.warn.length?verdict(false,r.warn.join(' · ')):verdict(r.n===6,r.n===6?'Все шесть фрагментов использованы':'Заполните больше фрагментов'));}
  draw();};
function consistP(ref,fix,one){return Math.min(0.99,0.6+(ref?0.15:0)+(fix?0.1:0)+(one?0.05:0));}
P.p5_consist=function(h){var W=560,H=300;
  function draw(){var n=rv(h,'n'),p=consistP(rv(h,'ref'),rv(h,'fix'),rv(h,'one'));var s=svgOf(h,W,H);bg(s,W,H);var x0=60,y0=250,hh=200,bw=50;
    el('line',{x1:x0,y1:y0,x2:x0+8*(bw+6),y2:y0,stroke:'#b8c2cc'},s);
    for(var k=1;k<=8;k++){var v=Math.pow(p,k),x=x0+(k-1)*(bw+6);el('rect',{x:x,y:y0-hh*v,width:bw,height:hh*v,rx:4,fill:k===n?C.orange:'#c9d6e6'},s);ktxt(s,x+bw/2,y0+16,k+'Кадр',{size:11.5,anchor:'middle'});ktxt(s,x+bw/2,y0-hh*v-6,f2(v*100,0)+'%',{size:11.5,anchor:'middle',fill:k===n?C.orange:C.muted});}
    var tot=Math.pow(p,n);out(h).innerHTML='Один кадр '+f2(p*100,0)+'% → '+n+'Вероятность, что все кадры одинаковы = '+f2(p,2)+'^'+n+' ≈ <b>'+f2(tot*100,0)+'%</b> · '+verdict(tot>=0.6,tot>=0.6?'Почти всегда выходит один и тот же персонаж':'Обязательно нужен этап исправления ошибочных кадров');}
  allIn(h,draw);draw();};
function loopState(n,L){var stepA=L/(n-1),seam=360-L;var ideal=360/n;var smooth=Math.abs(seam-stepA)<=stepA*0.25;return {stepA:stepA,seam:seam,ideal:ideal,smooth:smooth,type:seam<1?'same':seam>stepA*1.25?'jump':smooth?'ok':'short'};}
P.p5_loop=function(h){var W=560,H=320,ph=0,iv=null;
  function draw(){var n=rv(h,'n'),L=rv(h,'last');var st=loopState(n,L);var s=svgOf(h,W,H);bg(s,W,H);var cx=150,cy=160,R=110;
    circ(s,cx,cy,R,{stroke:'#d0d6de',w:2});
    for(var i=0;i<n;i++){var ang=st.stepA*i,x=cx+R*Math.sin(rad(ang)),y=cy-R*Math.cos(rad(ang));circ(s,x,y,i===ph?9:6,{fill:i===0?C.teal:i===n-1?C.orange:C.navy,w:0});}
    var a0=-90,a1=-90+L;var big=360-L>180?1:0;pathD(s,'M'+(cx+R*Math.cos(rad(a1)))+','+(cy+R*Math.sin(rad(a1)))+' A'+R+','+R+' 0 '+big+' 1 '+(cx+R*Math.cos(rad(a0)))+','+(cy+R*Math.sin(rad(a0))),{stroke:st.smooth?C.green:C.red,w:5,op:0.6});
    ktxt(s,cx,cy+R+28,'Стык (последний → первый)',{size:12,anchor:'middle',fill:st.smooth?C.green:C.red});
    var th=st.stepA*ph;sdHead(s,{who:'haru',cx:410,cy:170,r:70,mood:'smile'});var g=s.lastChild;g.setAttribute('transform','rotate('+(15*Math.sin(rad(th)))+' 410 240)');
    var msg=st.type==='same'?'Последний кадр совпадает с первым, и это вызывает заминку (одна и та же картинка дважды)':st.type==='jump'?'Стык больше одного шага, поэтому резко подпрыгивает':st.type==='short'?'Стык немного меньше одного шага, поэтому немного цепляет':'Стык равен одному шагу, поэтому соединение плавное';
    out(h).innerHTML='Один шаг = '+f2(L,0)+' ÷ '+(n-1)+' ≈ <b>'+f2(st.stepA,1)+'°</b> · стык = 360 − '+L+' = <b>'+st.seam+'°</b> · идеальный последний = 360 − 360 ÷ '+n+' = '+f2(360-st.ideal,1)+'° · '+verdict(st.smooth,msg);}
  allIn(h,function(){ph=0;draw();});draw();
  if(!RM)iv=setInterval(function(){if(!document.body.contains(h)){clearInterval(iv);return;}var n=rv(h,'n');ph=(ph+1)%n;draw();},1000/8);};
function memeJudge(v){var red=[];if(v.orig)red.push('Взята оригинальная картинка');if(v.real)red.push('Лицо реального человека');if(v.mock)red.push('Унизительное содержание');if(red.length)return ['red','Не поднимать — '+red.join(', ')];
  var miss=[];if(!v.form)miss.push('Только заимствовать формат');if(!v.own)miss.push('Мой персонаж');if(!v.credit)miss.push('Указать источник');if(miss.length)return ['yellow','Чуть больше — '+miss.join(', ')+' пропущено'];return ['green','Можно участвовать'];}
P.p5_meme=function(h){var W=560,H=150;
  function draw(){var v={};['form','own','credit','orig','real','mock'].forEach(function(k){v[k]=rv(h,k);});var j=memeJudge(v);var s=svgOf(h,W,H);bg(s,W,H);
    var cols={red:C.red,yellow:'#e0a020',green:C.green};['red','yellow','green'].forEach(function(c,i){circ(s,90+i*90,75,32,{fill:j[0]===c?cols[c]:'#eef1f4',stroke:'#b8c2cc',w:2});});
    ktxt(s,340,80,j[0]==='green'?'Хорошо':j[0]==='yellow'?'Дополнить':'Остановка',{size:22,fill:cols[j[0]],weight:'bold'});
    out(h).innerHTML='Вердикт: '+verdict(j[0]==='green',j[1]);}
  allIn(h,draw);draw();};

/* ---- js_p6.js ---- */
/* ===================== 6부 진단 ===================== */
var CHECK6=['① Несоответствие (что смешно)','② Форма (пропорции · преувеличение · знаки)','③ Движение (замах · деформация)','④ Ритм и порядок (пауза · порядок кадров)','⑤ Согласованность (персонаж · кадры)'];
var FAIL6=[0,1,1,2,2,3,3,4];
var FAILWHY6=['В картинке нет ни ожидания, ни результата.','Преувеличение распространилось на все части.','4.5 головы — не получилось комедийной стилистики.','Пропущено подготовительное движение — сжатие тела.','При растяжении ширина не уменьшилась, поэтому объём изменился.','Поворот (результат) в первом кадре.','Между происшествием и реакцией нет паузы.','В каждом кадре разный цвет волос и положение банта.'];
var FAILSYM6=['Персонаж просто стоит, и картинка смешна только при объяснении','Удивлённое лицо, но глаза, рот, капли пота и волосы все крупные — картинка получается шумной','Комедийная сцена, но руки и ноги неопределённо длинные — ни милого, ни стильного','Стоял, а потом внезапно прыжок в воздух','Резиновый мяч, который при падении вытягивается и выглядит больше','Комикс, где результат в первом из 4 кадров, а остальные — объяснение','В момент касания мяча очки уже улетели, и непонятно, что произошло','Реакционный гифка, где в каждом кадре разный цвет волос и положение банта, из-за чего кажется, что это разные люди'];
P.p6_check=function(h){var sel=pick(h,'[name=f]');var box=document.createElement('div');box.style.cssText='display:flex;flex-direction:column;gap:6px;margin:6px 0';h.appendChild(box);
  function draw(){var f=+sel.value;box.innerHTML='<p style="margin:0 0 4px"><b>Симптом</b> — '+FAILSYM6[f]+'</p>'+CHECK6.map(function(c,i){return '<button type="button" class="btn" data-i="'+i+'" style="text-align:left">'+c+'</button>';}).join('');out(h).innerHTML='Нажмите на пункты проверки сверху вниз.';
    box.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){var i=+b.dataset.i,first=FAIL6[f];
      if(i<first){b.style.borderColor=C.green;out(h).innerHTML=verdict(true,c(i)+' пройдено — переход к следующему пункту');}
      else if(i===first){b.style.borderColor=C.red;b.style.background='#fdeceb';out(h).innerHTML=verdict(false,'Здесь первая заминка: '+FAILWHY6[f]);}
      else{out(h).innerHTML='<span class="hint">Сначала проверьте пункты выше. Смотрите с самого крупного.</span>';}});});}
  function c(i){return CHECK6[i];}
  sel.addEventListener('change',draw);draw();};

/* ---- js_practice.js ---- */
/* ===================== 실전 연습장 ===================== */
function practice(){var root=document.getElementById('practice');if(!root)return;var tabs=root.querySelectorAll('.tabs button'),scenes=root.querySelectorAll('.scene');
  function show(id){tabs.forEach(function(b){b.classList.toggle('on',b.dataset.t===id);});scenes.forEach(function(s){s.classList.toggle('on',s.id===id);});if(history.replaceState)history.replaceState(null,'','#'+id);}
  tabs.forEach(function(b){b.addEventListener('click',function(){show(b.dataset.t);});});var hsh=(location.hash||'').slice(1);show([].some.call(scenes,function(s){return s.id===hsh;})?hsh:'bench');
  bench();bounce();comic();desk();}
function wire(S,f){S.querySelectorAll('.ctrl input,.ctrl select').forEach(function(i){i.addEventListener(i.tagName==='SELECT'||i.type==='checkbox'?'change':'input',f);});}
function mark(S,i){var li=S.querySelectorAll('.missions li')[i];if(li)li.classList.add('done');}
function svgIn(host,W,H){host.innerHTML='';return el('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Рисунок в тетради для упражнений'},host);}
function bench(){var S=document.getElementById('bench');if(!S)return;var q=function(n){return S.querySelector('[name='+n+']');};var touched=false;
  function upd(){var job=q('job').value,n=+q('n').value,k=+q('k').value,part=q('part').value,all=q('all').checked;var fo=focusOf(k,all);
    var okN=job==='poster'?n>=6:n>=2&&n<=3,okK=job==='poster'?k<=1.2:job==='react'?!all&&k>=2:!all&&k>=1.5&&k<=2.5;
    board(S.querySelector('.board'),[['Высота головы (рост 360)',f2(360/n,0),okN],['Фокус',f2(fo,2),job==='poster'?true:fo>0.45],['Оценка пропорций',okN?'Верно':'Отличие',okN],['Оценка преувеличения',okK?'Верно':'Отличие',okK]]);
    var s1=svgIn(S.querySelector('.g1'),300,330);bg(s1,300,330);figureN(s1,150,n,15,300,'haru','#c8c0e8');
    var s2=svgIn(S.querySelector('.g2'),300,330);bg(s2,300,330);sdHead(s2,{who:'haru',cx:150,cy:175,r:all?100*(1+(k-1)*0.12):100,eye:all||part==='eye'?k:1,mouth:all||part==='mouth'?k:1,mood:(all||part==='mouth')&&k>1.05?'hot':k>1.05?'surp':'calm'});
    say(S.querySelector('.talk'),[['doctor','e07','Доктор',okN&&okK?'Назначение и тело с преувеличением совпали. Перенесём эту комбинацию в фрагмент промпта.':'Давай сначала вернёмся к назначению. Где будет использоваться эта картинка?'],['haru','e10','Ассистент Хару','Высота головы '+f2(360/n,0)+', концентрация '+f2(fo,2)+'есть.'],['fruitfly','e09','Исследователь дрозофил',all?'Если увеличить всё, то фокус останется 0.33.':'Хорошо, что увеличен только один элемент.'],['jupanbot','e16','AbaBot',n>5&&job!=='poster'?'Оригинальные пропорции — лучше всего!':'В следующий раз — в два раза!']]);
    if(touched){if(job==='comic'&&okN&&okK)mark(S,0);if(job==='react'&&okN&&okK)mark(S,1);if(job==='poster'&&okN&&okK)mark(S,2);}}
  wire(S,function(){touched=true;upd();});upd();}
var MAT={rubber:['Резиновый мяч',function(v){return v.s>=1.3&&v.s<=1.6&&v.keep&&v.h>=0.5&&v.h<=1.2;}],bowl:['Боулинговый шар',function(v){return v.s<=1.1&&v.keep;}],water:['Водяной шар',function(v){return v.s>=1.7&&v.keep;}]};
function bounce(){var S=document.getElementById('bounce');if(!S)return;var q=function(n){return S.querySelector('[name='+n+']');};var touched=false,t=-1;
  function vals(){return {mat:q('mat').value,s:+q('s').value,keep:q('keep').checked,h:+q('h').value};}
  function upd(){var v=vals(),ws=v.keep?1/v.s:1,wsq=v.keep?v.s:1,ss=1/v.s,A=ws*v.s;var ok=MAT[v.mat][1](v);var hv=holdVerdict(v.h);
    board(S.querySelector('.board'),[['Растяжение',f2(v.s,2)+'раза',v.mat==='bowl'?v.s<=1.1:v.mat==='water'?v.s>=1.7:v.s>=1.3&&v.s<=1.6],['Ширина (при падении)',f2(A,2),Math.abs(A-1)<0.02],['Остановка',f2(v.h,1)+'с',v.mat!=='rubber'||hv[1]],['Правдоподобие материала',ok?'Верно':'Отличие',ok]]);
    var s1=svgIn(S.querySelector('.g1'),300,300);bg(s1,300,300);ballShape(s1,70,270,30,1,1);ballShape(s1,150,200,30,ws,v.s);ballShape(s1,235,270,30,wsq,ss);
    ktxt(s1,70,292,'Обычно',{size:11.5,anchor:'middle'});ktxt(s1,150,292,'При падении',{size:11.5,anchor:'middle'});ktxt(s1,235,292,'При столкновении',{size:11.5,anchor:'middle'});
    var s2=svgIn(S.querySelector('.g2'),300,300);bg(s2,300,300);sdHead(s2,{who:'doc',cx:150,cy:230,r:50,mood:t>0.55&&t<0.55+v.h/(1.2+v.h)?'blank':'calm'});
    if(t>=0){var T=1.2+v.h,now=t*T;var y=now<0.5?30+now/0.5*120:now<0.5+v.h?150:150-(now-0.5-v.h)/0.7*130;var near=now>=0.5&&now<0.5+v.h;ballShape(s2,150,y+30,22,near?wsq:ws,near?ss:v.s);}
    say(S.querySelector('.talk'),[['doctor','e07','Доктор',ok?MAT[v.mat][0]+'Похоже. Материал виден.':MAT[v.mat][0]+'Интересно, насколько он мягкий?'],['haru','e10','Ассистент Хару','Ширина '+f2(A,2)+', пауза '+f2(v.h,1)+'с.'],['fruitfly','e09','Исследователь дрозофил',v.keep?'Объём сохранён.':'Включите сохранение объёма. Мяч раздуется.'],['jupanbot','e19','AbaBot','Чем больше растянуть, тем смешнее!']]);
    if(touched){if(v.mat==='rubber'&&ok)mark(S,0);if(v.mat==='bowl'&&ok)mark(S,1);if(v.mat==='water'&&ok)mark(S,2);}}
  wire(S,function(){touched=true;t=-1;upd();});upd();
  var pb=S.querySelector('[data-act=play]');pb.addEventListener('click',function(){touched=true;var v=vals();player(S,1.2+v.h,function(x){t=x>=1?-1:x;upd();})();});}
var SETS={A:{cards:[['A','Торт готов'],['B','Осторожно несёт'],['C','Зацепилось за провод'],['D','Приземлился на голову']],ok:'ABCD'},B:{cards:[['P','Открыть дверь — пустая комната'],['Q','Снова открыть дверь — пустая комната'],['R','Третье открытие двери'],['S','У двери AbaBot']],ok:'PQRS'}};
function comic(){var S=document.getElementById('comic');if(!S)return;var q=function(n){return S.querySelector('[name='+n+']');};var touched=false,done={A:false,B:false},lastSet=null;
  function fill(){var st=q('set').value;if(st===lastSet)return;lastSet=st;var c=SETS[st].cards;var init=[3,0,1,2];['c1','c2','c3','c4'].forEach(function(k,i){var se=q(k);se.innerHTML=c.map(function(x){return '<option value="'+x[0]+'">'+x[0]+' · '+x[1]+'</option>';}).join('');se.value=c[init[i]][0];});}
  function upd(){fill();var st=q('set').value,o=['c1','c2','c3','c4'].map(function(k){return q(k).value;}).join(''),z=+q('z').value,face=q('face').value;var okO=o===SETS[st].ok,okZ=z>=80,okF=face==='dead';
    board(S.querySelector('.board'),[['Порядок',o,okO],['Место поворота',(o.indexOf(SETS[st].ok[2])+1)+'Кадр №',o.indexOf(SETS[st].ok[2])===2],['Ширина кадров 4-кадрового комикса',z+'% (ширина '+f2(z*z/100,0)+'%)',okZ],['Выражения в 4 кадрах',okF?'Дед-пэн (невозмутимое лицо)':'Сильно удивлён',okF]]);
    var s1=svgIn(S.querySelector('.g1'),300,220);bg(s1,300,220);o.split('').forEach(function(k,i){var x=8+i*73;el('rect',{x:x,y:20,width:66,height:150,rx:6,fill:'#fff',stroke:i===2?C.orange:INK,'stroke-width':i===2?3:1.6},s1);ktxt(s1,x+33,100,k,{size:30,anchor:'middle',fill:C.navy,weight:'bold'});ktxt(s1,x+33,190,(i+1)+'Кадр',{size:11.5,anchor:'middle'});});
    var s2=svgIn(S.querySelector('.g2'),300,220);bg(s2,300,220);sdHead(s2,{who:st==='A'?'haru':'sia',cx:110,cy:120,r:46,mood:okF?'blank':'surp'});if(z>=60){el('rect',{x:200,y:90,width:60,height:50,rx:6,fill:'#e8dcc4',stroke:INK,'stroke-width':2},s2);el('rect',{x:208,y:97,width:44,height:30,fill:'#2f4f3f'},s2);}
    el('rect',{x:150-150*z/100,y:110-110*z/100,width:300*z/100,height:220*z/100,fill:'none',stroke:C.navy,'stroke-width':3},s2);
    say(S.querySelector('.talk'),[['doctor','e07','Доктор',okO&&okZ&&okF?'Нарастил ожидание, показал расширением, закончил безэмоциональным лицом. Идеально.':'На каком кадре поворот?'],['haru','e10','Ассистент Хару','Порядок '+o+', ширина 4 кадров '+z+'%.'],['fruitfly','e09','Исследователь дрозофил',okZ?'Хорошо, что только последний кадр открыт широко.':'Нужно расширить последний кадр, тогда будет видно, что скрывалось.'],['jupanbot','e16','AbaBot',o[0]===SETS[st].ok[3]?'Показать результат сразу — быстро, правда!':'Когда у меня над головой появится торт?']]);
    if(touched){if(st==='A'&&okO)mark(S,0);if(st==='A'&&okO&&okZ&&okF){mark(S,1);done.A=true;}if(st==='B'&&okO&&okZ&&okF){done.B=true;mark(S,2);}}}
  wire(S,function(){touched=true;upd();});upd();}
var DESK_SYM=FAILSYM6,DESK_CA=FAIL6;
function desk(){var S=document.getElementById('desk');if(!S)return;var sym=S.querySelector('.sym'),opts=S.querySelector('.deskopts');var cur=0,streak=0,clean=0,wrongEver=false,hit={},r=rng(7);
  function next(){cur=Math.floor(r()*DESK_SYM.length);sym.textContent='Симптом: '+DESK_SYM[cur];}
  opts.innerHTML=CHECK6.map(function(c,i){return '<button type="button" data-i="'+i+'">'+c+'</button>';}).join('');
  function upd(msg){board(S.querySelector('.board'),[['Серия правильных ответов',streak,streak>=3],['Угаданные пункты',Object.keys(hit).length+' / 5',Object.keys(hit).length===5],['Без ошибок',clean,clean>=5],['Недавно',msg||'—',msg?msg.indexOf('Правильно')===0:true]]);}
  opts.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){var i=+b.dataset.i,ok=i===DESK_CA[cur];
    if(ok){streak++;hit[i]=true;if(!wrongEver)clean++;}else{streak=0;wrongEver=true;clean=0;}
    say(S.querySelector('.talk'),[['doctor','e07','Доктор',ok?'Верно. Ты хорошо отметил место, где впервые возникает сбой.':'Давай снова пройдёмся по чек-листу сверху вниз.'],['haru','e10','Ассистент Хару','Правильный пункт: '+CHECK6[DESK_CA[cur]]],['fruitfly','e09','Исследователь дрозофил',FAILWHY6[cur]],['jupanbot','e20','AbaBot',ok?'Моя картинка снова стала материалом…':'Я думал, проблема в выражении лица!']]);
    upd((ok?'Правильно':'Неверно')+' · '+CHECK6[DESK_CA[cur]].slice(0,1));
    if(streak>=3)mark(S,0);if(Object.keys(hit).length===5)mark(S,1);if(clean>=5)mark(S,2);
    if(!wrongEver&&clean<5){}if(!ok&&clean===0)wrongEver=false;next();});});
  next();upd();}

/* ---- js_tail.js ---- */
/* 프롬프트 복사 버튼(직접 만들기 실습) */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.promptbox .copy');if(!b||b.closest('#workshop'))return;var pre=b.parentNode.querySelector('pre');if(!pre)return;var t=pre.textContent;
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){b.textContent='Скопировано';},function(){b.textContent='Выделите и скопируйте вручную';});else b.textContent='Выделите и скопируйте вручную';});
/* ===================== 퀴즈·지식 색인·꾸러미 ===================== */
function quiz(q){var ans=+q.getAttribute('data-ans');var fb=q.querySelector('.fb');var OK=q.querySelector('.qok'),NO=q.querySelector('.qno');q.querySelectorAll('.opts button').forEach(function(b,i){b.addEventListener('click',function(){q.querySelectorAll('.opts button').forEach(function(x){x.classList.remove('ok','no');});b.classList.add(i===ans?'ok':'no');fb.innerHTML=i===ans?'⭕ '+OK.innerHTML:'❌ '+NO.innerHTML;});});}
function kg(){var raw=document.getElementById('kg-raw');var mount=document.getElementById('kg-mount');if(!raw||!mount)return;var K=JSON.parse(raw.textContent);
  mount.innerHTML='<input class="kg-search" type="search"><div class="kg-list"></div>';var list=mount.querySelector('.kg-list'),inp=mount.querySelector('input');inp.placeholder='Поиск понятий (напр.: тень, складки, интенсивность)';inp.setAttribute('aria-label','Поиск по индексу знаний');
  var TY={Concept:'Понятие',Method:'Способ',Analogy:'Метафора',Application:'Использование',OpenQuestion:'Открытый вопрос'};var pre=document.body.getAttribute('data-root')||'';
  function render(){var qv=inp.value.trim().toLowerCase();list.innerHTML=K.nodes.filter(function(n){return !qv||(n.label.ko+' '+n.label.en+' '+n.definition.ko).toLowerCase().indexOf(qv)>=0;}).map(function(n){
    var nb=K.edges.filter(function(e){return e.s===n.id||e.o===n.id;}).map(function(e){var o=e.s===n.id?e.o:e.s;var m=K.nodes.filter(function(x){return x.id===o;})[0];return m?m.label.ko:'';}).filter(Boolean);
    return '<div class="kg-item"><span class="t">'+(TY[n.type]||n.type)+'</span><b>'+n.label.ko+'</b><span class="muted">'+n.label.en+'</span><div>'+n.definition.ko+'</div>'+(nb.length?'<div class="muted" style="font-size:12.5px">Соседи: '+nb.join(', ')+'</div>':'')+'<a href="'+pre+n.page+n.anchor+'">Перейти к объяснению →</a></div>';}).join('');}
  inp.addEventListener('input',render);render();var ex=document.getElementById('export-mount');if(!ex)return;
  ex.innerHTML='<div class="exp-btns"><button class="btn" data-x="json">kg.json</button><button class="btn" data-x="ld">JSON-LD</button><button class="btn" data-x="ttl">Turtle (Protégé)</button><button class="btn" data-x="csv">CSV (Neo4j·Gephi)</button><button class="btn" data-x="bib">BibTeX</button><button class="btn" data-x="ris">RIS</button></div>';
  function dl(name,text,type){var b=new Blob([text],{type:type||'text/plain'});var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);}
  var base=K.page;var refs=JSON.parse((document.getElementById('refs-csl')||{textContent:'[]'}).textContent);
  ex.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){var x=b.getAttribute('data-x');
    if(x==='json')dl(base+'.kg.json',JSON.stringify(K,null,2),'application/json');
    if(x==='ld')dl(base+'.jsonld',document.getElementById('kg-ld').textContent,'application/ld+json');
    if(x==='ttl'){var t='@prefix lab: <urn:lab:> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix skos: <http://www.w3.org/2004/02/skos/core#> .\n\n';K.nodes.forEach(function(n){t+='<urn:'+n.id+'> a lab:'+n.type+' ;\n  skos:prefLabel "'+n.label.ko+'"@ko , "'+n.label.en+'"@en ;\n  rdfs:comment "'+n.definition.ko.replace(/"/g,'\\"')+'"@ko .\n\n';});K.edges.forEach(function(e){t+='<urn:'+e.s+'> lab:'+e.p+' <urn:'+e.o+'> .\n';});dl(base+'.ttl',t,'text/turtle');}
    if(x==='csv'){var c='id,type,label_ko,label_en,anchor\n'+K.nodes.map(function(n){return [n.id,n.type,n.label.ko,n.label.en,n.page+n.anchor].map(function(v){return '"'+String(v).replace(/"/g,'""')+'"';}).join(',');}).join('\n');c+='\n\nsource,relation,target\n'+K.edges.map(function(e){return [e.s,e.p,e.o].join(',');}).join('\n');dl(base+'.csv',c,'text/csv');}
    if(x==='bib')dl(base+'.bib',refs.map(function(r){return '@misc{'+r.id+',\n  title = {'+r.title+'},\n  author = {'+r.author+'},\n  note = {'+(r.note||'')+'},\n  year = {'+r.year+'}\n}';}).join('\n\n'));
    if(x==='ris')dl(base+'.ris',refs.map(function(r){return 'TY  - GEN\nTI  - '+r.title+'\nAU  - '+r.author+'\nPY  - '+r.year+'\nN1  - '+(r.note||'')+'\nER  - ';}).join('\n'));});});}

function boot(){document.querySelectorAll('[data-panel]').forEach(function(h){var k=h.getAttribute('data-panel');if(P[k]){try{P[k](h);}catch(e){h.textContent='Не удалось загрузить эксперимент.';if(window.console)console.warn(k,e);}}});
  document.querySelectorAll('.quiz').forEach(quiz);kg();practice();
  var pr=document.getElementById('prog');if(pr)window.addEventListener('scroll',function(){var d=document.documentElement;pr.style.width=(100*d.scrollTop/Math.max(1,d.scrollHeight-d.clientHeight))+'%';},{passive:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();

})();
