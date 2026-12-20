/* SalonPad - 10 classiques 16 bits (quiz, labyrinthe, réflexe, V/F, clics, plateforme, conquête, serpents, calcul, simon). JS ancien Chrome. */
(function(){
var W=320,H=180;
function ri(n){return Math.floor(Math.random()*n)}
function R(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x|0,y|0,w|0,h|0)}
function T(c,s,x,y,z,col,al){SP.text(c,String(s),x|0,y|0,z,col,al)}
function sl(ms){return SP.sleep(ms).then(function(){return SP.alive})}
function mix(a,b,t){var f=function(s,i){return parseInt(s.substr(1+i*2,2),16)};return 'rgb('+[0,1,2].map(function(i){return Math.round(f(a,i)+(f(b,i)-f(a,i))*t)})+')'}
function grad(c,y,h,a,b,n){n=n||8;for(var i=0;i<n;i++)R(c,mix(a,b,i/(n-1)),0,y+i*h/n,W,Math.ceil(h/n)+1)}
function disc(c,col,cx,cy,r){for(var j=-r;j<=r;j++){var w=Math.floor(Math.sqrt(r*r-j*j));R(c,col,cx-w,cy+j,2*w+1,1)}}
function hill(c,col,cx,base,rw,rh){for(var j=0;j<rh;j++){var w=Math.floor(rw*Math.sqrt(1-Math.pow((rh-j)/rh,2)));R(c,col,cx-w,base-rh+j,2*w,1)}}
function tri(c,col,cx,base,hh,hw){for(var j=0;j<hh;j++){var w=Math.floor(j*hw/hh);R(c,col,cx-w,base-hh+j,2*w+1,1)}}
function mkc(w,h,fn){var v=document.createElement('canvas');v.width=w;v.height=h;var x=v.getContext('2d');x.imageSmoothingEnabled=false;fn(x);return v}
function hud(c,fn){var P=SP.players(),n=P.length,z=n>4?6:7,cw=W/Math.min(4,n||1);R(c,'rgba(0,0,0,.65)',0,0,W,n>4?20:11);
 P.forEach(function(p,i){var x=4+(i%4)*cw,y=2+(i>3?9:0);R(c,p.col,x,y,3,z);T(c,p.name.slice(0,5)+' '+(fn?fn(p):p.score),x+5,y,z,p.col)})}
function banner(c,s,col){R(c,'rgba(0,0,0,.7)',0,72,W,34);T(c,s,160,84,12,col||'#ffd166','center')}
function keys(fn){var K={};SP.input(function(p,v){if(typeof v!='string')return;var k=K[p.id]||(K[p.id]={}),dn=v[1]=='1';k[v[0]]=dn;if(dn&&fn)fn(p,v[0])});return K}
function kk(K,p){return K[p.id]||(K[p.id]={})}
function pts(order){return order.length?[100,60,40,25,15,10,5,5]:[]}
function esc(s){return String(s).replace(/[<>&]/g,'')}

/* ================= QUIZ / VRAI-FAUX ================= */
async function qa(type,n,mus,tl){
 SP.music(mus);var Q=SP.questions(type,n),L=type=='vf'?2:4,base=type=='vf'?10:20;
 for(var i=0;i<Q.length;i++){
  if(!SP.alive)return;
  var q=Q[i],ans={},t0=Date.now(),P=SP.players();
  SP.pad('choice',{labels:q.a.map(function(x){return String(x).slice(0,30)})});
  SP.screen('<div style="font-size:1vw;opacity:.8;margin-bottom:2vh">'+(q.cat?esc(q.cat).toUpperCase()+' · ':'')+'QUESTION '+(i+1)+'/'+Q.length+'</div><div class=q>'+esc(q.q)+'</div><div class=ans>'+
   q.a.map(function(a,j){return '<div class=c'+j+' id=a'+j+'>'+['▲','◆','●','■'][j]+' '+esc(a)+'</div>'}).join('')+'</div>'+
   '<div style="width:85vw;height:3vh;border:4px solid #000;background:#0008;margin-top:3vh"><div id=tb style="height:100%;width:100%;background:#5cf28a"></div></div><div id=who style="margin-top:2vh;font-size:1vw"></div>');
  var who=function(f){var w=document.getElementById('who');if(w)w.innerHTML=P.map(function(p){return '<span style="color:'+p.col+'">'+f(p)+'</span>'}).join('&nbsp;&nbsp;&nbsp;')};
  var upd=function(){who(function(p){return (ans[p.id]?'●':'○')+' '+p.name})};upd();
  SP.input(function(p,v){if(typeof v=='number'&&v>=0&&v<L&&!ans[p.id]&&P.indexOf(p)>=0){ans[p.id]={v:v,t:Date.now()-t0};SP.sfx('select');upd()}});
  while(Date.now()-t0<tl*1000&&!P.every(function(p){return ans[p.id]})){
   var f=1-(Date.now()-t0)/(tl*1000),b=document.getElementById('tb');if(b){b.style.width=f*100+'%';b.style.background=f<.3?'#e53935':'#5cf28a'}
   if(f<.3&&Math.floor(f*1000)%100<12)SP.sfx('tick');
   if(!await sl(100))return}
  SP.input(null);
  for(var j=0;j<L;j++){var e=document.getElementById('a'+j);if(e){if(j!=q.g)e.style.opacity=.2;else{e.style.outline='6px solid #fff';e.style.transform='scale(1.05)'}}}
  var any=0,res={};
  P.forEach(function(p){var a=ans[p.id],ok=a&&a.v==q.g,g=0;if(ok){g=base+Math.round(base*1.5*Math.max(0,1-a.t/(tl*1000)));any=1;SP.score(p,g)}
   res[p.id]=ok?'+'+g:(a?'✗':'…');SP.pad('wait',{text:ok?'✅ Bravo !<br>+'+g:(a?'❌ Raté !':'⏱ Trop lent !')},p)});
  who(function(p){return p.name+' '+res[p.id]});SP.sfx(any?'ok':'bad');
  if(!await sl(2800))return}
}
SP.add({id:'quiz',icon:'🧠',name:'Quiz',desc:'Le plus rapide gagne',color:'#7c4dff',run:async function(){await qa('quiz',8,'quiz',[0,18,14,10][SP.diff])}});


/* ================= LABYRINTHE ================= */
function maze(cols,rows,loops){var g=[],i,st=[[1,1]];for(i=0;i<cols*rows;i++)g.push(1);g[cols+1]=0;
 while(st.length){var c=st[st.length-1],o=[[2,0],[-2,0],[0,2],[0,-2]].filter(function(q){var x=c[0]+q[0],y=c[1]+q[1];return x>0&&y>0&&x<cols-1&&y<rows-1&&g[y*cols+x]});
  if(!o.length){st.pop();continue}var q=o[ri(o.length)];g[(c[1]+q[1]/2)*cols+c[0]+q[0]/2]=0;g[(c[1]+q[1])*cols+c[0]+q[0]]=0;st.push([c[0]+q[0],c[1]+q[1]])}
 for(i=0;i<loops;i++){var x=1+ri(cols-2),y=1+ri(rows-2);if((x%2)!=(y%2))g[y*cols+x]=0}
 return g}
SP.add({id:'maze',icon:'🌀',name:'Labyrinthe',desc:'Premier à la sortie !',color:'#00a6a6',run:async function(){
 var d=SP.diff,cs=[0,16,12,10][d],cols=[0,19,25,31][d],rows=[0,9,13,15][d],ox=(W-cols*cs)>>1,oy=21+((H-21-rows*cs)>>1),K=keys();
 SP.music('chill');SP.pad('pad');
 for(var rd=1;rd<=3;rd++){
  var g=maze(cols,rows,[0,16,9,4][d]),P=SP.players(),S={},order=[],tm=0,t1=0,ex=cols-2,ey=rows-2,c=SP.canvas(),msg='';
  P.forEach(function(p){S[p.id]={x:1,y:1,n:.3,f:0,fx:1}});
  await SP.loop(function(dt){tm+=dt;
   P.forEach(function(p){var s=S[p.id],k=kk(K,p);if(s.f)return;s.n-=dt;var dx=(k.R?1:0)-(k.L?1:0),dy=dx?0:(k.D?1:0)-(k.U?1:0);
    if((dx||dy)&&s.n<=0&&!g[(s.y+dy)*cols+s.x+dx]){s.x+=dx;s.y+=dy;s.n=.085;if(dx)s.fx=dx;
     if(s.x==ex&&s.y==ey){s.f=order.push(p);SP.score(p,[100,60,40][s.f-1]||20);SP.sfx(s.f==1?'win':'ok');if(s.f==1){t1=tm;msg=p.name+' ARRIVE !'}}}});
   grad(c,0,H,'#0b0a2a','#1b1040',6);
   for(var y=0;y<rows;y++)for(var x=0;x<cols;x++){var X=ox+x*cs,Y=oy+y*cs;
    if(g[y*cols+x]){R(c,'#3f51b5',X,Y,cs,cs);R(c,'#7986cb',X,Y,cs,1);R(c,'#7986cb',X,Y,1,cs);R(c,'#1a237e',X,Y+cs-2,cs,2);R(c,'#283593',X+cs-1,Y,1,cs)}
    else R(c,(x+y)%2?'#15183f':'#12143a',X,Y,cs,cs)}
   var pu=Math.floor(tm*6)%2;R(c,'#ffd166',ox+ex*cs+cs/2-1,oy+ey*cs+1,2,cs-2);R(c,pu?'#ff4f7b':'#ff9fb3',ox+ex*cs+cs/2+1,oy+ey*cs+1,cs/2-2,cs/3);
   R(c,'#5cf28a',ox+cs+2,oy+cs+cs-3,cs-4,2);
   P.forEach(function(p){var s=S[p.id],X=ox+s.x*cs+1,Y=oy+s.y*cs+1,z=cs-2;if(s.f&&Math.floor(tm*8)%2)return;
    R(c,'#000',X-1,Y-1,z+2,z+2);R(c,p.col,X,Y,z,z);R(c,'rgba(255,255,255,.4)',X,Y,z,2);R(c,'#fff',X+(s.fx>0?z-4:1),Y+2,2,2);R(c,'#fff',X+(s.fx>0?z-7:4),Y+2,2,2);R(c,'#000',X+(s.fx>0?z-3:1),Y+3,1,1)});
   hud(c,function(p){return p.score+(S[p.id].f?' #'+S[p.id].f:'')});T(c,'MANCHE '+rd+'/3',W-4,H-8,6,'#fff','right');
   if(msg&&tm-t1<2)banner(c,msg);
   return order.length>=P.length||(order.length&&tm-t1>12)||tm>75});
  if(!SP.alive)return;SP.sfx('ok');if(!await sl(800))return}
}});

/* ================= REFLEXE ================= */
SP.add({id:'reflex',icon:'⚡',name:'Réflexe',desc:'Appuie au feu vert',color:'#ff4f7b',run:async function(){
 var d=SP.diff,NR=[0,6,7,8][d],c=SP.canvas(),stt='wait',res={},tgo=0,rd=0,msg='',tm=0,P=SP.players();
 SP.music('action');SP.pad('big',{label:'TAPE !'});
 SP.input(function(p,v){if(v!='A1'||res[p.id]||P.indexOf(p)<0)return;
  if(stt=='go'){res[p.id]={t:Date.now()-tgo};SP.sfx('select')}
  else if(stt=='wait'||stt=='fake'){res[p.id]={f:1};SP.score(p,-30);SP.sfx('bad')}});
 SP.every(33,function(){tm+=.033;grad(c,0,H,'#10083a','#4a1d7a',8);
  for(var i=0;i<12;i++)R(c,'#ffffff22',(i*29+Math.floor(tm*20))%W,(i*37)%90,2,2);
  for(i=0;i<8;i++){R(c,'#2a1055',0,110+i*9,W,5);R(c,'#7c4dff55',0,110+i*9,W,1)}
  R(c,'#111',140,18,40,86);R(c,'#555',140,18,40,2);R(c,'#333',158,104,4,12);R(c,'#555',124,114,72,4);
  var L=[['#ff3030','#4a0e0e',stt=='wait'],['#ff9f1a','#4a2d08',stt=='fake'],['#4cff6a','#0e3a16',stt=='go']];
  L.forEach(function(l,i){disc(c,l[2]?l[0]:l[1],160,36+i*24,9);if(l[2])disc(c,'#ffffff55',157,33+i*24,3)});
  var m=stt=='wait'?['ATTENDS...','#fff']:stt=='fake'?['FAUX DEPART !','#ff9f1a']:stt=='go'?['TAPE !!!','#4cff6a']:[msg,'#ffd166'];
  T(c,m[0],160,122,stt=='go'?18:12,m[1],'center');
  var P2=SP.players();P2.forEach(function(p,i){var x=8+(i%2)*160,y=140+(i>>1)*10,r=res[p.id];
   R(c,p.col,x,y,4,6);T(c,p.name.slice(0,6),x+8,y,6,p.col);T(c,r?(r.f?'FAUX!':r.t+'ms'):(stt=='show'?'...':'-'),x+80,y,6,r?(r.f?'#ff4f4f':'#ffd166'):'#888')});
  hud(c);T(c,'MANCHE '+rd+'/'+NR,W-4,H-8,6,'#fff','right')});
 for(rd=1;rd<=NR;rd++){
  res={};stt='wait';msg='';
  if(!await sl(1000+ri(2200)))return;
  var nf=d>1&&ri(3)>0?(d==3&&ri(2)?2:1):0;
  while(nf-->0){stt='fake';SP.sfx('tick');if(!await sl(650))return;stt='wait';if(!await sl(500+ri(1200)))return}
  stt='go';tgo=Date.now();SP.sfx('go');
  while(Date.now()-tgo<2500&&!P.every(function(p){return res[p.id]})){if(!await sl(30))return}
  var ok=P.filter(function(p){return res[p.id]&&res[p.id].t}).sort(function(a,b){return res[a.id].t-res[b.id].t}),pp=[100,70,50,30];
  ok.forEach(function(p,i){SP.score(p,pp[i]||20);SP.pad('wait',{text:(i?i+1+'e':'🥇 1er')+' · '+res[p.id].t+' ms'},p)});
  P.forEach(function(p){if(!res[p.id])SP.pad('wait',{text:'⏱ Trop lent !'},p);else if(res[p.id].f)SP.pad('wait',{text:'❌ Faux départ !'},p)});
  stt='show';msg=ok.length?ok[0].name+' GAGNE !':'PERSONNE !';SP.sfx(ok.length?'ok':'bad');
  if(!await sl(2200))return;SP.pad('big',{label:'TAPE !'});res={}}
}});

/* ================= VRAI OU FAUX ================= */
SP.add({id:'vf',icon:'✅',name:'Vrai ou Faux',desc:'Réponds vite',color:'#1e88e5',run:async function(){await qa('vf',10,'quiz',[0,8,6,5][SP.diff])}});

/* ================= COURSE DE CLICS ================= */
SP.add({id:'tap',icon:'🏃',name:'Course de clics',desc:'Tape le plus vite',color:'#ff9f43',run:async function(){
 var d=SP.diff,c=SP.canvas(),base=[0,45,60,75][d];SP.music('action');
 for(var rc=0;rc<3;rc++){
  var goal=base+rc*15,P=SP.players(),S={},order=[],tm=0,t1=0,run=0,cd=3.2,msg='',dust=[],n=P.length||1,lh=Math.min(22,Math.floor(120/n));
  P.forEach(function(p,i){S[p.id]={t:0,f:0,a:0}});
  SP.pad('big',{label:'TAPE !'});
  SP.input(function(p,v){var s=S[p.id];if(v!='A1'||!s||!run||s.f)return;s.t++;s.a=1-s.a;
   if(s.t%3==0)dust.push({x:30+s.t/goal*240,y:30+P.indexOf(p)*lh+lh-3,l:.4});SP.sfx(s.t%5?'tick':'select');
   if(s.t>=goal){s.f=order.push(p);SP.score(p,[100,60,40][s.f-1]||20);SP.sfx(s.f==1?'win':'ok');if(s.f==1){t1=tm;msg=p.name+' GAGNE !'}}});
  await SP.loop(function(dt){tm+=dt;
   if(cd>0){var b=Math.ceil(cd);cd-=dt;if(Math.ceil(cd)!=b&&cd>0)SP.sfx('tick');if(cd<=0){run=1;SP.sfx('go');tm=0}}
   var lead=0;P.forEach(function(p){lead=Math.max(lead,S[p.id].t)});var sc=lead/goal*60+tm*8;
   grad(c,0,100,'#ff9a5a','#ffe3a3',8);disc(c,'#fff6c8',250,40,16);disc(c,'#fffbe6',250,40,11);
   for(var i=-1;i<3;i++){var mx=i*160-(sc*.3)%160;tri(c,'#a55a7a',mx+60,100,48,52);tri(c,'#c47a8e',mx+120,100,32,38);R(c,'#fff',mx+58,52,5,3)}
   for(i=0;i<8;i++)hill(c,'#3f9b4a',((i*70-sc*.8)%560+560)%560-70,100,40,14);
   R(c,'#8a5a2b',0,100,W,80);R(c,'#a8733a',0,100,W,3);
   P.forEach(function(p,i){var s=S[p.id],y=24+i*lh+8,x=30+Math.min(1,s.t/goal)*240;
    R(c,i%2?'#b07a3e':'#9e6a32',0,y,W,lh);R(c,'#fff6',0,y,W,1);
    for(var k=0;k<8;k++)R(c,k%2?'#000':'#fff',286+(k%2)*4,y+((k>>1)*lh/4),4,lh/4+0);
    var u=lh-6,z=Math.max(5,u>>1);R(c,'#00000044',x-1,y+lh-3,z+4,2);
    R(c,p.col,x,y+lh-u-1,z+2,u*.45);R(c,'#ffcf9e',x,y+lh-u-1-3,z+2,3);R(c,'#4a2a10',x+(z>>1),y+lh-3-(s.a?0:2),2,3);R(c,'#4a2a10',x+z-(z>>1),y+lh-3-(s.a?2:0),2,3);
    T(c,p.name.slice(0,4),x+2,y+1,5,p.col)});
   dust=dust.filter(function(u){u.l-=dt;u.x-=20*dt;u.y-=10*dt;R(c,'#e8d2a0',u.x,u.y,2,2);return u.l>0});
   hud(c,function(p){return S[p.id].t+'/'+goal});T(c,'COURSE '+(rc+1)+'/3',W-4,H-8,6,'#fff','right');
   if(cd>0)banner(c,cd>.9?String(Math.ceil(cd-.2)):'PRETS ?',cd>.9?'#4dd4ff':'#fff');else if(run&&tm<.6)banner(c,'TAPE TAPE TAPE !','#4cff6a');
   if(order.length&&tm-t1<2.5)banner(c,msg);
   return run&&(order.length>=P.length||(order.length&&tm-t1>4)||tm>30)});
  if(!SP.alive)return;if(!await sl(1200))return}
}});

/* ================= SUPER COURSE (plateforme) ================= */
SP.add({id:'plat',icon:'🍄',name:'Super Course',desc:'Fin du niveau en 1er',color:'#e53935',run:async function(){
 var d=SP.diff,target=[0,100,150,210][d],SW=target+60,LW=SW,GY=144,T8=new Uint8Array(SW*11),coins=[],en=[],pops=[],flagX=0,cx=0,K,PS={};
 function st(c,r,v){if(c>=0&&c<SW&&r>=0&&r<11)T8[r*SW+c]=v}
 function sol(c,r){if(c<0||c>=LW)return 1;if(r<0||r>=11)return 0;return T8[r*SW+c]>0?1:0}
 function flat(n){for(var i=0;i<n;i++){st(cx,9,1);st(cx,10,1);cx++}}
 function coin(x,r){coins.push({x:x*16+4,y:r*16+3})}
 function foe(x){en.push({x:x*16+2,y:GY-12,w:12,h:12,d:-1,dead:0,sp:20+d*9,a:0})}
 flat(10);
 while(cx<target){var k=ri(8),s=cx,i,g,h;
  if(k<2){g=2+ri(d);for(i=0;i<g;i++)coin(cx+i,6-Math.round(Math.sin((i+.5)/g*Math.PI)*1.5));cx+=g;flat(3+ri(3))}
  else if(k==2){flat(2+ri(2));h=1+ri(d>1?2:1);for(i=0;i<2;i++){for(var r=9-h;r<9;r++)st(cx,r,5);flat(1)}for(i=0;i<2;i++)coin(cx-2+i,8-h-1);flat(3)}
  else if(k==3){var n=3+ri(3);flat(n+4);for(i=0;i<n;i++){st(s+2+i,7,i==1?3:2);coin(s+2+i,6)}
   if(d>1)for(i=0;i<2;i++){st(s+3+i,5,i?3:2);coin(s+3+i,4)}}
  else if(k<6){flat(8);for(i=0;i<1+ri(d);i++)foe(s+3+i*2);coin(s+5,7);coin(s+6,7)}
  else if(k==6){flat(2);for(h=1;h<=3;h++){for(i=0;i<h;i++)st(cx,8-i,2);flat(1)}flat(4)}
  else{flat(3);for(i=0;i<5;i++)coin(cx+i,8);flat(5);foe(cx-3)}}
 flat(3);for(var h2=1;h2<=4;h2++){for(var j=0;j<h2;j++)st(cx,8-j,2);flat(1)}
 var c1=cx;flat(14);flagX=(c1+4)*16;LW=cx;
 function ov(o){var x0=Math.floor(o.x/16),x1=Math.floor((o.x+o.w-.01)/16),y0=Math.floor(o.y/16),y1=Math.floor((o.y+o.h-.01)/16);for(var r=y0;r<=y1;r++)for(var c=x0;c<=x1;c++)if(sol(c,r))return [c,r];return 0}
 function mvx(o,dx){o.x+=dx;if(ov(o)){o.x=dx>0?Math.floor((o.x+o.w)/16)*16-o.w:(Math.floor(o.x/16)+1)*16;o.vx=0;return 1}return 0}
 function pop(x,y,s,col){pops.push({x:x,y:y,s:s,col:col,t:.8})}
 function mvy(o,dy){o.y+=dy;var h=ov(o);if(!h)return;
  if(dy>0){o.y=Math.floor((o.y+o.h)/16)*16-o.h;o.vy=0;o.gr=1}
  else{var r=h[1],c0=Math.floor(o.x/16),c1=Math.floor((o.x+o.w-.01)/16);o.y=(Math.floor(o.y/16)+1)*16;o.vy=0;
   for(var c=c0;c<=c1;c++){var v=T8[r*SW+c];if(v==3){T8[r*SW+c]=4;SP.score(o.p,10);SP.sfx('coin');pop(c*16+4,r*16-8,'+10',o.p.col)}else if(v==2)SP.sfx('hit')}}}
 K=keys(function(p,k){var o=PS[p.id];if(o&&k=='A')o.jb=.13});
 SP.music('action');SP.pad('pad');
 var P=SP.players(),PL=[],order=[],tm=0,t1=0,cam=0,msg='',sx=[];
 P.forEach(function(p,i){var o=PS[p.id]={p:p,x:20+i*6,y:GY-14,w:10,h:14,vx:0,vy:0,gr:0,cy:0,jb:0,cut:0,face:1,inv:0,stun:0,fin:0,lx:20,ly:GY-14,an:0};PL.push(o)});
 function mk(w,h,fn){return mkc(w,h,fn)}
 var mts=mk(480,64,function(x){for(var i=0;i<7;i++){var m=i*70+20,hh=34+ri(28);[-480,0,480].forEach(function(o){tri(x,'#7e8fc9',m+o,64,hh,hh*.9);tri(x,'#9fb0e6',m+o-3,64,hh-4,hh*.5);tri(x,'#fff',m+o,64-hh+5,5,4)})}}),
  hls=mk(320,60,function(x){for(var i=0;i<5;i++)[-320,0,320].forEach(function(o){hill(x,i%2?'#2f9e44':'#3fb950',i*70+30+o,60,50,28+ri(14))});for(i=0;i<8;i++)disc(x,'#1f7a30',ri(320),56,3)}),
  cld=mk(640,40,function(x){for(var i=0;i<6;i++){var a=i*110+ri(40),b=4+ri(20);disc(x,'#fff',a,b+14,7);disc(x,'#fff',a+9,b+12,9);disc(x,'#fff',a+19,b+15,6);R(x,'#dfe9ff',a-6,b+20,32,2)}}),
  c=SP.canvas();
 function bg(){grad(c,0,GY,'#3a7bd5','#bfe4ff',9);R(c,'#bfe4ff',0,GY,W,40);
  var o=Math.floor(cam*.12+tm*4)%640;c.drawImage(cld,-o,10);c.drawImage(cld,640-o,10);
  o=Math.floor(cam*.3)%480;c.drawImage(mts,-o,GY-64);c.drawImage(mts,480-o,GY-64);
  o=Math.floor(cam*.55)%320;c.drawImage(hls,-o,GY-60);c.drawImage(hls,320-o,GY-60)}
 function tile(v,X,Y,c0,r0){
  if(v==1){R(c,'#c2793c',X,Y,16,16);R(c,'#8a4e22',X+3+((c0+r0)%2)*6,Y+7,2,2);R(c,'#8a4e22',X+10,Y+12,2,2);if(r0==9||!sol(c0,r0-1)){R(c,'#3cb043',X,Y,16,4);R(c,'#7be08a',X,Y,16,1);R(c,'#237a2c',X,Y+4,16,1)}else R(c,'#a0622e',X,Y,16,1)}
  else if(v==2||v==4){var q=v==4;R(c,q?'#8d6e63':'#d9622b',X,Y,16,16);R(c,q?'#4e342e':'#7c3010',X,Y+7,16,1);R(c,q?'#4e342e':'#7c3010',X,Y+15,16,1);R(c,q?'#4e342e':'#7c3010',X+((r0%2)?4:10),Y,1,7);R(c,q?'#4e342e':'#7c3010',X+((r0%2)?10:4),Y+8,1,7);R(c,q?'#a1887f':'#f08a50',X,Y,16,1)}
  else if(v==3){R(c,'#000',X,Y,16,16);R(c,'#ffb300',X+1,Y+1,14,14);R(c,'#ffe066',X+1,Y+1,14,2);R(c,'#b8860b',X+1,Y+13,14,2);T(c,'?',X+4,Y+4,8,'#fff')}
  else if(v==5){var up=T8[(r0-1)*SW+c0]!=5,L=T8[r0*SW+c0-1]!=5;R(c,'#2e9e3e',X,Y,16,16);R(c,L?'#8af09a':'#176b25',X+(L?2:12),Y,3,16);R(c,'#000',X+(L?0:15),Y,1,16);if(up){R(c,'#2e9e3e',X-(L?0:0),Y,16,6);R(c,'#000',X,Y,16,1);R(c,'#8af09a',X+(L?1:0),Y+1,3,5)}}}
 await SP.loop(function(dt){tm+=dt;
  var h=dt/2,lead=null;
  for(var s2=0;s2<2;s2++)PL.forEach(function(o){var p=o.p,k=kk(K,p);if(o.fin)return;
   if(o.inv>0)o.inv-=h;if(o.stun>0)o.stun-=h;
   var tx=o.stun>0?0:((k.R?1:0)-(k.L?1:0))*84*(k.B?1.45:1);if(tx)o.face=tx>0?1:-1;
   var a=(o.gr?1100:600)*h;o.vx=o.vx<tx?Math.min(o.vx+a,tx):Math.max(o.vx-a,tx);
   o.cy=o.gr?0.09:o.cy-h;o.jb-=h;
   if(o.jb>0&&o.cy>0&&o.stun<=0){o.vy=-255;o.jb=0;o.cy=0;o.cut=0;o.gr=0;SP.sfx('jump')}
   if(!k.A&&o.vy<-130&&!o.cut){o.cut=1;o.vy=-130}
   o.vy=Math.min(o.vy+750*h,320);mvx(o,o.vx*h);o.gr=0;mvy(o,o.vy*h);if(o.gr)o.cut=0;
   if(o.gr&&sol(Math.floor((o.x+1)/16),Math.floor((o.y+o.h+1)/16))&&sol(Math.floor((o.x+o.w-1)/16),Math.floor((o.y+o.h+1)/16))){o.lx=o.x;o.ly=o.y}});
  PL.forEach(function(o){var p=o.p;
   if(o.fin){o.x=Math.min(o.x+40*dt,flagX+60);o.y=GY-14;return}
   if(!lead||o.x>lead.x)lead=o;
   if(o.y>196){o.x=o.lx;o.y=o.ly;o.vx=o.vy=0;o.inv=1.5;SP.sfx('bad')}
   o.an+=Math.abs(o.vx)*dt;
   coins=coins.filter(function(q){if(o.x+o.w>q.x&&o.x<q.x+8&&o.y+o.h>q.y&&o.y<q.y+10){SP.score(p,5);SP.sfx('coin');pop(q.x,q.y-6,'+5',p.col);return false}return true});
   en.forEach(function(e){if(e.dead||o.inv>0&&e.dead)return;if(o.x+o.w>e.x&&o.x<e.x+e.w&&o.y+o.h>e.y&&o.y<e.y+e.h){
     if(o.vy>0&&o.y+o.h-e.y<10){e.dead=.4;o.vy=-190;o.cut=1;SP.score(p,15);SP.sfx('hit');pop(e.x,e.y-8,'+15',p.col)}
     else if(o.inv<=0){o.inv=2;o.stun=.35;o.vy=-150;o.vx=-o.face*110;SP.sfx('bad')}}});
   if(o.x+o.w>flagX){o.fin=order.push(p);SP.score(p,[150,100,60,30][o.fin-1]||15);SP.sfx(o.fin==1?'win':'ok');o.x=flagX-4;if(o.fin==1){t1=tm;msg=p.name+' GAGNE !'}}});
  en.forEach(function(e){if(e.dead){e.dead-=dt;return}if(Math.abs(e.x-cam-160)>300)return;e.a+=dt;var nx=e.x+e.d*e.sp*dt,fx=Math.floor((e.d>0?nx+e.w+1:nx-1)/16);
   if(!sol(fx,9)||sol(fx,8))e.d=-e.d;else e.x=nx});
  en=en.filter(function(e){return !(e.dead&&e.dead<=0)});
  var lx=lead?lead.x:cam+120;cam+=(Math.max(0,Math.min(LW*16-W,lx-110))-cam)*Math.min(1,dt*6);
  PL.forEach(function(o){if(!o.fin&&lead&&o.x<cam-8){o.x=lead.x-20;o.y=lead.y-6;o.vy=0;o.inv=1.2;SP.sfx('power')}});
  /* dessin */
  bg();var c0=Math.floor(cam/16),ox=-(cam%16)|0;
  for(var cc=c0;cc<=c0+21;cc++)for(var r=0;r<11;r++){var v=T8[r*SW+cc];if(v&&cc<LW)tile(v,cc*16-(cam|0),r*16,cc,r)}
  var fl=flagX-(cam|0);R(c,'#ddd',fl+7,GY-80,2,80);disc(c,'#ffd166',fl+8,GY-82,3);R(c,'#4cff6a',fl-6,GY-76,13,5);R(c,'#2fbf4f',fl-3,GY-71,10,5);R(c,'#1f9a3a',fl,GY-66,7,4);
  var cs=fl+56;R(c,'#9e9e9e',cs,GY-48,44,48);for(var q=0;q<4;q++)R(c,'#9e9e9e',cs+q*12,GY-54,8,6);R(c,'#5d5d5d',cs,GY-24,44,1);R(c,'#222',cs+16,GY-20,12,20);R(c,'#e53935',cs+18,GY-60,4,8);
  coins.forEach(function(q){var X=q.x-(cam|0);if(X<-10||X>W)return;var w=Math.abs(Math.floor(Math.sin(tm*8+q.x)*3))+2;R(c,'#b8860b',X+4-w,q.y,w*2,10);R(c,'#ffd23f',X+4-w+1,q.y+1,w*2-2,8);R(c,'#fff6a8',X+3,q.y+2,1,3)});
  en.forEach(function(e){var X=e.x-(cam|0);if(X<-14||X>W)return;if(e.dead){R(c,'#7a4a21',X,e.y+8,12,4);return}
   R(c,'#7a4a21',X+1,e.y,10,8);R(c,'#a8693a',X+1,e.y,10,2);R(c,'#e8c9a0',X+2,e.y+7,8,3);R(c,'#fff',X+2,e.y+3,3,3);R(c,'#fff',X+7,e.y+3,3,3);R(c,'#000',X+3,e.y+4,1,2);R(c,'#000',X+8,e.y+4,1,2);R(c,'#000',X+1,e.y+2,4,1);R(c,'#000',X+7,e.y+2,4,1);
   var f=Math.floor(e.a*6)%2;R(c,'#3a2008',X+(f?0:1),e.y+10,4,2);R(c,'#3a2008',X+(f?8:7),e.y+10,4,2)});
  PL.forEach(function(o){if(o.fin&&o.x>=flagX+60)return;if(o.inv>0&&Math.floor(tm*14)%2)return;var X=(o.x-cam)|0,Y=o.y|0,f=o.face>0,wk=o.gr?Math.floor(o.an/6)%2:2,col=o.p.col;
   R(c,col,X+1,Y,8,3);R(c,col,X+(f?4:0),Y+2,6,2);R(c,'#ffcf9e',X+2,Y+3,6,4);R(c,'#000',X+(f?6:3),Y+4,1,2);R(c,'#5a3510',X+(f?2:4),Y+6,5,1);
   R(c,col,X+1,Y+7,8,4);R(c,'#1d2b6b',X+2,Y+9,6,2);R(c,'#ffcf9e',X+(f?0:8),Y+8,2,2);
   R(c,'#1d2b6b',X+(wk==2?0:wk?1:3),Y+11,3,3);R(c,'#1d2b6b',X+(wk==2?7:wk?5:3)+0,Y+11,3,3);R(c,'#4e2a14',X+(wk==2?0:wk?1:3),Y+13,4,1);R(c,'#4e2a14',X+(wk==2?6:wk?5:3),Y+13,4,1);
   T(c,o.p.name.slice(0,4),X+5,Y-8,6,col,'center')});
  pops=pops.filter(function(q){q.t-=dt;q.y-=14*dt;T(c,q.s,q.x-(cam|0),q.y,6,q.col);return q.t>0});
  hud(c);R(c,'rgba(0,0,0,.6)',8,H-8,304,5);R(c,'#fff4',8,H-6,304,1);R(c,'#fff',8+304,H-9,2,9);
  PL.forEach(function(o){R(c,'#000',6+Math.min(1,o.x/flagX)*304,H-9,6,7);R(c,o.p.col,7+Math.min(1,o.x/flagX)*304,H-8,4,5)});
  if(order.length&&tm-t1<2.5)banner(c,msg);
  return order.length>=PL.length||(order.length&&tm-t1>22)||tm>210});
 if(!SP.alive)return;SP.sfx('ok');await sl(1000)
}});

/* ================= CONQUETE ================= */
SP.add({id:'paint',icon:'🎨',name:'Conquête',desc:'Peins le plus de cases',color:'#43a047',run:async function(){
 var d=SP.diff,cs=d==1?10:8,cols=Math.floor(W/cs),rows=Math.floor((H-24)/cs),oy=20,dur=[0,60,75,90][d],spd=[0,7,9,11][d],c=SP.canvas(),G=new Uint8Array(cols*rows),P=SP.players(),S={},cnt=[],bon=[],tm=0,nb=2,frz=0,i;
 var K=keys(function(p,k){var s=S[p.id];if(!s)return;var v={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]}[k];if(v){s.dx=v[0];s.dy=v[1]}});
 SP.music('action');SP.pad('pad');
 if(d>1)for(i=0;i<(d==2?5:9);i++){var ox=2+ri(cols-5),oy2=2+ri(rows-5);for(var a=0;a<2;a++)for(var b=0;b<2;b++)G[(oy2+b)*cols+ox+a]=255}
 var sp=[[2,2,1,0],[cols-3,rows-3,-1,0],[cols-3,2,0,1],[2,rows-3,0,-1],[cols>>1,1,1,0],[cols>>1,rows-2,-1,0],[1,rows>>1,0,1],[cols-2,rows>>1,0,-1]];
 P.forEach(function(p,i){var q=sp[i%8];G[q[1]*cols+q[0]]=0;S[p.id]={i:i,x:q[0],y:q[1],dx:q[2],dy:q[3],ac:0,bo:0,fr:0};cnt[i+1]=0});
 function paint(x,y,i){var k=y*cols+x,o=G[k];if(o==255)return;if(o)cnt[o]--;G[k]=i+1;cnt[i+1]++}
 await SP.loop(function(dt){tm+=dt;nb-=dt;
  if(nb<=0&&bon.length<3){nb=3.5;var x=ri(cols),y=ri(rows);if(G[y*cols+x]!=255)bon.push({x:x,y:y,t:['B','S','F'][ri(3)]})}
  P.forEach(function(p){var s=S[p.id];s.ac+=dt*spd*(s.bo>tm?1.7:1);if(s.fr>tm){s.ac=Math.min(s.ac,.5);return}
   while(s.ac>=1){s.ac--;var nx=(s.x+s.dx+cols)%cols,ny=(s.y+s.dy+rows)%rows;
    if(G[ny*cols+nx]==255){s.dx=-s.dx;s.dy=-s.dy;SP.sfx('hit');continue}
    s.x=nx;s.y=ny;paint(nx,ny,s.i);
    for(var j=0;j<bon.length;j++)if(bon[j].x==nx&&bon[j].y==ny){var t=bon[j].t;bon.splice(j,1);SP.score(p,5);
     if(t=='B'){SP.sfx('explode');for(var u=-2;u<=2;u++)for(var v=-2;v<=2;v++)paint((nx+u+cols)%cols,(ny+v+rows)%rows,s.i)}
     else if(t=='S'){SP.sfx('power');s.bo=tm+4}else{SP.sfx('hit');P.forEach(function(q){if(q!=p)S[q.id].fr=tm+2})}break}}});
  grad(c,0,H,'#0a0a1e','#1a1a3a',4);
  for(var y=0;y<rows;y++)for(var x=0;x<cols;x++){var o=G[y*cols+x],X=x*cs,Y=oy+y*cs;
   if(o==255){R(c,'#6b6b8a',X,Y,cs,cs);R(c,'#9a9ab5',X,Y,cs,1);R(c,'#3a3a55',X,Y+cs-1,cs,1)}
   else if(o){var cl=P[o-1].col;R(c,cl,X,Y,cs,cs);R(c,'rgba(255,255,255,.28)',X,Y,cs,1);R(c,'rgba(0,0,0,.28)',X,Y+cs-1,cs,1);R(c,'rgba(0,0,0,.2)',X+cs-1,Y,1,cs)}
   else R(c,(x+y)%2?'#15153a':'#101030',X,Y,cs,cs)}
  bon.forEach(function(b){var X=b.x*cs,Y=oy+b.y*cs,cl={B:'#e53935',S:'#ffd23f',F:'#4dd4ff'}[b.t],bl=Math.floor(tm*6)%2;R(c,'#000',X-1,Y-1,cs+2,cs+2);R(c,bl?cl:'#fff',X,Y,cs,cs);T(c,b.t,X+1,Y+1,cs-3,'#000')});
  P.forEach(function(p){var s=S[p.id],X=s.x*cs,Y=oy+s.y*cs,f=s.fr>tm;R(c,'#fff',X-1,Y-1,cs+2,cs+2);R(c,f?'#8ad':p.col,X,Y,cs,cs);R(c,'#000',X+2,Y+2,2,2);R(c,'#000',X+cs-4,Y+2,2,2);if(s.bo>tm)R(c,'#ffd23f',X,Y+cs-2,cs,2)});
  hud(c,function(p){return cnt[S[p.id].i+1]});R(c,'#ffd166',0,H-3,W*(1-tm/dur),3);
  if(tm<2)banner(c,'PEINS UN MAXIMUM !','#fff');
  return tm>=dur});
 if(!SP.alive)return;
 var tot=0;cnt.forEach(function(n){tot+=n||0});var best=0,bp=null;
 P.forEach(function(p){var n=cnt[S[p.id].i+1];SP.score(p,Math.round(n/(cols*rows)*300));if(n>=best){best=n;bp=p}});
 SP.sfx('win');banner(c,bp?bp.name+' GAGNE !':'FINI','#ffd166');await sl(2500)
}});

/* ================= SERPENTS ================= */
SP.add({id:'tron',icon:'🐍',name:'Serpents',desc:'Dernier en vie gagne',color:'#3949ab',run:async function(){
 var d=SP.diff,cs=5,cols=64,rows=32,oy=20,c=SP.canvas(),K,floor=mkc(W,160,function(x){R(x,'#070b1c',0,0,W,160);for(var j=0;j<rows;j++)for(var i=0;i<cols;i++)if((i+j)%2)R(x,'#0a1026',i*cs,j*cs,cs,cs)});
 SP.music('boss');SP.pad('pad');
 for(var rd=1;rd<=2;rd++){
  var P=SP.players(),G=new Uint8Array(cols*rows),Sn=[],fr=[],tm=0,acc=0,ring=0,nr=[0,40,30,22][d],dead=[],cnt=P.length,parts=[],fsp=0,msg='',t1=0,S={};
  var DIR={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};
  function rim(k){var m=[];for(var y=0;y<rows;y++)for(var x=0;x<cols;x++)if(Math.min(x,y,cols-1-x,rows-1-y)==k)m.push(y*cols+x);return m}
  for(var j=0;j<rows;j++)for(var i=0;i<cols;i++)if(Math.min(i,j,cols-1-i,rows-1-j)==0)G[j*cols+i]=9;
  var sp=[[10,8,1,0],[cols-11,rows-9,-1,0],[cols-11,8,0,1],[10,rows-9,0,-1],[32,5,1,0],[32,rows-6,-1,0],[6,16,0,1],[cols-7,16,0,-1]];
  P.forEach(function(p,i){var q=sp[i%8],s={p:p,i:i,d:[q[2],q[3]],q:[],seg:[],alive:1,gr:0,hx:q[0],hy:q[1]};
   for(var k=3;k>=0;k--){var x=q[0]-q[2]*k,y=q[1]-q[3]*k;G[y*cols+x]=i+1;s.seg.push(y*cols+x)}Sn.push(s);S[p.id]=s});
  K=keys(function(p,k){var s=S[p.id],v=DIR[k];if(!s||!s.alive||!v)return;var l=s.q.length?s.q[s.q.length-1]:s.d;if(v[0]==-l[0]&&v[1]==-l[1])return;if(v[0]==l[0]&&v[1]==l[1])return;if(s.q.length<2)s.q.push(v)});
  function food(){var k;for(var t=0;t<50;t++){k=(2+ri(rows-4))*cols+2+ri(cols-4);if(!G[k]){fr.push(k);return}}}
  function die(s){s.alive=0;dead.push(s);SP.sfx('explode');s.seg.forEach(function(k){for(var n=0;n<2;n++)parts.push({x:(k%cols)*cs+2,y:oy+Math.floor(k/cols)*cs+2,vx:ri(60)-30,vy:ri(60)-40,l:.7,c:s.p.col});if(G[k]==s.i+1)G[k]=0});s.seg=[];SP.pad('wait',{text:'💀 Éliminé !<br>Regarde la fin…'},s.p)}
  for(i=0;i<[0,4,3,3][d];i++)food();
  await SP.loop(function(dt){tm+=dt;
   var al=Sn.filter(function(s){return s.alive});
   acc+=dt*([0,8,11,14][d]+Math.min(tm/18,4));
   if(tm>nr&&ring<8&&tm-nr>=ring*2.4+2.4){ring++;rim(ring-1).forEach(function(k){G[k]=9});al.forEach(function(s){if(s.alive&&G[s.seg[s.seg.length-1]]==9)die(s)});SP.sfx('hit')}
   while(acc>=1){acc--;al=Sn.filter(function(s){return s.alive});if(!al.length)break;
    al.forEach(function(s){if(s.q.length)s.d=s.q.shift();if(s.gr>0)s.gr--;else{var t=s.seg.shift();if(G[t]==s.i+1)G[t]=0}});
    var tg=al.map(function(s){return [s.hx+s.d[0],s.hy+s.d[1]]});
    al.forEach(function(s,a){var k=tg[a][1]*cols+tg[a][0],hit=G[k]>0;tg.forEach(function(o,b){if(b!=a&&o[0]==tg[a][0]&&o[1]==tg[a][1])hit=true});s.hit=hit});
    al.forEach(function(s,a){if(s.hit){die(s);return}s.hx=tg[a][0];s.hy=tg[a][1];var k=s.hy*cols+s.hx;G[k]=s.i+1;s.seg.push(k);var fi=fr.indexOf(k);if(fi>=0){fr.splice(fi,1);s.gr+=3;SP.score(s.p,5);SP.sfx('coin');fsp=1}})}
   if(fsp){fsp=0;setTimeout(function(){if(SP.alive&&fr.length<4)food()},1200)}
   grad(c,0,H,'#04060f','#04060f',1);c.drawImage(floor,0,oy);
   for(var k=0;k<G.length;k++){var o=G[k];if(!o)continue;var X=(k%cols)*cs,Y=oy+Math.floor(k/cols)*cs;
    if(o==9){R(c,'#7a7a9a',X,Y,cs,cs);R(c,'#b5b5d0',X,Y,cs,1);R(c,'#44445f',X,Y+cs-1,cs,1)}
    else{var cl=P[o-1].col;R(c,cl,X,Y,cs,cs);R(c,'rgba(255,255,255,.35)',X,Y,cs,1);R(c,'rgba(0,0,0,.3)',X,Y+cs-1,cs,1)}}
   fr.forEach(function(k){var X=(k%cols)*cs,Y=oy+Math.floor(k/cols)*cs;R(c,'#ff3030',X,Y+1,cs,cs-1);R(c,'#ff9a9a',X+1,Y+2,1,1);R(c,'#5cf28a',X+2,Y-1,2,2)});
   Sn.forEach(function(s){if(s.alive){var X=s.hx*cs,Y=oy+s.hy*cs;R(c,'#fff',X,Y,cs,cs);R(c,s.p.col,X+1,Y+1,cs-2,cs-2);R(c,'#000',X+1,Y+1,1,1);R(c,'#000',X+3,Y+1,1,1)}});
   parts=parts.filter(function(q){q.l-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=120*dt;R(c,q.c,q.x,q.y,2,2);return q.l>0});
   if(ring<8&&tm>nr-1.5&&Math.floor(tm*5)%2){rim(ring).forEach(function(k){R(c,'rgba(255,60,60,.5)',(k%cols)*cs,oy+Math.floor(k/cols)*cs,cs,cs)})}
   hud(c,function(p){return p.score+(S[p.id].alive?'':' X')});T(c,'MANCHE '+rd+'/2',W-4,H-8,6,'#fff','right');
   al=Sn.filter(function(s){return s.alive});
   if(tm<1.5)banner(c,'EN ROUTE !','#fff');
   var over=cnt>1?al.length<=1:al.length==0;if(over&&!t1){t1=tm;msg=al.length?al[0].p.name+' GAGNE !':'EGALITE'}
   return (t1&&tm-t1>.5)||tm>180});
  if(!SP.alive)return;
  var al2=Sn.filter(function(s){return s.alive}),pt=[100,60,40,25,15,10,5,5],ord=al2.concat(dead.slice().reverse());
  ord.forEach(function(s,r){SP.score(s.p,pt[r]||5)});SP.sfx('ok');banner(c,msg,'#ffd166');if(!await sl(2500))return}
}});

/* ================= CALCUL RAPIDE ================= */
function rb(a,b){return a+ri(b-a+1)}
function calcQ(d){var t=ri(d==1?3:d==2?4:5),a,b,e;
 if(t==0){a=rb(d==1?1:10,d==1?20:d==2?60:199);b=rb(d==1?1:10,d==1?20:d==2?60:199);return{s:a+' + '+b,v:a+b}}
 if(t==1){a=rb(d==1?10:30,d==1?30:d==2?90:299);b=rb(1,a-1);b=Math.min(b,d==1?20:d==2?60:199);return{s:a+' - '+b,v:a-b}}
 if(t==2){a=rb(2,d==1?6:d==2?9:15);b=rb(d==1?2:3,d==1?6:d==2?12:15);return{s:a+' x '+b,v:a*b}}
 if(t==3){b=rb(2,d==2?9:12);e=rb(2,d==2?12:20);return{s:(b*e)+' / '+b,v:e}}
 a=rb(1,50);b=rb(2,9);e=rb(2,9);return{s:a+' + '+b+' x '+e,v:a+b*e}}
SP.add({id:'calc',icon:'➗',name:'Calcul rapide',desc:'Le cerveau le plus vif',color:'#8e24aa',run:async function(){
 var d=SP.diff,N=10,tl=[0,12,10,8][d],c=SP.canvas(),q,ch,ans,t0,ph,P=SP.players(),res={},i,n=0,tm=0,fst=0;
 SP.music('quiz');
 SP.every(40,function(){tm+=.04;grad(c,0,H,'#1a1033','#3b1f6b',6);for(var k=0;k<20;k++)R(c,'#ffffff22',(k*47+tm*8)%W,(k*31)%120,1,1);
  R(c,'#4a2a10',14,18,292,112);R(c,'#7a4a21',14,18,292,3);R(c,'#14452f',20,24,280,100);R(c,'#1d6b49',20,24,280,2);
  for(var k2=0;k2<5;k2++)R(c,'#ffffff12',30+k2*50,100+(k2%2)*4,24,1);
  if(!q)return;
  T(c,'QUESTION '+n+'/'+N,28,30,6,'#9fe6c0');
  T(c,q.s,160,58,q.s.length>10?16:22,ph=='rev'?'#7b9c8a':'#fff','center');
  if(ph=='rev')T(c,'= '+q.v,160,92,20,'#ffd166','center');else T(c,'= ?',160,92,14,'#9fe6c0','center');
  var f=ph=='ask'?Math.max(0,1-(Date.now()-t0)/(tl*1000)):0;R(c,'#000',20,128,280,6);R(c,f<.3?'#e53935':'#5cf28a',21,129,278*f,4);
  P.forEach(function(p,k){var x=20+(k%2)*150,y=138+(k>>1)*10,a=ans[p.id],r=res[p.id];R(c,p.col,x,y,4,6);T(c,p.name.slice(0,6),x+8,y,6,p.col);
   T(c,r?r:(a?'OK':'...'),x+90,y,6,r?(r[0]=='+'?'#4cff6a':'#ff6a6a'):(a?'#ffd166':'#777'))});
  hud(c)});
 for(n=1;n<=N;n++){
  q=calcQ(d);var set=[q.v],tries=0;while(set.length<4&&tries++<60){var v=q.v+[-10,-2,-1,1,2,10,-5,5,3,-3][ri(10)];if(v>=0&&set.indexOf(v)<0)set.push(v)}
  while(set.length<4)set.push(q.v+set.length*7+1);
  ch=set.map(function(v,j){return{v:v,ok:j==0}}).sort(function(){return Math.random()-.5});
  ans={};res={};ph='ask';t0=Date.now();P=SP.players();fst=0;
  SP.pad('choice',{labels:ch.map(function(x){return String(x.v)})});
  SP.input(function(p,v){if(typeof v!='number'||ans[p.id]||P.indexOf(p)<0||!ch[v])return;ans[p.id]={v:v,t:Date.now()-t0};SP.sfx('select')});
  while(Date.now()-t0<tl*1000&&!P.every(function(p){return ans[p.id]})){if(!await sl(50))return}
  ph='rev';SP.input(null);var any=0;
  P.slice().sort(function(a,b){return (ans[a.id]?ans[a.id].t:1e9)-(ans[b.id]?ans[b.id].t:1e9)}).forEach(function(p){var a=ans[p.id],g;
   if(a&&ch[a.v].ok){g=40+Math.round(60*(1-a.t/(tl*1000)))+(fst++?0:20);any=1;SP.score(p,g);res[p.id]='+'+g;SP.pad('wait',{text:'✅ +'+g},p)}
   else if(a){SP.score(p,-15);res[p.id]='-15';SP.pad('wait',{text:'❌ Mauvaise réponse<br>-15'},p)}
   else{res[p.id]='lent';SP.pad('wait',{text:'⏱ Trop lent !'},p)}});
  SP.sfx(any?'ok':'bad');if(!await sl(2200))return}
}});

/* ================= SIMON ================= */
SP.add({id:'simon',icon:'🎵',name:'Simon',desc:'Mémorise la suite',color:'#f9a825',run:async function(){
 var d=SP.diff,MAX=[0,10,13,16][d],V=[0,560,430,320][d],c=SP.canvas(),seq=[],lit=-1,lit2=-1,ph='show',rd=0,tm=0,P=SP.players(),S={},msg='';
 var PD=[{x:128,y:24,k:'U',c:'#2ecc40',l:'#a8ffb0',s:'coin'},{x:56,y:66,k:'L',c:'#e53935',l:'#ff9a94',s:'jump'},{x:200,y:66,k:'R',c:'#2196f3',l:'#9fd4ff',s:'select'},{x:128,y:108,k:'D',c:'#f9d423',l:'#fff3a0',s:'tick'}],KM={U:0,L:1,R:2,D:3};
 P.forEach(function(p){S[p.id]={a:1,pr:0,dn:0}});
 SP.music('chill');SP.pad('pad');
 keys(function(p,k){var s=S[p.id],j=KM[k];if(j===undefined||ph!='in'||!s||!s.a||s.dn)return;lit2=j;setTimeout(function(){lit2=-1},110);
  if(j==seq[s.pr]){s.pr++;SP.sfx('select');if(s.pr==seq.length){s.dn=1;s.t=Date.now();SP.pad('wait',{text:'✅ Bien joué !<br>Attends les autres…'},p)}}
  else{s.a=0;s.out=rd;SP.sfx('bad');SP.pad('wait',{text:'❌ Raté au tour '+rd+'<br>Regarde la TV'},p)}});
 SP.every(40,function(){tm+=.04;grad(c,0,H,'#0e0a2a','#2a1458',8);for(var k=0;k<24;k++){var y=(k*23+tm*14)%H;R(c,'#ffffff18',(k*53)%W,y,2,2)}
  PD.forEach(function(q,j){var on=lit==j||lit2==j;R(c,'#000',q.x-3,q.y-3,70,46);R(c,on?q.l:mix(q.c,'#000000',.6),q.x,q.y,64,40);R(c,on?'#fff':mix(q.c,'#000000',.35),q.x,q.y,64,3);R(c,'rgba(0,0,0,.3)',q.x,q.y+37,64,3);if(on)R(c,'rgba(255,255,255,.35)',q.x-6,q.y-6,76,2)});
  R(c,'#000',128,66,64,40);T(c,'TOUR',160,72,7,'#9fb',  'center');T(c,rd+'/'+MAX,160,86,12,'#ffd166','center');
  T(c,ph=='show'?'MEMORISE':ph=='in'?'A TOI !':msg,160,H-30,ph=='in'?10:8,ph=='in'?'#4cff6a':'#fff','center');
  hud(c,function(p){var s=S[p.id];return p.score+(s.a?'':' X')});
  P.forEach(function(p,k){var s=S[p.id],x=8+(k%4)*78,y=H-18+(k>3?8:0);if(ph=='in'||ph=='rev'){R(c,s.a?(s.dn?'#4cff6a':'#ffd166'):'#e53935',x,y,70,2);if(s.a&&!s.dn&&seq.length)R(c,'#fff',x,y,70*s.pr/seq.length,2)}})});
 for(rd=1;rd<=MAX;rd++){
  var al=P.filter(function(p){return S[p.id].a});if(!al.length)break;
  seq.push(ri(4));ph='show';msg='';al.forEach(function(p){SP.pad('wait',{text:'👀 Tour '+rd+'<br>Regarde la suite…'},p);S[p.id].pr=0;S[p.id].dn=0});
  if(!await sl(900))return;
  var on=Math.max(160,V-rd*16);
  for(var i=0;i<seq.length;i++){lit=seq[i];SP.sfx(PD[lit].s);if(!await sl(on))return;lit=-1;if(!await sl(Math.max(90,on*.4)))return}
  SP.pad('pad',{},undefined);P.forEach(function(p){if(!S[p.id].a)SP.pad('wait',{text:'💀 Éliminé<br>Regarde la TV'},p)});
  ph='in';SP.sfx('go');var t0=Date.now(),lim=2800+seq.length*1100;
  while(Date.now()-t0<lim&&P.some(function(p){var s=S[p.id];return s.a&&!s.dn})){if(!await sl(50))return}
  ph='rev';var dn=P.filter(function(p){return S[p.id].a&&S[p.id].dn}).sort(function(a,b){return S[a.id].t-S[b.id].t});
  P.forEach(function(p){var s=S[p.id];if(s.a&&!s.dn){s.a=0;SP.pad('wait',{text:'⏱ Trop lent !'},p);SP.sfx('bad')}});
  dn.forEach(function(p,j){SP.score(p,10+2*rd+(j?0:5))});
  msg=dn.length?dn.length+' RESTENT !':'PLUS PERSONNE !';if(dn.length)SP.sfx('ok');
  if(!await sl(1200))return}
 var fin=P.filter(function(p){return S[p.id].a});fin.forEach(function(p){SP.score(p,50)});
 ph='rev';msg=fin.length?'BRAVO '+fin[0].name+' !':'FIN !';SP.sfx('win');await sl(2500)
}});
})();
