/* SalonPad pack1 : Turbo Kart, Sumo Arena, Pêche Party, Bombe Party, Pluie de météores (style 16 bits) */
(function(){
var W=320,H=180,PI2=Math.PI*2,rnd=Math.random;
function R(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function rr(a,b){return a+rnd()*(b-a)}
function cl(v,a,b){return v<a?a:v>b?b:v}
function wrap(a){while(a>Math.PI)a-=PI2;while(a<-Math.PI)a+=PI2;return a}
/* état des touches par joueur : k.U/D/L/R/A/B = maintenu, k.pA... = appui à consommer via eat() */
function keys(){var K={};SP.players().forEach(function(p){K[p.id]={}});
 SP.input(function(p,v){var k=K[p.id];if(!k)return;var d=v[1]=='1';k[v[0]]=d;if(d)k['p'+v[0]]=1});return K}
function eat(k,n){var r=k['p'+n];k['p'+n]=0;return r}
var PT=[];
function spark(x,y,col,n,sp){for(var i=0;i<n;i++){var a=rnd()*PI2,s=rr(.3,1)*(sp||60);PT.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:rr(.3,.8),col:col})}}
function drawPT(c,dt){for(var i=PT.length-1;i>=0;i--){var q=PT[i];q.t-=dt;if(q.t<=0){PT.splice(i,1);continue}q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=60*dt;R(c,q.col,q.x,q.y,2,2)}}
function hills(c,t,col,base,amp,len,sp){c.fillStyle=col;for(var x=0;x<W;x+=4)c.fillRect(x,base+Math.sin((x+t*sp)/len)*amp,4,H)}
function sky(c,t,a,b){var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H);
 for(var i=0;i<28;i++)R(c,i%4?'#ffffff66':'#fff',((i*97-t*(2+i%3))%W+W)%W,(i*53)%90,1+(i%5==0),1+(i%5==0))}
function hud(c,extra){SP.players().forEach(function(p,i){var x=2+i*40;R(c,p.col,x,1,3,12);SP.text(c,p.name.slice(0,5),x+5,1,5,p.col);SP.text(c,''+p.score+(extra&&extra[p.id]?' '+extra[p.id]:''),x+5,8,5,'#fff')})}
/* petit bonhomme avec des yeux (pieds en x,y), f = regard -1/0/1 */
function guy(c,x,y,col,f,sq){var h=sq?6:9;R(c,'#0005',x-5,y-1,10,2);R(c,'#000',x-5,y-h-1,10,h+1);R(c,col,x-4,y-h,8,h);R(c,'#ffffff55',x-4,y-h,8,2);
 R(c,'#fff',x-3,y-h+2,3,3);R(c,'#fff',x+1,y-h+2,3,3);R(c,'#000',x-2+f,y-h+3,1,2);R(c,'#000',x+2+f,y-h+3,1,2)}
async function banner(c,t1,t2,col){c.fillStyle='#000c';c.fillRect(0,62,W,56);SP.text(c,t1,160,70,12,col||'#ffd166','center');if(t2)SP.text(c,t2,160,96,7,'#fff','center');await SP.sleep(2400)}
function fill(n,ps){var b=[];for(var i=ps.length;i<n;i++)b.push({p:null,id:'bot'+i,name:'BOT'+(i-ps.length+1),col:['#999','#bbb','#777','#ddd'][i%4]});return b}

/* ================= 1. TURBO KART ================= */
SP.add({id:'kart',icon:'🏎️',name:'Turbo Kart',desc:'3 tours, nitro et pièges !',color:'#ff5a36',run:async function(){
 var c=SP.canvas(W,H),K=keys(),d=SP.diff,ps=SP.players(),CX=160,CY=102,t=0,cars=[],oil=[],pads=[],order=[],endT=0,PTS=[10,7,5,3,2,1,1,1];
 SP.pad('pad');SP.music('action');
 function ell(a,rx,ry){return{x:CX+Math.cos(a)*rx,y:CY+Math.sin(a)*ry}}
 var all=ps.map(function(p){return{p:p,id:p.id,name:p.name,col:p.col}}).concat(fill(3,ps));
 all.forEach(function(o,i){var s=-i*.06,ln=i%2?100:126,q=ell(s,ln,ln*.43);o.x=q.x;o.y=q.y;o.a=Math.atan2(Math.cos(s)*ln*.43,-Math.sin(s)*ln);o.sp=0;o.nit=40;o.prog=s;o.la=s;o.spin=0;o.pc=0;o.fin=0;o.bot=!o.p;cars.push(o)});
 for(var i=0;i<2*d;i++){var q=ell(rr(.4,5.8),113,49);oil.push(q)}
 [.9,2.4,4.0,5.3].forEach(function(a){pads.push(ell(a,113,49))});
 // circuit pré-rendu
 var tr=document.createElement('canvas');tr.width=W;tr.height=H;var g=tr.getContext('2d');
 g.fillStyle='#2f9e44';g.fillRect(0,0,W,H);for(var i=0;i<260;i++)R(g,i%2?'#3bb455':'#278a3a',rnd()*W,rnd()*H,2,2);
 function E(rx,ry,col){g.fillStyle=col;g.beginPath();g.ellipse(CX,CY,rx,ry,0,0,PI2);g.fill()}
 E(152,76,'#fff');E(150,74,'#d33');g.setLineDash([6,6]);g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.ellipse(CX,CY,151,75,0,0,PI2);g.stroke();g.setLineDash([]);
 E(148,72,'#555');for(var i=0;i<500;i++)R(g,'#5f5f5f',rnd()*W,rnd()*H,2,1);E(80,28,'#d33');E(78,26,'#2f9e44');
 for(var i=0;i<14;i++)R(g,'#3bb455',CX-40+rnd()*80,CY-14+rnd()*28,3,2);
 for(var i=0;i<8;i++)for(var j=0;j<2;j++)R(g,(i+j)%2?'#fff':'#000',CX+80+i*8.5,CY-2+j*3,8,3);
 function onT(x,y){return Math.hypot((x-CX)/148,(y-CY)/72)<=1&&Math.hypot((x-CX)/78,(y-CY)/26)>=1}
 await SP.loop(function(dt){
  t+=dt;var humanLeft=0;
  cars.forEach(function(o,i){
   if(o.fin){o.sp*=.97;}
   var k=o.bot?null:K[o.id],st=0,br=0,nt=0;
   if(k&&!o.fin){st=(k.R?1:0)-(k.L?1:0);br=k.B;nt=k.A}
   else if(o.bot&&!o.fin){var q=ell(o.la+.35,113+Math.sin(i*5)*9,(113+Math.sin(i*5)*9)*.43);st=cl(wrap(Math.atan2(q.y-o.y,q.x-o.x)-o.a)*3,-1,1);nt=d>1&&o.nit>50}
   var on=onT(o.x,o.y),mx=(on?44:18)*(o.bot?.78+.09*d:1);
   if(nt&&o.nit>0&&!o.fin){mx*=1.55;o.nit-=35*dt;if(rnd()<.5)spark(o.x-Math.cos(o.a)*5,o.y-Math.sin(o.a)*5,'#ffb703',1,25)}
   if(br)mx=0;o.sp+=(mx-o.sp)*Math.min(1,dt*(br?3:1.6));
   if(o.spin>0){o.spin-=dt;o.a+=dt*12;o.sp*=.97}else o.a+=st*dt*2.7*(.35+Math.min(o.sp,44)/44*.8);
   o.x=cl(o.x+Math.cos(o.a)*o.sp*dt,3,W-3);o.y=cl(o.y+Math.sin(o.a)*o.sp*dt,18,H-3);
   var an=Math.atan2((o.y-CY)*113/49,o.x-CX);o.prog+=wrap(an-o.la);o.la=an;
   if(!o.fin&&o.prog>=3*PI2){o.fin=1;order.push(o);if(o.p){SP.score(o.p,PTS[order.length-1]||1);SP.sfx(order.length==1?'win':'ok')}if(!endT)endT=t}
   if(!o.p||o.fin)return;humanLeft++;
   o.pc-=dt;pads.forEach(function(q){if(o.pc<=0&&Math.hypot(q.x-o.x,q.y-o.y)<9){o.nit=Math.min(100,o.nit+45);o.sp+=14;o.pc=1;SP.sfx('power');spark(q.x,q.y,'#4dd4ff',8)}});
   oil.forEach(function(q){if(o.spin<=0&&Math.hypot(q.x-o.x,q.y-o.y)<7){o.spin=.8;SP.sfx('bad')}});
  });
  for(var i=0;i<cars.length;i++)for(var j=i+1;j<cars.length;j++){var a=cars[i],b=cars[j],dx=b.x-a.x,dy=b.y-a.y,dd=Math.hypot(dx,dy)||1;if(dd<8){var f=(8-dd)/2;a.x-=dx/dd*f;a.y-=dy/dd*f;b.x+=dx/dd*f;b.y+=dy/dd*f;if(a.p&&Math.abs(a.sp-b.sp)>10&&rnd()<.2)SP.sfx('hit')}}
  c.drawImage(tr,0,0);
  oil.forEach(function(q){R(c,'#111',q.x-4,q.y-2,8,4);R(c,'#334',q.x-2,q.y-3,4,2)});
  pads.forEach(function(q){var f=Math.floor(t*8)%2;R(c,f?'#4dd4ff':'#0aa',q.x-5,q.y-3,10,6);SP.text(c,'»',q.x-3,q.y-4,6,'#fff')});
  cars.forEach(function(o){c.save();c.translate(Math.round(o.x),Math.round(o.y));c.rotate(o.a);R(c,'#000',-6,-4,12,8);R(c,o.col,-5,-3,10,6);R(c,'#fff',2,-2,2,2);R(c,'#fff',2,1,2,2);R(c,'#000',3,-2,1,1);R(c,'#000',3,1,1,1);R(c,'#222',-6,-4,3,2);R(c,'#222',-6,3,3,2);c.restore()});
  drawPT(c,dt);
  var ex={};ps.forEach(function(p){var o=cars[ps.indexOf(p)];ex[p.id]=o.fin?'🏁':'T'+Math.min(3,Math.max(0,Math.floor(o.prog/PI2))+1)});
  hud(c,ex);
  cars.forEach(function(o){if(o.p){R(c,'#000',o.x-6,o.y-10,12,3);R(c,'#4dd4ff',o.x-5,o.y-9,10*cl(o.nit/100,0,1),1)}});
  return humanLeft==0||(endT&&t-endT>20)||t>200});
 if(!SP.alive)return;SP.music(null);
 await banner(c,'🏁 '+(order.length?order[0].name:'?')+' GAGNE !','Classement affiché sur ton téléphone');
}});

/* ================= 2. SUMO ARENA ================= */
SP.add({id:'sumo',icon:'🥋',name:'Sumo Arena',desc:'Pousse les autres dans la lave !',color:'#e63946',run:async function(){
 var c=SP.canvas(W,H),K=keys(),d=SP.diff,ps=SP.players(),CX=160,CY=102,wins={};
 SP.pad('pad');
 for(var r=1;r<=3;r++){
  if(!SP.alive)return;
  SP.music(r==3?'boss':'action');
  var es=ps.map(function(p){return{p:p,id:p.id,name:p.name,col:p.col}}).concat(fill(3,ps)),t=0,done=false,win=null,R0=72,n=es.length;
  es.forEach(function(e,i){var a=i/n*PI2+r;e.x=CX+Math.cos(a)*42;e.y=CY+Math.sin(a)*42;e.vx=e.vy=0;e.al=1;e.fall=0;e.cd=0;e.fx=1;e.fy=0;e.last=null;e.lt=0;e.bot=!e.p});
  await SP.loop(function(dt){
   t+=dt;var Rr=Math.max(28,R0-Math.max(0,t-3)*(1.4+.7*d));
   es.forEach(function(e){
    if(!e.al){e.fall+=dt;return}
    var k=e.bot?null:K[e.id],mx=0,my=0,dash=0;e.cd-=dt;e.lt-=dt;
    if(k){mx=(k.R?1:0)-(k.L?1:0);my=(k.D?1:0)-(k.U?1:0);dash=eat(k,'A')||eat(k,'B')}
    else{var tg=null,bd=1e9;es.forEach(function(o){if(o!==e&&o.al){var q=Math.hypot(o.x-e.x,o.y-e.y);if(q<bd){bd=q;tg=o}}});
     if(tg){mx=tg.x-e.x;my=tg.y-e.y;var l=Math.hypot(mx,my)||1;mx/=l;my/=l;if(d>1&&bd<24&&e.cd<=0&&rnd()<.05*d)dash=1}
     var dc=Math.hypot(e.x-CX,e.y-CY);if(d>=2&&dc>Rr-14){mx=(CX-e.x)/dc;my=(CY-e.y)/dc}}
    var l=Math.hypot(mx,my);if(l>0){mx/=l;my/=l;e.fx=mx;e.fy=my}
    var ac=e.bot?150+d*40:260;e.vx+=mx*ac*dt;e.vy+=my*ac*dt;
    if(dash&&e.cd<=0){e.vx+=e.fx*170;e.vy+=e.fy*170;e.cd=1.2;SP.sfx('jump');spark(e.x,e.y,'#fff',6,40)}
    e.vx-=e.vx*1.6*dt;e.vy-=e.vy*1.6*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;
   });
   for(var i=0;i<n;i++)for(var j=i+1;j<n;j++){var a=es[i],b=es[j];if(!a.al||!b.al)continue;var dx=b.x-a.x,dy=b.y-a.y,dd=Math.hypot(dx,dy)||1;
    if(dd<14){var nx=dx/dd,ny=dy/dd,ov=(14-dd)/2;a.x-=nx*ov;a.y-=ny*ov;b.x+=nx*ov;b.y+=ny*ov;
     var rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){var im=-rv*1.15;a.vx-=nx*im;a.vy-=ny*im;b.vx+=nx*im;b.vy+=ny*im;a.last=b;b.last=a;a.lt=b.lt=1.5;SP.sfx('hit');spark((a.x+b.x)/2,(a.y+b.y)/2,'#ffd166',7,70)}}}
   es.forEach(function(e){if(e.al&&Math.hypot(e.x-CX,e.y-CY)>Rr+2){e.al=0;SP.sfx('lose');spark(e.x,e.y,'#ff7b00',14,80);
    if(e.last&&e.last.p&&e.lt>0&&e.last.al){SP.score(e.last.p,2)}}});
   var alive=es.filter(function(e){return e.al}),hum=alive.filter(function(e){return e.p});
   if(!done&&(alive.length<=1||(!hum.length&&alive.length<2)||t>100)){done=true;win=alive.length==1?alive[0]:null;if(win&&win.p){SP.score(win.p,6);SP.sfx('win')}done=t+1.2}
   // dessin
   var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2b0a1a');g.addColorStop(1,'#c2410c');c.fillStyle=g;c.fillRect(0,0,W,H);
   hills(c,t,'#4a0e1e',120,6,22,10);hills(c,t,'#7a1b12',142,5,14,24);
   for(var i=0;i<14;i++){var by=H-((t*14+i*37)%80);R(c,'#ffb703',(i*61)%W,by,2,2)}
   c.fillStyle='#000';c.beginPath();c.arc(CX,CY+6,Rr+3,0,PI2);c.fill();
   c.fillStyle=Rr<42&&Math.floor(t*6)%2?'#a33':'#8d6e63';c.beginPath();c.arc(CX,CY,Rr+2,0,PI2);c.fill();
   c.fillStyle='#d7ccc8';c.beginPath();c.arc(CX,CY,Rr-2,0,PI2);c.fill();
   c.strokeStyle='#b0a090';c.lineWidth=1;c.beginPath();c.arc(CX,CY,Math.max(4,Rr*.5),0,PI2);c.stroke();
   es.slice().sort(function(a,b){return a.y-b.y}).forEach(function(e){if(e.fall>.9)return;var fy=e.al?0:e.fall*70;c.globalAlpha=e.al?1:1-e.fall;if(e.al&&e.cd>1)R(c,'#fff8',e.x-7,e.y-12,14,2);
    guy(c,e.x,e.y+fy,e.col,e.fx>.3?1:e.fx<-.3?-1:0);c.globalAlpha=1;R(c,e.col,e.x-5,e.y-14+fy,10,1)});
   drawPT(c,dt);
   var ex={};ps.forEach(function(p){ex[p.id]=es.filter(function(e){return e.p==p})[0].al?'':'☠'});hud(c,ex);
   SP.text(c,'MANCHE '+r+'/3',W-4,170,6,'#fff','right');
   return done&&t>done});
  if(!SP.alive)return;
  await banner(c,win?win.name+' REMPORTE LA MANCHE':'ÉGALITÉ !','Manche '+r+' sur 3',win?win.col:'#fff');
 }
 SP.music(null);
}});

/* ================= 3. PÊCHE PARTY ================= */
SP.add({id:'fish',icon:'🎣',name:'Pêche Party',desc:'Pêche les gros poissons, évite les pièges !',color:'#2a9df4',run:async function(){
 var c=SP.canvas(W,H),K=keys(),d=SP.diff,ps=SP.players(),t=0,T=85-5*d,fs=[],gain={},SURF=46,TYPES=[
  {n:'sardine',v:1,col:'#9ad0ff',w:10,h:5,y0:56,y1:90,sp:34},{n:'bar',v:3,col:'#ffd166',w:13,h:6,y0:80,y1:130,sp:26},{n:'or',v:8,col:'#ffcc00',w:12,h:6,y0:128,y1:168,sp:58},
  {n:'botte',v:-2,col:'#7a5230',w:9,h:9,y0:60,y1:165,sp:14},{n:'meduse',v:-3,col:'#ff7be5',w:10,h:9,y0:70,y1:150,sp:18}];
 SP.pad('pad');SP.music('chill');
 var P=ps.map(function(p,i){gain[p.id]=0;return{p:p,x:30+(W-60)*(i+.5)/ps.length,y:SURF,it:null,stun:0}});
 function spawn(left){var r=rnd(),pb=.08+.03*d,pj=.07+.07*d,ty;
  if(r<pb)ty=TYPES[3];else if(r<pb+pj)ty=TYPES[4];else{r=rnd();ty=r<.5?TYPES[0]:r<.82?TYPES[1]:TYPES[2]}
  var dir=rnd()<.5?1:-1,sp=ty.sp*(.8+.2*d)*rr(.8,1.2);
  fs.push({t:ty,x:left?(dir>0?-14:W+14):(rnd()*W),y:rr(ty.y0,ty.y1),vx:dir*sp,ph:rnd()*6,by:0,got:null})}
 for(var i=0;i<12+ps.length*2;i++)spawn(false);
 function fishSpr(f){var T=f.t,x=Math.round(f.x),y=Math.round(f.y),s=f.vx>0?1:-1;
  if(T.n=='botte'){R(c,'#000',x-3,y-6,8,12);R(c,T.col,x-2,y-5,6,10);R(c,T.col,x+(s>0?1:-6),y+1,7,5);R(c,'#a8774a',x-2,y-5,6,2);return}
  if(T.n=='meduse'){R(c,'#000',x-6,y-5,12,7);R(c,T.col,x-5,y-4,10,5);R(c,'#fff',x-3,y-3,2,2);R(c,'#fff',x+1,y-3,2,2);R(c,'#000',x-2,y-2,1,1);R(c,'#000',x+2,y-2,1,1);
   for(var i=0;i<4;i++)R(c,'#ff9be9',x-4+i*3,y+2,1,3+((Math.floor(t*6)+i)%3));return}
  R(c,'#000',x-T.w/2-1,y-T.h/2-1,T.w+2,T.h+2);R(c,T.col,x-T.w/2,y-T.h/2,T.w,T.h);R(c,'#ffffff55',x-T.w/2+1,y-T.h/2,T.w-3,1);
  var tx=s>0?x-T.w/2-3:x+T.w/2+1,fl=Math.floor(t*8+f.ph)%2;R(c,T.col,tx,y-2-fl,3,4+fl*2);
  var ex=s>0?x+T.w/2-4:x-T.w/2+2;R(c,'#fff',ex,y-2,2,2);R(c,'#000',ex+(s>0?1:0),y-1,1,1);if(T.n=='or'&&Math.floor(t*10)%3==0)R(c,'#fff',x-2,y-3,1,1)}
 await SP.loop(function(dt){
  t+=dt;
  P.forEach(function(q){var k=K[q.p.id];q.stun-=dt;
   if(q.stun>0){q.y=Math.max(SURF,q.y-30*dt);return}
   q.x=cl(q.x+((k.R?1:0)-(k.L?1:0))*62*dt,6,W-6);
   if(q.it){q.y-=(q.it.t.n=='or'?50:62)*dt;q.it.x=q.x;q.it.y=q.y+5;}
   else if(k.A||k.D){q.y=Math.min(172,q.y+78*dt)}else q.y=Math.max(SURF,q.y-95*dt);
   if(q.it&&q.y<=SURF){var v=q.it.t.v;SP.score(q.p,v);gain[q.p.id]+=v;SP.sfx(v>0?'coin':'bad');spark(q.x,SURF,v>0?'#ffd166':'#888',8);fs.splice(fs.indexOf(q.it),1);q.it=null;q.y=SURF}
   if(!q.it&&q.y>SURF+8)for(var i=0;i<fs.length;i++){var f=fs[i];if(f.got)continue;
    if(Math.abs(f.x-q.x)<f.t.w/2+3&&Math.abs(f.y-(q.y+3))<f.t.h/2+4){
     if(f.t.n=='meduse'){q.stun=1.6;SP.score(q.p,-3);gain[q.p.id]-=3;SP.sfx('hit');spark(q.x,q.y,'#ff7be5',10);fs.splice(i,1)}
     else{f.got=q;q.it=f;SP.sfx(f.t.n=='botte'?'bad':'tick')}break}}
  });
  for(var i=fs.length-1;i>=0;i--){var f=fs[i];if(f.got)continue;f.x+=f.vx*dt;f.ph+=dt;if(f.t.n=='meduse')f.y+=Math.sin(t*2+f.ph)*14*dt;
   if(f.x<-20||f.x>W+20){fs.splice(i,1);spawn(true)}}
  // dessin : ciel, soleil, montagnes (parallaxe), mer
  var g=c.createLinearGradient(0,0,0,SURF);g.addColorStop(0,'#ff9e5e');g.addColorStop(1,'#ffe9a8');c.fillStyle=g;c.fillRect(0,0,W,SURF);
  R(c,'#fff4b0',250,10,16,16);R(c,'#fff',254,14,5,5);hills(c,t,'#c9708a',34,6,40,3);hills(c,t,'#a04d6b',40,4,24,7);
  for(var i=0;i<3;i++)R(c,'#ffffffaa',((i*140-t*6)%380+380)%380-40,10+i*9,26,4);
  g=c.createLinearGradient(0,SURF,0,H);g.addColorStop(0,'#35b6ff');g.addColorStop(1,'#04245a');c.fillStyle=g;c.fillRect(0,SURF,W,H-SURF);
  for(var x=0;x<W;x+=4)R(c,'#bdeaff',x,SURF+Math.sin((x+t*40)/9)*1.5,4,2);
  for(var i=0;i<14;i++)R(c,'#ffffff44',(i*53+Math.sin(t+i)*5)%W,H-((t*12+i*29)%130),2,2);
  R(c,'#c9a25a',0,172,W,8);for(var x=0;x<W;x+=14){var hh=10+(x*7%9);R(c,'#2e9b4b',x+Math.sin(t*2+x)*2,172-hh,2,hh)}
  fs.forEach(fishSpr);
  P.forEach(function(q){var by=SURF-4;R(c,'#000',q.x-9,by,18,6);R(c,q.p.col,q.x-8,by,16,4);R(c,'#fff',q.x-1,by-9,1,9);guy(c,q.x,by+1,q.p.col,0);
   R(c,'#fffa',q.x,by-3,1,Math.max(1,q.y-by+3));R(c,'#fff',q.x-1,q.y+1,3,1);R(c,'#fff',q.x-1,q.y,1,3);if(q.stun>0&&Math.floor(t*10)%2)SP.text(c,'⚡',q.x-4,q.y-6,6,'#ff0')});
  drawPT(c,dt);hud(c);R(c,'#000',0,172,W,8);R(c,'#ffd166',0,174,W*cl((T-t)/T,0,1),3);
  return t>=T});
 if(!SP.alive)return;SP.music(null);
 var b=P.slice().sort(function(a,b){return gain[b.p.id]-gain[a.p.id]})[0];
 await banner(c,'🎣 '+b.p.name+' EST LE ROI !',gain[b.p.id]+' points de pêche',b.p.col);
}});

/* ================= 4. BOMBE PARTY ================= */
SP.add({id:'bomb',icon:'💣',name:'Bombe Party',desc:'Pose des bombes, détruis tes proches !',color:'#f4a300',run:async function(){
 var c=SP.canvas(W,H),K=keys(),d=SP.diff,ps=SP.players(),GW=21,GH=11,C=14,OX=13,OY=24,SPW=[[1,1],[19,9],[19,1],[1,9],[10,1],[10,9],[1,5],[19,5]],DIR=[[0,-1],[0,1],[-1,0],[1,0]];
 SP.pad('pad');
 for(var rd=1;rd<=2;rd++){
  if(!SP.alive)return;SP.music(rd==1?'action':'boss');
  var G=[],bombs=[],fl=[],pw=[],t=0,end=0,win=null,bt=0;
  for(var y=0;y<GH;y++){G[y]=[];for(var x=0;x<GW;x++)G[y][x]=(x==0||y==0||x==GW-1||y==GH-1||(x%2==0&&y%2==0))?1:(rnd()<.45+.08*d?2:0)}
  var es=ps.map(function(p){return{p:p,id:p.id,name:p.name,col:p.col}}).concat(fill(4,ps));
  es.forEach(function(e,i){var s=SPW[i];e.gx=e.tx=s[0];e.gy=e.ty=s[1];e.mv=0;e.al=1;e.nb=1;e.rg=2;e.spd=4.6;e.bot=!e.p;e.f=0;e.th=0;e.dx=e.dy=0;
   for(var j=-2;j<=2;j++)for(var k=-2;k<=2;k++){var X=s[0]+j,Y=s[1]+k;if(Math.abs(j)+Math.abs(k)<=2&&G[Y]&&G[Y][X]==2)G[Y][X]=0}});
  function bombAt(x,y){for(var i=0;i<bombs.length;i++)if(bombs[i].x==x&&bombs[i].y==y)return bombs[i]}
  function blocked(x,y,e){return G[y][x]||(bombAt(x,y)&&!bombAt(x,y).pass[e.id])}
  function blast(x,y,r,real,own){var out=[[x,y]];DIR.forEach(function(v){for(var i=1;i<=r;i++){var X=x+v[0]*i,Y=y+v[1]*i;if(G[Y][X]==1)break;out.push([X,Y]);
    if(G[Y][X]==2){if(real){G[Y][X]=0;if(own&&own.p)SP.score(own.p,1);if(rnd()<.3)pw.push({x:X,y:Y,k:['r','b','s'][Math.floor(rnd()*3)]});spark(OX+X*C+7,OY+Y*C+7,'#c2652b',5)}break}}});return out}
  function boom(b){if(b.dead)return;b.dead=1;SP.sfx('explode');blast(b.x,b.y,b.r,1,b.o).forEach(function(q){fl.push({x:q[0],y:q[1],t:.45,o:b.o});
    var o=bombAt(q[0],q[1]);if(o&&!o.dead)o.t=0;for(var i=pw.length-1;i>=0;i--)if(pw[i].x==q[0]&&pw[i].y==q[1]&&!(q[0]==b.x&&q[1]==b.y))pw.splice(i,1)})}
  function danger(){var s={};bombs.forEach(function(b){blast(b.x,b.y,b.r,0).forEach(function(q){s[q[0]+','+q[1]]=1})});fl.forEach(function(f){s[f.x+','+f.y]=1});return s}
  function bfs(e,ok){var q=[[e.gx,e.gy,null]],seen={},h=0;seen[e.gx+','+e.gy]=1;
   while(h<q.length){var n=q[h++];if(h>1&&ok(n[0],n[1]))return n[2]||[0,0];if(h>60)break;
    DIR.forEach(function(v){var X=n[0]+v[0],Y=n[1]+v[1],k=X+','+Y;if(!seen[k]&&!blocked(X,Y,e)){seen[k]=1;q.push([X,Y,n[2]||v])}})}return null}
  function think(e){var dg=danger(),here=dg[e.gx+','+e.gy];e.th=.18+.1*(3-d)*rnd();e.dx=e.dy=0;
   if(here){var s=bfs(e,function(x,y){return!dg[x+','+y]});if(s){e.dx=s[0];e.dy=s[1]}return}
   var near=0;DIR.forEach(function(v){if(G[e.gy+v[1]][e.gx+v[0]]==2)near=1});
   es.forEach(function(o){if(o!==e&&o.al&&Math.abs(o.gx-e.gx)+Math.abs(o.gy-e.gy)<=3)near=1});
   if(near&&e.nb>0&&rnd()<.35+.15*d){var d2={};for(var k in dg)d2[k]=1;blast(e.gx,e.gy,e.rg,0).forEach(function(q){d2[q[0]+','+q[1]]=1});
    var s2=bfs(e,function(x,y){return!d2[x+','+y]&&(x!=e.gx||y!=e.gy)});if(s2){drop(e);return}}
   var opts=DIR.filter(function(v){return!blocked(e.gx+v[0],e.gy+v[1],e)&&!dg[(e.gx+v[0])+','+(e.gy+v[1])]});
   if(opts.length){var v=(e.l&&rnd()<.6&&opts.indexOf(e.l)>=0)?e.l:opts[Math.floor(rnd()*opts.length)];e.l=v;e.dx=v[0];e.dy=v[1]}}
  function drop(e){var X=e.mv>.5?e.tx:e.gx,Y=e.mv>.5?e.ty:e.gy;if(e.nb<=0||bombAt(X,Y))return;e.nb--;var b={x:X,y:Y,t:2.1,r:e.rg,o:e,pass:{}};b.pass[e.id]=1;bombs.push(b);SP.sfx('tick')}
  await SP.loop(function(dt){
   t+=dt;
   es.forEach(function(e){if(!e.al)return;var k=e.bot?null:K[e.id];
    if(!e.mv){if(k){e.dx=e.dy=0;if(k.U)e.dy=-1;else if(k.D)e.dy=1;else if(k.L)e.dx=-1;else if(k.R)e.dx=1}else{e.th-=dt;if(e.th<=0)think(e)}
     if((e.dx||e.dy)&&!blocked(e.gx+e.dx,e.gy+e.dy,e)){e.tx=e.gx+e.dx;e.ty=e.gy+e.dy;e.mv=.001;e.f=e.dx||e.f}}
    if(k&&(eat(k,'A')||eat(k,'B')))drop(e);else if(e.bot&&e.mv&&e.th<=0)e.th=0;
    if(e.mv){e.mv+=dt*e.spd;if(e.mv>=1){e.gx=e.tx;e.gy=e.ty;e.mv=0;
     for(var i=pw.length-1;i>=0;i--)if(pw[i].x==e.gx&&pw[i].y==e.gy){var q=pw[i].k;if(q=='r')e.rg++;if(q=='b'){e.nb++;e.mx=1}if(q=='s')e.spd+=.7;pw.splice(i,1);SP.sfx('power')}}}
    bombs.forEach(function(b){if(b.pass[e.id]&&!(e.gx==b.x&&e.gy==b.y)&&!(e.tx==b.x&&e.ty==b.y&&e.mv<.5))delete b.pass[e.id]});
   });
   for(var i=bombs.length-1;i>=0;i--){var b=bombs[i];b.t-=dt;if(b.t<=0){boom(b);bombs.splice(i,1);b.o.nb++}}
   for(var i=fl.length-1;i>=0;i--){fl[i].t-=dt;if(fl[i].t<=0)fl.splice(i,1)}
   es.forEach(function(e){if(!e.al)return;var cx=e.mv>.5?e.tx:e.gx,cy=e.mv>.5?e.ty:e.gy;
    for(var i=0;i<fl.length;i++)if(fl[i].x==cx&&fl[i].y==cy){e.al=0;SP.sfx('lose');spark(OX+cx*C+7,OY+cy*C+5,e.col,16,80);var o=fl[i].o;if(o&&o!==e&&o.p)SP.score(o.p,3);break}});
   var al=es.filter(function(e){return e.al}),hu=al.filter(function(e){return e.p});
   if(!end&&(al.length<=1||!hu.length||t>100)){win=al.length==1?al[0]:null;if(win&&win.p){SP.score(win.p,8);SP.sfx('win')}end=t+1.5}
   // dessin
   R(c,'#1b1233',0,0,W,H);for(var y=0;y<GH;y++)for(var x=0;x<GW;x++){var px=OX+x*C,py=OY+y*C,v=G[y][x];
    R(c,(x+y)%2?'#3d8b4f':'#459a58',px,py,C,C);
    if(v==1){R(c,'#2d2d4a',px,py,C,C);R(c,'#7777a8',px,py,C,2);R(c,'#7777a8',px,py,2,C);R(c,'#14142a',px,py+C-2,C,2);R(c,'#14142a',px+C-2,py,2,C);R(c,'#555585',px+4,py+4,C-8,C-8)}
    else if(v==2){R(c,'#8c3b1a',px,py,C,C);R(c,'#d9772f',px+1,py+1,C-2,C-2);R(c,'#8c3b1a',px,py+6,C,1);R(c,'#8c3b1a',px+6,py+1,1,5);R(c,'#8c3b1a',px+3,py+7,1,6);R(c,'#f0a15a',px+1,py+1,C-2,1)}}
   pw.forEach(function(q){var px=OX+q.x*C,py=OY+q.y*C+Math.sin(t*6)*1,col=q.k=='r'?'#ff7b00':q.k=='b'?'#4dd4ff':'#5cf28a';R(c,'#000',px+2,py+2,10,10);R(c,col,px+3,py+3,8,8);SP.text(c,q.k=='r'?'R':q.k=='b'?'B':'S',px+4,py+4,5,'#000')});
   bombs.forEach(function(b){var px=OX+b.x*C,py=OY+b.y*C,s=Math.floor(t*6)%2;R(c,'#000',px+2+s*0,py+3,10,10);R(c,'#223',px+3,py+4,8,8);R(c,'#fff',px+4,py+5,2,2);R(c,'#fff',px+8,py+5,2,2);R(c,'#000',px+5,py+6,1,1);R(c,'#000',px+9,py+6,1,1);R(c,b.t<.7&&s?'#f33':'#ffd166',px+7,py+1,2,2)});
   fl.forEach(function(f){var px=OX+f.x*C,py=OY+f.y*C,a=f.t/.45;R(c,'#ff4d00',px,py,C,C);R(c,'#ffb703',px+2,py+2,C-4,C-4);if(a>.4)R(c,'#fff6c0',px+4,py+4,C-8,C-8)});
   es.slice().sort(function(a,b){return a.gy-b.gy}).forEach(function(e){if(!e.al)return;var m=e.mv,px=OX+(e.gx+(e.tx-e.gx)*m)*C+7,py=OY+(e.gy+(e.ty-e.gy)*m)*C+13;guy(c,px,py,e.col,e.f)});
   drawPT(c,dt);hud(c);SP.text(c,'MANCHE '+rd+'/2  ⏱'+Math.max(0,Math.ceil(100-t)),W-2,2,5,'#fff','right');
   return end&&t>end});
  if(!SP.alive)return;
  await banner(c,win?win.name+' GAGNE !':'MATCH NUL !','Manche '+rd+' sur 2',win?win.col:'#fff');
 }
 SP.music(null);
}});

/* ================= 5. PLUIE DE MÉTÉORES ================= */
SP.add({id:'meteor',icon:'☄️',name:'Pluie de météores',desc:'Esquive, saute, ramasse les étoiles !',color:'#9b5de5',run:async function(){
 var c=SP.canvas(W,H),K=keys(),d=SP.diff,ps=SP.players(),t=0,GY=150,ms=[],sts=[],nx=1,ns=2,end=0,bonus=0,hurt=0,sec=0,order=[];
 SP.pad('pad');SP.music('boss');
 var P=ps.map(function(p,i){return{p:p,x:25+(W-50)*(i+.5)/ps.length,y:GY,vy:0,lv:d==3?2:3,inv:0,al:1,f:1,run:0}});
 function met(){var big=d>1&&rnd()<.1+.05*d,r=big?7:rr(3,5),vy=70+t*.9+d*22+rr(0,30)*(big?-.5:1),vx=rr(-30,30);ms.push({x:rr(8,W-8),y:-10,vx:vx,vy:vy,r:r,g:0,big:big})}
 function met2(m){return Math.round(m.x+m.vx*(GY-m.y)/m.vy)}
 function ball(m,col){var r=Math.round(m.r),x=Math.round(m.x),y=Math.round(m.y);R(c,'#000',x-r,y-r+1,2*r,2*r-2);R(c,'#000',x-r+1,y-r,2*r-2,2*r);R(c,col,x-r+1,y-r+1,2*r-2,2*r-2);R(c,'#ffd166',x-r+2,y-r+2,2*r-5,2*r-5);
  if(r>=4){R(c,'#fff',x-2,y-1,2,2);R(c,'#fff',x+1,y-1,2,2);R(c,'#000',x-1,y,1,1);R(c,'#000',x+2,y,1,1)}}
 await SP.loop(function(dt){
  t+=dt;sec+=dt;var al=P.filter(function(q){return q.al});
  P.forEach(function(q){if(!q.al)return;var k=K[q.p.id],dx=(k.R?1:0)-(k.L?1:0);q.inv-=dt;q.x=cl(q.x+dx*88*dt,6,W-6);if(dx){q.f=dx;q.run+=dt*12}
   if((eat(k,'A')||eat(k,'U')||eat(k,'B'))&&q.y>=GY-.1){q.vy=-195;SP.sfx('jump')}
   q.vy+=540*dt;q.y+=q.vy*dt;if(q.y>GY){q.y=GY;q.vy=0}
   for(var i=sts.length-1;i>=0;i--){var s=sts[i];if(Math.abs(s.x-q.x)<9&&Math.abs(s.y-(q.y-5))<10){sts.splice(i,1);SP.score(q.p,3);SP.sfx('coin');spark(s.x,s.y,'#ffd166',8,50)}}
   if(q.inv<=0)for(var i=0;i<ms.length;i++){var m=ms[i];if(Math.abs(m.x-q.x)<m.r+3&&m.y>q.y-12-m.r&&m.y<q.y+m.r){q.lv--;q.inv=1.4;SP.sfx('hit');spark(q.x,q.y-5,'#ff4d4d',12,80);hurt=.15;ms.splice(i,1);
    if(q.lv<=0){q.al=0;order.push(q);SP.sfx('lose');spark(q.x,q.y-5,q.p.col,20,100)}break}}});
  if(sec>=1){sec-=1;al.forEach(function(q){SP.score(q.p,1)})}
  nx-=dt;if(nx<=0){met();nx=Math.max(.16,(.95-.18*d)-t*.006)}
  ns-=dt;if(ns<=0){ns=rr(1.5,3.5);sts.push({x:rr(14,W-14),y:rr(70,135),ph:rnd()*6,by:0})}
  for(var i=ms.length-1;i>=0;i--){var m=ms[i];m.vy+=m.g*dt;m.x+=m.vx*dt;m.y+=m.vy*dt;if(rnd()<.6)PT.push({x:m.x,y:m.y-m.r,vx:rr(-8,8),vy:-10,t:.3,col:'#ff7b00'});
   if(m.y>=GY&&m.vy>0){ms.splice(i,1);spark(m.x,GY,'#ff9f1c',m.big?12:5,60);if(m.big){SP.sfx('explode');if(d>2)for(var j=-1;j<=1;j+=2)ms.push({x:m.x,y:GY-2,vx:j*55,vy:-110,r:3,g:320,big:0})}}
   else if(m.x<-10||m.x>W+10)ms.splice(i,1)}
  for(var i=sts.length-1;i>=0;i--){sts[i].ph+=dt;if(sts[i].ph>14)sts.splice(i,1)}
  if(hurt>0)hurt-=dt;
  // dessin
  sky(c,t,'#1a0b3d','#e2587a');R(c,'#fff2c0',40,22,18,18);R(c,'#e2d6a0',46,28,5,5);R(c,'#e2d6a0',50,34,4,3);
  hills(c,t,'#3b1f66',112,10,34,6);hills(c,t,'#2a1450',128,6,20,16);
  for(var x=0;x<W;x+=16){var bx=((x-t*10)%336+336)%336-16;R(c,'#1d0d3a',bx,118+(x*7%5)*3,10,40)}
  R(c,'#4a2c1a',0,GY,W,H-GY);R(c,'#5fbf4a',0,GY,W,3);R(c,'#3a8f35',0,GY+3,W,1);for(var x=0;x<W;x+=8)R(c,'#6b3d22',x,GY+6+(x/8%2)*5,5,2);
  ms.forEach(function(m){if(m.g==0){var lx=met2(m);R(c,'#0007',lx-m.r,GY+1,m.r*2,2)}});
  sts.forEach(function(s){var by=Math.sin(s.ph*3)*2,x=Math.round(s.x),y=Math.round(s.y+by);R(c,'#000',x-4,y-1,9,3);R(c,'#000',x-1,y-4,3,9);R(c,'#ffd166',x-3,y,7,1);R(c,'#ffd166',x,y-3,1,7);R(c,'#fff',x-1,y-1,3,3);if(Math.floor(s.ph*6)%2)R(c,'#fff',x+3,y-4,1,1)});
  ms.forEach(function(m){ball(m,m.big?'#e63946':'#ff7b00')});
  P.forEach(function(q){if(!q.al)return;if(q.inv>0&&Math.floor(t*14)%2)return;guy(c,q.x,q.y,q.p.col,q.f,0);
   for(var i=0;i<q.lv;i++)R(c,q.p.col,q.x-6+i*5,q.y-17,3,3)});
  drawPT(c,dt);
  var ex={};P.forEach(function(q){ex[q.p.id]=q.al?'♥'+q.lv:'☠'});hud(c,ex);
  if(hurt>0){c.fillStyle='#f003';c.fillRect(0,0,W,H)}
  if(!end){var a2=P.filter(function(q){return q.al}).length;if(a2==0||(P.length>1&&a2==1)||t>110){end=t+1.2;if(a2==1&&P.length>1){bonus=P.filter(function(q){return q.al})[0];SP.score(bonus.p,10);SP.sfx('win')}}}
  return end&&t>end});
 if(!SP.alive)return;SP.music(null);
 var best=ps.slice().sort(function(a,b){return b.score-a.score})[0];
 await banner(c,bonus?'☄️ '+bonus.p.name+' SURVIT !':'☄️ FIN DE LA PLUIE',bonus?'Dernier survivant +10':'Meilleur score : '+best.name,bonus?bonus.p.col:best.col);
}});
})();
