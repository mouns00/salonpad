/* RUE REBELLE — beat'em up coopératif 1 à 8 joueurs, style 16 bits */
SP.add({id:'brawl',icon:'👊',name:'Rue Rebelle',desc:'Bagarre en équipe, 3 niveaux',color:'#b71c1c',run:async function(){
const W=320,H=180,c=SP.canvas(W,H),PL=SP.players(),D=SP.diff,NP=PL.length;
const rnd=i=>{const x=Math.sin(i*12.9898)*43758.5453;return x-Math.floor(x)};
const F=[{n:'KARIM',d:'BOXEUR THAÏ',sp:72,pw:1,hp:100,pal:{skin:'#c68642',hair:'#1b1b1b',shirt:'#d32f2f',pants:'#212121',belt:'#ffd166',glove:'#ff1744'}},
 {n:'LINA',d:'RAPIDE',sp:92,pw:.8,hp:85,pal:{skin:'#f1c27d',hair:'#ff7043',shirt:'#7e57c2',pants:'#1565c0',belt:'#fff',glove:'#fff'}},
 {n:'BRUNO',d:'COSTAUD',sp:56,pw:1.45,hp:135,sc:1.12,pal:{skin:'#8d5524',hair:'#3e2723',shirt:'#2e7d32',pants:'#4e342e',belt:'#000',glove:'#a1887f'}},
 {n:'ZOÉ',d:'ACROBATE',sp:82,pw:.95,hp:95,kick:1,pal:{skin:'#ffdbac',hair:'#fdd835',shirt:'#00acc1',pants:'#eceff1',belt:'#e91e63',glove:'#e91e63'}}];
const ET={punk:{hp:30,sp:42,dmg:6,pts:100,pal:{skin:'#e0ac69',hair:'#76ff03',shirt:'#ff6f00',pants:'#37474f',belt:'#000',glove:'#e0ac69'}},
 knife:{hp:24,sp:62,dmg:9,pts:150,dash:1,pal:{skin:'#d7a17a',hair:'#b71c1c',shirt:'#263238',pants:'#000',belt:'#90a4ae',glove:'#cfd8dc'}},
 brute:{hp:85,sp:30,dmg:14,pts:300,sc:1.35,pal:{skin:'#a1665e',hair:'#000',shirt:'#5d4037',pants:'#212121',belt:'#ffab00',glove:'#a1665e'}},
 boss:{hp:320,sp:46,dmg:17,pts:2000,sc:1.6,boss:1,pal:{skin:'#b0bec5',hair:'#eee',shirt:'#880e4f',pants:'#1a1a1a',belt:'#ffd600',glove:'#ffd600'}}};
const ST=[{n:'LA RUE',boss:'GROS BILL'},{n:'LE PORT',boss:'CAPITAINE CROC'},{n:'LE TOIT',boss:'MÉGA BOSS'}];
const k={};PL.forEach(p=>k[p.id]={});
/* ---------- choix des persos ---------- */
const pick={},ok={};PL.forEach((p,i)=>{pick[p.id]=i%4});
SP.pad('pad');SP.music('menu');
SP.input((p,v)=>{const K=k[p.id];if(!K)return;K[v[0]]=v[1]=='1';
 if(G){if(v=='A1')atk(P[p.id]);if(v=='B1')jump(P[p.id]);return}
 if(ok[p.id])return;if(v=='L1'||v=='R1'){pick[p.id]=(pick[p.id]+(v=='L1'?3:1))%4;SP.sfx('select')}if(v=='A1'){ok[p.id]=1;SP.sfx('ok')}});
let G=null,t0=performance.now();
await SP.loop(dt=>{const t=(performance.now()-t0)/1000,left=Math.max(0,20-t|0);
 c.fillStyle='#120826';c.fillRect(0,0,W,H);for(let i=0;i<40;i++){c.fillStyle='#ffffff'+(i%3?'22':'55');c.fillRect(rnd(i)*W,(rnd(i+9)*H+t*20*(1+i%3))%H,1,1)}
 SP.text(c,'CHOISIS TON COMBATTANT',W/2,8,8,'#ffd166','center');
 F.forEach((f,i)=>{const x=40+i*80;c.fillStyle='#000';c.fillRect(x-30,26,60,100);c.fillStyle='#2a1458';c.fillRect(x-28,28,56,96);
  guy({x:x,y:100,z:0,face:1,sc:1.6*(f.sc||1),pal:f.pal,st:'idle',anim:t,band:null});SP.text(c,f.n,x,104,8,'#fff','center');SP.text(c,f.d,x,115,6,'#aaa','center');
  PL.filter(p=>pick[p.id]==i).forEach((p,j)=>{c.fillStyle=p.col;c.fillRect(x-28+j*14,130,12,12);SP.text(c,ok[p.id]?'✓':p.name[0],x-22+j*14,132,6,'#000','center')})});
 SP.text(c,'◀ ▶ CHOISIR · A VALIDER · '+left+'s',W/2,160,6,'#fff','center');
 return t>20||PL.every(p=>ok[p.id])});
if(!SP.alive)return;
/* ---------- état ---------- */
const P={};PL.forEach((p,i)=>{const f=F[pick[p.id]];P[p.id]={p:p,f:f,x:40+i*12,y:130+i%4*10,z:0,vz:0,face:1,sc:f.sc||1,pal:f.pal,band:p.col,kick:f.kick,hp:f.hp,max:f.hp,lives:3,st:'idle',t:0,inv:2,anim:0,combo:0,last:0,flash:0}});
G=1;let stg=0,cam=0,en=[],items=[],fx=[],wave=0,shake=0,msgT=0,msg='',bossE=null,go=0;
const pls=()=>PL.map(p=>P[p.id]).filter(q=>!q.out);
const LOCK=[240,560,880,1180];
function spawn(type,side,y){const e=ET[type],m=(.7+.3*D)*(e.boss?1+.35*(NP-1):1);
 en.push({type:type,e:e,x:side>0?cam+W+20:cam-20,y:y||118+Math.random()*50,z:0,vz:0,vx:0,face:-side,sc:e.sc||1,pal:e.pal,hp:e.hp*m,max:e.hp*m,st:'walk',t:0,cd:1+Math.random(),anim:Math.random()*9,flash:0});
 if(e.boss)bossE=en[en.length-1]}
function wave0(){const n=Math.min(9,1+D+Math.ceil(NP/2)+wave),T=['punk','punk','knife'];
 if(wave==3){spawn('boss',1,140);for(let i=0;i<D;i++)spawn('punk',i%2?1:-1);SP.music('boss');return}
 for(let i=0;i<n;i++)spawn(i%4==3&&(wave>0||D>1)?'brute':T[(i+wave+stg)%3],i%2?-1:1);
 items.push({x:LOCK[wave]+60+Math.random()*150,y:125+Math.random()*40,kind:'barrel',hp:1})}
function startStage(){cam=0;wave=0;en=[];items=[];bossE=null;pls().forEach((q,i)=>{q.x=30+i*14;q.y=130+i%4*10;q.inv=2;q.st='idle'});msg='STAGE '+(stg+1)+' : '+ST[stg].n;msgT=2.5;SP.music('action');spawned=0}
let spawned=0;startStage();
/* ---------- actions ---------- */
function atk(q){if(!q||q.out||q.st=='down'||q.st=='hurt')return;
 if(q.z>0){if(!q.jk){q.jk=1;q.hitDone=0;SP.sfx('jump')}return}
 if(q.st=='atk')return;const now=performance.now();q.combo=now-q.last<550?(q.combo+1)%3:0;q.last=now;
 q.st='atk';q.at=q.combo==2?.34:.2;q.t=q.at;q.hitDone=0}
function jump(q){if(!q||q.out||q.z>0||q.st=='down'||q.st=='hurt'||q.st=='atk')return;q.vz=230;q.jk=0;SP.sfx('jump')}
function hitBox(q,range,dmg,kd){let hit=0;
 en.forEach(e=>{if(e.st=='down'||e.dead)return;const dx=(e.x-q.x)*q.face;if(dx>-4&&dx<range*q.sc+e.sc*4&&Math.abs(e.y-q.y)<12&&Math.abs(e.z-q.z)<26){
  hit=1;e.hp-=dmg;e.flash=.15;e.face=-q.face;SP.score(q.p,10);spark(e.x,e.y-20*e.sc-e.z,q.p.col);
  if(e.hp<=0||(kd&&!e.e.boss)){e.st='down';e.t=1.1;e.vx=q.face*130;e.vz=170;if(e.hp<=0){SP.score(q.p,e.e.pts);if(e.e.boss)SP.sfx('explode')}}
  else{e.st='hurt';e.t=.28;e.x+=q.face*4}}});
 items.forEach(it=>{if(it.kind=='barrel'&&it.hp>0&&Math.abs(it.x-q.x)<range+6&&Math.abs(it.y-q.y)<12){it.hp=0;it.kind='food';SP.sfx('explode');hit=1;for(let i=0;i<10;i++)spark(it.x,it.y-10,'#8d6e63')}});
 if(hit){SP.sfx('hit');shake=kd?.2:.08}}
function hurt(q,dmg,from){if(q.inv>0||q.st=='down'||q.out)return;q.hp-=dmg*(.6+.25*D);q.flash=.2;spark(q.x,q.y-22-q.z,'#fff');SP.sfx('hit');shake=.12;q.face=from.x>q.x?1:-1;
 if(q.hp<=0||dmg>=14){q.st='down';q.t=q.hp<=0?2:1;q.vz=150;q.vxk=-q.face*90}else{q.st='hurt';q.t=.3}}
function spark(x,y,col){for(let i=0;i<6;i++)fx.push({x:x,y:y,vx:(Math.random()-.5)*140,vy:(Math.random()-.8)*120,t:.35,col:col})}
/* ---------- dessin ---------- */
function R(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function guy(e){const s=e.sc,x=Math.round(e.x-(G?cam:0)),y=Math.round(e.y),z=Math.round(e.z),pal=e.pal,fl=e.flash>0,st=e.st;
 c.fillStyle='#0007';c.fillRect(x-8*s,y-2,16*s,4);
 if(e.inv>0&&(e.inv*12|0)%2)return;
 c.save();c.translate(x,y-z);c.scale(e.face*s,s);
 if(st=='down'){c.rotate(-1.45)}
 const C=col=>fl?'#fff':col,w=(st=='walk'?Math.sin(e.anim*14)*3:0)|0,air=z>0,
  punch=st=='atk'&&e.t<e.at*.75&&!(e.combo==2&&e.kick),kick=(st=='atk'&&e.combo==2&&e.kick&&e.t<e.at*.75)||(air&&e.jk)||(st=='hit'),wind=st=='wind';
 // jambes
 if(kick){R(-5,-14,4,12,C(pal.pants));R(1,-15,15,4,C(pal.pants));R(15,-16,4,5,'#222')}
 else if(air){R(-5,-14,4,8,C(pal.pants));R(1,-14,4,8,C(pal.pants));R(-6,-7,5,3,'#222');R(1,-7,5,3,'#222')}
 else{R(-5+w,-14,4,12,C(pal.pants));R(1-w,-14,4,12,C(pal.pants));R(-6+w,-3,6,3,'#222');R(1-w,-3,6,3,'#222')}
 R(-6,-29,12,15,C(pal.shirt));R(-6,-16,12,2,C(pal.belt));R(-6,-29,12,2,'#fff3');
 R(-7,-27,3,9,C(pal.skin));R(-8,-19,4,4,C(pal.glove));
 R(-4,-38,9,9,C(pal.skin));R(-5,-40,10,4,C(pal.hair));R(-5,-36,2,4,C(pal.hair));R(2,-35,2,2,'#000');R(3,-31,2,1,'#7a3b2e');
 if(e.band){R(-5,-37,10,2,e.band);R(-8,-37,3,2,e.band);R(-9,-35,2,3,e.band)}
 if(e.type=='knife'&&!fl){R(4,-20,9,2,'#eceff1')}
 if(punch){R(4,-27,12,4,C(pal.skin));R(15,-28,5,6,C(pal.glove));R(19,-27,4,4,'#fff6')}
 else if(wind){R(-11,-27,4,8,C(pal.skin));R(-13,-24,5,5,C(pal.glove))}
 else{R(3,-27,3,9,C(pal.skin));R(3,-19,4,4,C(pal.glove))}
 c.restore()}
function bg(){const s=stg,cx=cam;
 const sky=c.createLinearGradient(0,0,0,110);sky.addColorStop(0,['#14082e','#ff7043','#0d1b3d'][s]);sky.addColorStop(1,['#5a1a6e','#ffd180','#283e73'][s]);c.fillStyle=sky;c.fillRect(0,0,W,110);
 if(s==1){R(200-cx*.05,40,30,30,'#fff59d')}else for(let i=0;i<30;i++)R(rnd(i)*W,rnd(i+3)*70,1,1,'#fff8');
 if(s==2)R(260,20,16,16,'#eceff1');
 for(let i=0;i<14;i++){const bx=(i*48-cx*.25)%(14*48);const X=bx<-48?bx+14*48:bx,h=40+rnd(i+s*7)*50;R(X,110-h,44,h,['#2a1446','#6d4c41','#1a2547'][s]);
  for(let j=0;j<h/10-1;j++)for(let m=0;m<4;m++)if(rnd(i*31+j*7+m)>.5)R(X+4+m*10,110-h+5+j*10,5,5,['#ffd54f99','#ffe08288','#80deea88'][s])}
 if(s==1){const wv=performance.now()/300;for(let y=86;y<110;y+=4){R(0,y,W,4,y%8?'#1565c0':'#1976d2');for(let x=0;x<W;x+=16)R(((x+Math.sin(wv+y)*6-cx*.5)%W+W)%W,y,6,1,'#90caf9')}
  for(let i=0;i<3;i++){const X=((i*260-cx*.5)%780+780)%780-100;R(X,30,4,80,'#263238');R(X,30,60,4,'#263238');R(X+56,34,1,30,'#000')}}
 const nx=-cx*.6;
 for(let i=Math.floor(-nx/64)-1;i<Math.floor(-nx/64)+7;i++){const X=i*64+nx;
  if(s==0){R(X,58,62,52,['#4a148c','#311b92','#880e4f'][((i%3)+3)%3]);R(X+6,70,20,26,'#000');R(X+8,72,16,22,rnd(i)>.5?'#ffca28':'#4dd0e1');R(X+34,64,24,8,'#000');if(rnd(i+4)>.4)R(X+35,65,22,6,['#ff4081','#76ff03','#18ffff'][((i%3)+3)%3])}
  if(s==2){R(X+8,96,10,14,'#546e7a');R(X+30,100,20,10,'#455a64');R(X+32,98,16,2,'#78909c')}}
 const fl=['#3d3d4e','#8d6e63','#607d8b'][s];R(0,110,W,70,fl);R(0,110,W,4,'#0005');
 for(let x=(-cx)%32;x<W;x+=32){if(s==1)R(x,110,1,70,'#5d4037');else{R(x,140,16,2,s?'#90a4ae':'#ffffff44')}}
 if(s==0)R(0,112,W,6,'#555566')}
function hud(){const n=PL.length,bw=W/n;R(0,0,W,24,'#000c');
 PL.forEach((p,i)=>{const q=P[p.id],x=i*bw+2;SP.text(c,p.name.slice(0,7),x,2,6,p.col);
  R(x,11,bw-6,5,'#400');R(x,11,Math.max(0,(bw-6)*q.hp/q.max),5,q.hp/q.max>.3?'#76ff03':'#ff1744');R(x,11,bw-6,1,'#fff4');
  SP.text(c,q.out?'K.O.':'♥'+Math.max(0,q.lives),x,17,6,'#ff8a80');SP.text(c,''+p.score,x+bw-6,17,6,'#ffd166','right')});
 if(bossE&&!bossE.dead){R(60,166,200,8,'#000');R(61,167,198*Math.max(0,bossE.hp/bossE.max),6,'#d500f9');SP.text(c,ST[stg].boss,160,157,6,'#fff','center')}}
/* ---------- boucle ---------- */
let over=0,endT=0;
await SP.loop(dt=>{
 const alive=pls(),K=q=>k[q.p.id];
 if(msgT>0)msgT-=dt;
 // joueurs
 alive.forEach(q=>{const kk=K(q);q.inv-=dt;q.flash-=dt;q.anim+=dt;
  if(q.z>0||q.vz){q.vz-=640*dt;q.z+=q.vz*dt;if(q.st=='down')q.x+=(q.vxk||0)*dt;if(q.z<=0){q.z=0;q.vz=0;q.jk=0}}
  if(q.jk&&q.z>0&&!q.hitDone){const before=fx.length;hitBox(q,22,(q.f.kick?16:12)*q.f.pw,1);if(fx.length>before)q.hitDone=1}
  if(q.st=='down'){q.t-=dt;if(q.t<=0&&q.z==0){if(q.hp<=0){q.lives--;if(q.lives<0){q.out=1;q.p.c.send({t:'ui',m:'wait',o:{text:'💀 K.O. !<br>Encourage ton équipe !'},s:q.p.score,r:1,col:q.p.col})}else{q.hp=q.max;q.inv=2.5;SP.sfx('power')}}q.st='idle'}}
  else if(q.st=='hurt'){q.t-=dt;if(q.t<=0)q.st='idle'}
  else if(q.st=='atk'){q.t-=dt;if(!q.hitDone&&q.t<q.at*.6){q.hitDone=1;const big=q.combo==2;hitBox(q,big&&q.f.kick?24:18,(big?14:7)*q.f.pw,big)}if(q.t<=0)q.st='idle'}
  else{const dx=(kk.R?1:0)-(kk.L?1:0),dy=(kk.D?1:0)-(kk.U?1:0);q.x+=dx*q.f.sp*dt;q.y+=dy*q.f.sp*.55*dt;if(dx)q.face=dx;if(q.z==0)q.st=dx||dy?'walk':'idle'}
  if(q.st=='walk'||q.z>0){const kk2=K(q),dx=(kk2.R?1:0)-(kk2.L?1:0);if(q.z>0){q.x+=dx*q.f.sp*dt;if(dx)q.face=dx}}
  q.y=Math.max(116,Math.min(172,q.y));q.x=Math.max(cam+8,Math.min(cam+W-8,q.x));
  items.forEach(it=>{if(it.kind=='food'&&!it.got&&Math.abs(it.x-q.x)<10&&Math.abs(it.y-q.y)<8){it.got=1;q.hp=Math.min(q.max,q.hp+45);SP.sfx('coin');SP.score(q.p,50)}})});
 // ennemis
 en.forEach(e=>{e.flash-=dt;e.anim+=dt;const tg=alive.slice().sort((a,b)=>Math.abs(a.x-e.x)+Math.abs(a.y-e.y)-Math.abs(b.x-e.x)-Math.abs(b.y-e.y))[0];
  if(e.z>0||e.vz){e.vz-=640*dt;e.z+=e.vz*dt;e.x+=e.vx*dt;if(e.z<=0){e.z=0;e.vz=0;if(e.st=='down')shake=.05}}
  if(e.st=='down'){e.t-=dt;if(e.t<=0&&e.z==0){if(e.hp<=0)e.dead=1;else{e.st='walk';e.cd=.6}}return}
  if(e.st=='hurt'){e.t-=dt;if(e.t<=0)e.st='walk';return}
  if(!tg)return;e.cd-=dt;
  if(e.st=='dash'||e.st=='charge'){e.t-=dt;e.x+=e.face*(e.st=='charge'?190:170)*dt;alive.forEach(q=>{if(Math.abs(q.x-e.x)<12*e.sc&&Math.abs(q.y-e.y)<10&&q.z<20)hurt(q,e.e.dmg,e)});if(e.t<=0){e.st='walk';e.cd=1.5}return}
  if(e.st=='wind'){e.t-=dt;if(e.t<=0){e.st='rec';e.t=.35;alive.forEach(q=>{const dx=(q.x-e.x)*e.face;if(dx>-2&&dx<22*e.sc&&Math.abs(q.y-e.y)<11&&q.z<20)hurt(q,e.e.dmg,e)})}return}
  if(e.st=='rec'){e.t-=dt;if(e.t<=0)e.st='walk';return}
  const side=e.x<tg.x?-1:1,gx=tg.x+side*20*e.sc,dx=gx-e.x,dy=tg.y-e.y,sp=e.e.sp*(.8+.15*D);
  if(Math.abs(dx)>3)e.x+=Math.sign(dx)*sp*dt;if(Math.abs(dy)>2)e.y+=Math.sign(dy)*sp*.6*dt;e.face=e.x<tg.x?1:-1;
  en.forEach(o=>{if(o!=e&&!o.dead&&Math.abs(o.x-e.x)<10&&Math.abs(o.y-e.y)<6)e.y+=(e.y<o.y?-1:1)*20*dt});
  if((e.e.dash||e.e.boss)&&e.cd<=0&&Math.abs(tg.y-e.y)<8&&Math.abs(tg.x-e.x)>50&&Math.random()<.03){e.st=e.e.boss?'charge':'dash';e.t=e.e.boss?.9:.35;SP.sfx('power');return}
  if(e.cd<=0&&Math.abs(dx)<6&&Math.abs(dy)<6){e.st='wind';e.t=Math.max(.18,.42-.07*D);e.cd=Math.max(.5,1.6-.3*D)+Math.random()}});
 en=en.filter(e=>!e.dead);
 // caméra et vagues
 if(!over){const front=Math.max.apply(null,alive.map(q=>q.x).concat([0]));
  if(!en.length&&spawned==wave+1){wave++;go=2;if(wave>=LOCK.length){SP.sfx('win');alive.forEach(q=>SP.score(q.p,500));stg++;bossE=null;if(stg>=3){over=1;msg='VICTOIRE !';msgT=99;endT=4}else{msg='STAGE TERMINÉ !';msgT=2;setTimeout(()=>{if(SP.alive)startStage()},2000);spawned=-1}}}
  if(spawned>=0&&wave<LOCK.length){cam=Math.min(LOCK[wave],Math.max(cam,front-150));if(cam>=LOCK[wave]-1&&spawned==wave){spawned++;wave0()}}
  if(!alive.length){over=1;msg='GAME OVER';msgT=99;endT=4;SP.sfx('lose');SP.music(null)}}
 else{endT-=dt;if(endT<=0)return true}
 go-=dt;fx.forEach(f=>{f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=300*dt});fx=fx.filter(f=>f.t>0);
 // rendu
 shake-=dt;c.save();if(shake>0)c.translate((Math.random()-.5)*4,(Math.random()-.5)*4);bg();
 items.forEach(it=>{const x=it.x-cam;if(it.got)return;if(it.kind=='barrel'){R(x-7,it.y-16,14,16,'#8d6e63');R(x-7,it.y-12,14,2,'#4e342e');R(x-7,it.y-5,14,2,'#4e342e')}else{R(x-6,it.y-5,12,5,'#fff');R(x-5,it.y-9,10,5,'#ff8f00');R(x+3,it.y-11,3,4,'#fff')}});
 alive.concat(en).sort((a,b)=>a.y-b.y).forEach(guy);
 fx.forEach(f=>R(f.x-cam,f.y,2,2,f.col));c.restore();hud();
 if(go>0&&(go*4|0)%2&&!over)SP.text(c,'GO ▶',W-10,70,12,'#ffd166','right');
 if(msgT>0){R(0,74,W,26,'#000a');SP.text(c,msg,W/2,82,10,'#ffd166','center')}
});
}});
