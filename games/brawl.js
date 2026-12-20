/* RUE REBELLE — beat'em up coopératif 1 à 8 joueurs, style Mega Drive 16 bits (façon Streets of Rage). Compatible Chrome 68. */
SP.add({id:'brawl',icon:'👊',name:'Rue Rebelle',desc:'Beat\'em up 16 bits · 3 niveaux · coop',color:'#b71c1c',run:async function(){
const W=384,H=216,c=SP.canvas(W,H),PL=SP.players(),D=SP.diff,NP=PL.length;
const M=Math,sin=M.sin,cos=M.cos,PI=M.PI,rn=M.random,ab=M.abs,fl=M.floor,rd=M.round,mn=M.min,mx=M.max,sg=M.sign;
const rr=(a,b)=>a+rn()*(b-a),sr=i=>{const x=sin(i*127.1+311.7)*43758.5453;return x-fl(x)};
const cv=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;const x=e.getContext('2d');x.imageSmoothingEnabled=false;return [e,x]};
const R=(x,a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(rd(a),rd(b),w,h)};
const hh=n=>('0'+mx(0,mn(255,rd(n))).toString(16)).slice(-2),h2=h=>{if(h.length==4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];return [parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)]};
const mixc=(a,b,t)=>{const p=h2(a),q=h2(b);return '#'+hh(p[0]+(q[0]-p[0])*t)+hh(p[1]+(q[1]-p[1])*t)+hh(p[2]+(q[2]-p[2])*t)};
const OL='#0b0710';
/* ---------- audio perso (Web Audio) ---------- */
let MA=null,MN=null;try{MA=new(window.AudioContext||window.webkitAudioContext)();MN=MA.createBuffer(1,MA.sampleRate,MA.sampleRate);const d=MN.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rn()*2-1}catch(e){MA=null}
const tn=(f,d,ty,v,f2,dl)=>{if(!MA)return;const o=MA.createOscillator(),g=MA.createGain(),s=MA.currentTime+(dl||0);o.type=ty||'square';o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(v||.08,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g);g.connect(MA.destination);o.start(s);o.stop(s+d+.02)};
const nz=(d,v,f1,f2,dl,ty)=>{if(!MA)return;const n=MA.createBufferSource(),g=MA.createGain(),f=MA.createBiquadFilter(),s=MA.currentTime+(dl||0);n.buffer=MN;f.type=ty||'bandpass';f.frequency.setValueAtTime(f1,s);if(f2)f.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);n.connect(f);f.connect(g);g.connect(MA.destination);n.start(s);n.stop(s+d)};
const SN={punch:()=>{nz(.09,.4,900,300);tn(150,.09,'square',.14,45)},kick:()=>{nz(.12,.45,500,200);tn(110,.12,'square',.16,35)},
 heavy:()=>{nz(.22,.55,400,100);tn(90,.28,'sawtooth',.18,28);SP.sfx('hit')},whoosh:()=>nz(.15,.1,500,2600),
 clink:()=>{tn(2600,.2,'sine',.13,2300);tn(3900,.13,'triangle',.07);nz(.05,.15,6000,6000,0,'highpass')},
 wep:()=>{nz(.16,.45,2200,700);tn(420,.14,'square',.1,150)},land:()=>{nz(.13,.28,220,80,0,'lowpass');tn(70,.13,'sine',.28,35)},
 quake:()=>{nz(.8,.6,160,40,0,'lowpass');tn(60,.8,'sawtooth',.22,20);SP.sfx('explode')},kiai:()=>{tn(520,.2,'sawtooth',.06,230)},
 pick:()=>{tn(660,.07,'square',.06);tn(990,.1,'square',.06,0,.07)},brk:()=>{nz(.3,.4,3000,500,0,'highpass');tn(200,.12,'square',.07,70)},
 food:()=>{[523,659,784,1047,1319].forEach((f,i)=>tn(f,.1,'triangle',.1,0,i*.06))},spc:()=>{tn(180,.4,'sawtooth',.07,900);nz(.4,.2,300,3000)},
 star:()=>{tn(1400,.12,'square',.05,2200)},boss:()=>{tn(110,.9,'sawtooth',.14,55);tn(82,.9,'square',.1,41);SP.sfx('power')}};
let lastS={};const snd=(n,gap)=>{try{const t=performance.now();if(gap&&lastS[n]&&t-lastS[n]<gap)return;lastS[n]=t;if(MA&&MA.state=='suspended')MA.resume();SN[n]?SN[n]():SP.sfx(n)}catch(e){}};
/* ---------- personnages ---------- */
const CH=[
{n:'KARIM',d:'BOXEUR THAÏ',sp:70,pw:1,hp:100,sc:1,bw:1,sk:'#d49a5a',hs:'short',hr:'#16110d',hb:'#e53935',ts:'bare',tc:'#d49a5a',bs:'shorts',bc:'#d32f2f',belt:'#ffd54f',gl:'#e53935',shoe:'#e8e8e8',wrap:'#f2f2f2',spc:'GENOU VOLANT',fin:'GENOU SAUTÉ'},
{n:'LINA',d:'RAPIDE',sp:92,pw:.8,hp:85,sc:1,bw:.85,sk:'#f3c9a0',hs:'pony',hr:'#f07a2c',ts:'crop',tc:'#8e4fd0',bs:'pants',bc:'#2a66c9',belt:'#ffffff',gl:'#ffffff',gs:6,shoe:'#ffffff',spc:'HÉLICE',fin:'COUP TOURNANT'},
{n:'BRUNO',d:'COSTAUD',sp:56,pw:1.45,hp:135,sc:1.1,bw:1.3,sk:'#8a5a38',hs:'bald',hr:'#2a1a12',bd:1,ts:'vest',tc:'#2f8f46',bs:'pants',bc:'#5b4636',belt:'#111111',gl:'#a1887f',shoe:'#222222',spc:'SÉISME',fin:'COUP DE TÊTE'},
{n:'ZOÉ',d:'ACROBATE',sp:82,pw:.95,hp:95,sc:1,bw:.9,sk:'#ffdcc0',hs:'bob',hr:'#f6d04d',hb:'#ff4f9a',ts:'jacket',tc:'#18b8cc',bs:'pants',bc:'#f2f4f8',belt:'#ff4f9a',gl:'#ff4f9a',gs:6,shoe:'#ff4f9a',spc:'CAPOEIRA',fin:'SALTO'}];
CH.forEach((q,i)=>q.id='c'+i);
const ET={
punk:{id:'punk',n:'VOYOU',hp:40,sp:44,dmg:7,pts:100,gd:.22,dg:.08,sc:1,bw:1,sk:'#e0ac69',hs:'mohawk',hr:'#7bff2a',ts:'jacket',tc:'#ff7a1a',bs:'pants',bc:'#4a5560',belt:'#222222',gl:'#e0ac69',shoe:'#1c1c1c',atk:['m2','m2','m1']},
knife:{id:'knife',n:'RÔDEUR',hp:34,sp:58,dmg:8,pts:150,gd:.12,dg:.35,sc:1,bw:.95,sk:'#d7a17a',hs:'hood',hr:'#222a38',ts:'hoodie',tc:'#2b3445',bs:'pants',bc:'#15171c',belt:'#111111',gl:'#d7a17a',shoe:'#0c0c10',mask:'#8a8f9a',wp:'knife',atk:['m1','dash','m1']},
brute:{id:'brute',n:'COLOSSE',hp:130,sp:30,dmg:14,pts:350,gd:.3,dg:0,sc:1.2,bw:1.45,sk:'#e0a595',hs:'bald',hr:'#3a2a2a',ts:'strap',tc:'#d83a3a',bs:'pants',bc:'#3a5a8a',belt:'#222222',gl:'#e0a595',shoe:'#2a2a2a',atk:['m1','grab','m1'],arm:1},
jump:{id:'jump',n:'SAUTEUR',hp:36,sp:68,dmg:8,pts:150,gd:.15,dg:.45,sc:1,bw:.9,sk:'#c68a5a',hs:'bandana',hr:'#222222',hb:'#e8c030',ts:'tank',tc:'#f2f2f2',bs:'pants',bc:'#7f4fc9',belt:'#e8c030',gl:'#c68a5a',shoe:'#e8c030',atk:['m1','leap','leap']},
boxer:{id:'boxer',n:'BOXEUR',hp:72,sp:46,dmg:9,pts:250,gd:.6,dg:.2,sc:1,bw:1.1,sk:'#b87850',hs:'slick',hr:'#101010',ts:'bare',tc:'#b87850',bs:'shorts',bc:'#2b6fd6',belt:'#ffffff',gl:'#2b6fd6',shoe:'#ffffff',atk:['m3','m3'],counter:.65},
b1:{id:'b1',n:'GROS BILL',boss:1,hp:420,sp:42,dmg:13,pts:3000,gd:.3,dg:0,sc:1.3,bw:1.5,sk:'#d9a07a',hs:'bandana',hr:'#2a1a12',hb:'#c62828',bd:1,sgl:1,ts:'vest',tc:'#1a1a1f',bs:'pants',bc:'#304a7a',belt:'#8a8a8a',gl:'#d9a07a',shoe:'#1a1a1a',atk:['m2','dash','slam','m2']},
b2:{id:'b2',n:'CAPITAINE CROC',boss:1,hp:520,sp:56,dmg:12,pts:4000,gd:.3,dg:.3,sc:1.18,bw:1.2,sk:'#c99068',hs:'hat',hr:'#101010',bd:1,pt:1,ts:'coat',tc:'#7a1a2a',bs:'pants',bc:'#1b1b22',belt:'#ffd54f',gl:'#c99068',shoe:'#150e0a',wp:'sabre',atk:['m3','dash','proj','m3']},
b3:{id:'b3',n:'LE PATRON',boss:1,hp:680,sp:64,dmg:13,pts:6000,gd:.35,dg:.35,sc:1.2,bw:1.1,sk:'#e8c0a0',hs:'slick',hr:'#e8e8f0',sgl:1,ts:'suit',tc:'#1c1c2c',bs:'pants',bc:'#1c1c2c',belt:'#c91f37',gl:'#f2f2f2',gs:5,shoe:'#0a0a0a',atk:['m4','proj','whirl','grab','dash']}};
/* ---------- moteur de sprites ---------- */
function ik(ax,ay,tx,ty,l1,l2,leg){let dx=tx-ax,dy=ty-ay,d=M.sqrt(dx*dx+dy*dy);const m=l1+l2-.6;if(d>m){dx*=m/d;dy*=m/d;d=m}if(d<1)d=1;const a=M.atan2(dy,dx),A=M.acos(mx(-1,mn(1,(l1*l1+d*d-l2*l2)/(2*l1*d)))),p1=[ax+l1*cos(a-A),ay+l1*sin(a-A)],p2=[ax+l1*cos(a+A),ay+l1*sin(a+A)];
 return [leg?(p1[0]>p2[0]?p1:p2):(p1[1]>p2[1]?p1:p2),[ax+dx,ay+dy]]}
function limb(x,pts,w,col,cd){const s=(sz,off,cc)=>{x.fillStyle=cc;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],n=mx(1,mx(ab(b[0]-a[0]),ab(b[1]-a[1]))|0);for(let j=0;j<=n;j++)x.fillRect(rd(a[0]+(b[0]-a[0])*j/n-w/2)+off,rd(a[1]+(b[1]-a[1])*j/n-w/2)+off,sz,sz)}};s(w+2,-1,OL);s(w,0,cd);s(w-1,0,col)}
function pose(n,k){const o={hy:0,t:1,h:[1,0],ha:[9,-1],hb:[5,4],fa:[7,0],fb:[-6,0],rot:0,dy:0,ex:0,wg:-40,sw:0};
 switch(n){
 case'idle':o.hy=k;o.sw=k;o.ha[1]-=k;o.hb[1]-=k;break;
 case'walk':{const w=[[9,0,-8,0,7,-1,3,4,1],[3,0,-2,-5,9,-3,6,3,0],[-7,0,9,0,4,3,10,-2,1],[-2,-5,3,0,6,3,8,-2,0]][k];o.fa=[w[0],w[1]];o.fb=[w[2],w[3]];o.ha=[w[4],w[5]];o.hb=[w[6],w[7]];o.hy=w[8];o.sw=k&1;break}
 case'p1':if(k==0){o.t=-2;o.ha=[3,3];o.hb=[8,-1];o.fa=[8,0]}else if(k==1){o.t=5;o.ha=[19,-3];o.hb=[6,0];o.fa=[11,0];o.fb=[-9,0];o.ex=1;o.h=[3,0]}else{o.t=3;o.ha=[13,-2];o.hb=[6,0];o.fa=[10,0];o.fb=[-8,0]}break;
 case'p2':if(k==0){o.t=1;o.hb=[3,3];o.ha=[7,-1]}else if(k==1){o.t=7;o.hb=[19,-3];o.ha=[3,1];o.fa=[12,0];o.fb=[-9,0];o.ex=1;o.h=[4,0]}else{o.t=4;o.hb=[12,-2];o.ha=[5,0];o.fa=[10,0];o.fb=[-8,0]}break;
 case'p3':if(k==0){o.hy=3;o.t=-3;o.ha=[3,8];o.hb=[6,2];o.fa=[9,0]}else if(k==1){o.hy=2;o.t=5;o.ha=[15,-14];o.hb=[6,0];o.fa=[12,0];o.fb=[-9,0];o.ex=1;o.h=[3,-1]}else{o.hy=1;o.t=3;o.ha=[11,-8];o.fa=[10,0];o.fb=[-8,0]}break;
 case'back':o.t=k?5:2;o.fb=k?[-20,-9]:[-8,-3];o.fa=[5,0];o.ha=[8,-4];o.hb=[5,-3];o.ex=k?1:0;o.h=[3,0];break;
 case'fk':if(k==0){o.hy=4;o.t=-2;o.ha=[3,2];o.hb=[6,0]}else if(k==1){o.hy=-2;o.t=3;o.fa=[13,-17];o.fb=[-5,-7];o.ha=[11,-14];o.hb=[9,-12];o.ex=1}else{o.hy=2;o.ha=[8,-2]}break;
 case'fl':if(k==0){o.hy=2;o.t=-3;o.fa=[8,0];o.ha=[-2,-4]}else{o.hy=-2;o.t=-5;o.fa=[22,-20];o.fb=[-3,-3];o.ha=[-9,-7];o.hb=[-10,2];o.ex=1;o.h=[-1,0]}break;
 case'fb':if(k==0){o.hy=3;o.t=-4;o.ha=[3,3];o.hb=[6,1]}else if(k==1){o.hy=3;o.t=10;o.h=[5,3];o.ha=[14,4];o.hb=[11,5];o.fa=[13,0];o.fb=[-10,0];o.ex=1}else{o.hy=2;o.t=5;o.ha=[9,2]}break;
 case'fz':if(k==0){o.hy=4;o.t=-2;o.ha=[3,2]}else if(k==1){o.rot=-70;o.fa=[11,-14];o.fb=[-4,-4];o.ha=[2,-6];o.ex=1}else if(k==2){o.rot=-170;o.fa=[8,-6];o.fb=[0,-10];o.ha=[4,-6]}else{o.hy=3;o.rot=0}break;
 case'jump':o.fa=k?[5,-5]:[6,-9];o.fb=k?[-4,-2]:[-3,-5];o.ha=k?[10,-3]:[9,-9];o.hb=k?[6,2]:[5,-5];break;
 case'jk':o.t=-4;o.fa=[21,-12];o.fb=[-3,-5];o.ha=[-5,1];o.hb=[-8,4];o.ex=1;break;
 case'dive':o.rot=58;o.ha=[16,0];o.hb=[14,3];o.fa=[7,-2];o.fb=[2,-3];o.ex=1;break;
 case'land':o.hy=4;o.t=2;o.ha=[8,5];o.hb=[5,6];break;
 case'hurt':o.hy=k;o.t=-5-k;o.h=[-3,1];o.ha=[-2,5];o.hb=[-4,6];o.ex=2;o.fa=[6,0];o.fb=[-9,0];break;
 case'down':o.rot=-90;o.dy=15;o.ex=3;o.ha=[-3,5];o.hb=[-5,6];o.fa=[5,0];o.fb=[0,0];o.h=[0,1];break;
 case'getup':o.rot=k?0:-45;o.dy=k?0:7;o.hy=k?4:2;o.ha=[8,6];o.hb=[5,6];o.ex=0;break;
 case'guard':o.hy=1;o.h=[0,2];o.t=1;o.ha=[9,-10];o.hb=[7,-9];o.fa=[8,0];o.fb=[-6,0];break;
 case'grab':o.t=3;o.ha=[15,-1];o.hb=[13,4];o.fa=[9,0];o.fb=[-8,0];o.ex=1;break;
 case'knee':o.t=2;o.ha=[12,-2];o.hb=[12,2];o.fa=[9,-9];o.fb=[-5,0];o.ex=1;break;
 case'throw':if(k==0){o.t=-3;o.ha=[9,-15];o.hb=[7,-14]}else{o.t=7;o.ha=[17,0];o.hb=[15,3];o.fa=[11,0];o.fb=[-9,0];o.ex=1}break;
 case'raise':o.t=-3;o.ha=[3,-14];o.hb=[6,-2];o.ex=1;break;
 case'pick':o.hy=6;o.h=[3,3];o.ha=[10,10];o.hb=[6,9];o.t=3;break;
 case'win':o.hy=k;o.ha=[6,-21+k];o.hb=[6,2];o.ex=1;break;
 case'wep':if(k==0){o.t=-3;o.ha=[2,-14];o.wg=-125}else if(k==1){o.t=6;o.ha=[16,-1];o.wg=-5;o.ex=1;o.fa=[11,0];o.fb=[-9,0]}else{o.t=3;o.ha=[14,5];o.wg=45}break;
 case'spin':o.hy=-1;o.t=-3;o.fa=[20,-19+k*2];o.fb=[-4,-1];o.ha=[-7,-8];o.hb=[-9,1];o.ex=1;break;
 case'spk':o.t=5;o.rot=24;o.fa=[11,-16];o.fb=[-7,-3];o.ha=[13,-15];o.hb=[10,-17];o.ex=1;break;
 case'sb0':o.t=-1;o.ha=[3,-21];o.hb=[7,-21];o.fa=[8,-3];o.fb=[-6,-4];o.ex=1;break;
 case'sb1':o.hy=6;o.t=8;o.h=[5,4];o.ha=[11,12];o.hb=[8,12];o.fa=[11,0];o.fb=[-9,0];o.ex=1;break;
 case'cart':o.rot=k*45;o.ha=[13,-6];o.hb=[-13,-6];o.fa=[13,-10];o.fb=[-13,-10];o.ex=1;break;
 case'fly':o.rot=k*90;o.ha=[8,-8];o.hb=[-8,-8];o.fa=[8,-6];o.fb=[-8,-6];o.ex=2;break;
 case'egrab':o.t=4;o.ha=[16,-6];o.hb=[15,0];o.fa=[10,0];o.fb=[-9,0];o.ex=1;break;}
 return o}
const HW=[7,9,10,11,11,11,11,10,9,7];
function head(x,P,cx,cy,o){const SK=P.sk,SKD=mixc(SK,'#000',.28),SKL=mixc(SK,'#fff',.2),hr=P.hr||'#000',hd=mixc(hr,'#000',.4),hl=mixc(hr,'#fff',.3),hs=P.hs,ex=o.ex||0;
 // cheveux / capuche arrière
 if(hs=='pony'){const s=o.sw;limb(x,[[cx-5,cy-3],[cx-9,cy+(s?3:0)],[cx-10,cy+7+s]],3,hr,hd)}
 if(hs=='hood'){R(x,cx-8,cy-8,15,15,OL);R(x,cx-7,cy-7,13,13,P.tc);R(x,cx-7,cy+2,13,4,mixc(P.tc,'#000',.3))}
 if(hs=='bandana'){R(x,cx-9,cy-3,4,3,OL);R(x,cx-8,cy-2,4,2,P.hb);R(x,cx-10,cy,3,3,OL);R(x,cx-9,cy,3,2,mixc(P.hb,'#000',.2))}
 if(hs=='headband'||(hs=='short'&&P.hb)){R(x,cx-9,cy-3,4,3,OL);R(x,cx-8,cy-2,4,2,P.hb);R(x,cx-10,cy,3,3,OL);R(x,cx-9,cy,3,2,P.hb)}
 R(x,cx-1,cy+3,5,5,OL);R(x,cx,cy+3,3,4,SKD); // cou
 for(let p=0;p<2;p++)for(let i=-1;i<=10;i++){const w=HW[mx(0,mn(9,i))]+(P.bw>1.2?1:0),y=cy-5+i;if(!p)R(x,cx-fl(w/2)-1,y,w+2,1,OL);else{R(x,cx-fl(w/2),y,w,1,SK);if(i>=0&&i<10){R(x,cx+fl(w/2)-1,y,1,1,SKD);if(i>0&&i<4)R(x,cx-fl(w/2),y,2,1,SKL)}}}
 R(x,cx-fl(HW[4]/2)-1,cy,3,3,OL);R(x,cx-fl(HW[4]/2),cy+.5,2,2,SKD); // oreille
 if(!P.sgl){const ey=cy-1;
  if(ex==3){R(x,cx,ey,1,1,'#222');R(x,cx+1,ey+1,1,1,'#222');R(x,cx+1,ey-1,1,1,'#222');R(x,cx,ey+1,1,1,'#222');R(x,cx+3,ey,1,1,'#222');R(x,cx+4,ey+1,1,1,'#222');R(x,cx+4,ey-1,1,1,'#222');R(x,cx+3,ey+1,1,1,'#222')}
  else if(ex==2){R(x,cx,ey,2,1,'#222');R(x,cx+3,ey,2,1,'#222')}
  else{R(x,cx,ey,2,2,'#fff');R(x,cx+3,ey,2,2,'#fff');R(x,cx+1,ey,1,2,'#141414');R(x,cx+4,ey,1,2,'#141414')}
  R(x,cx,ey-2,3,ex==1?2:1,hd==hr?'#222':(hs=='bald'?SKD:hd));R(x,cx+3,ey-2,3,ex==1?2:1,hs=='bald'?SKD:hd)}
 else{R(x,cx-1,cy-2,8,3,'#0a0a10');R(x,cx+1,cy-2,2,1,'#6a7a9a')}
 if(P.pt){R(x,cx+3,cy-3,4,4,'#000');R(x,cx-6,cy-3,13,1,'#000')}
 R(x,cx+4,cy+1,2,1,SKD);
 if(ex==1)R(x,cx+2,cy+2,4,2,'#3a0a0a'),R(x,cx+2,cy+2,4,1,'#fff');else if(ex>=2)R(x,cx+3,cy+2,2,2,'#3a0a0a');else R(x,cx+2,cy+3,3,1,'#6a2a2a');
 if(P.bd){for(let i=7;i<10;i++){const w=HW[i];R(x,cx-fl(w/2),cy-5+i,w,1,hr);if(i==8)R(x,cx+2,cy-5+i,3,1,ex>=1?'#3a0a0a':'#6a2a2a')}R(x,cx-fl(HW[5]/2),cy,3,4,hr);R(x,cx+1,cy+2,5,1,hr)}
 if(P.mask){R(x,cx-1,cy+1,8,5,P.mask);R(x,cx-1,cy+1,8,1,mixc(P.mask,'#000',.35))}
 // coiffure avant
 const cap=(a,b,w)=>R(x,cx-fl(w/2),cy-5+a,w,b,hr);
 if(hs=='short'||hs=='headband'){cap(-1,3,11);R(x,cx-6,cy-3,4,5,hr);R(x,cx-5,cy-5,5,1,hl);R(x,cx+1,cy-3,4,1,hd)}
 else if(hs=='pony'){cap(-1,3,11);R(x,cx-6,cy-3,3,6,hr);R(x,cx+2,cy-3,3,2,hr);R(x,cx-4,cy-5,6,1,hl);R(x,cx-5,cy-5,2,2,P.hb||hr)}
 else if(hs=='bob'){cap(-1,3,12);R(x,cx-6,cy-2,4,9,hr);R(x,cx-6,cy-2,2,9,hd);R(x,cx+1,cy-3,5,2,hr);R(x,cx-4,cy-5,6,1,hl);if(P.hb)R(x,cx-5,cy-3,10,1,P.hb)}
 else if(hs=='bald'){R(x,cx-3,cy-4,3,1,SKL);R(x,cx-1,cy-5,2,1,SKL)}
 else if(hs=='mohawk'){R(x,cx-4,cy-6,9,2,hd);R(x,cx-3,cy-9,2,5,hr);R(x,cx-1,cy-11,2,7,hr);R(x,cx+1,cy-9,2,5,hr);R(x,cx-5,cy-5,10,1,hr);R(x,cx-1,cy-10,1,3,hl)}
 else if(hs=='hood'){R(x,cx-8,cy-7,16,5,P.tc);R(x,cx-8,cy-7,16,1,mixc(P.tc,'#fff',.2));R(x,cx-8,cy-2,6,10,P.tc);R(x,cx-1,cy-3,8,2,'#06060a')}
 else if(hs=='bandana'){R(x,cx-6,cy-5,12,3,P.hb);R(x,cx-6,cy-5,12,1,mixc(P.hb,'#fff',.3));R(x,cx-5,cy-2,10,1,mixc(P.hb,'#000',.3))}
 else if(hs=='slick'){cap(-1,3,11);R(x,cx-6,cy-3,3,5,hr);R(x,cx-3,cy-5,7,1,hl);R(x,cx+2,cy-3,4,1,hr)}
 else if(hs=='hat'){R(x,cx-10,cy-6,21,1,OL);R(x,cx-9,cy-5,19,2,'#1b1b22');R(x,cx-10,cy-5,2,1,OL);R(x,cx-6,cy-12,13,7,OL);R(x,cx-5,cy-11,11,6,'#2a2a34');R(x,cx-5,cy-11,11,1,'#3c3c4a');R(x,cx-5,cy-7,11,1,'#ffd54f');R(x,cx+1,cy-10,3,3,'#e8e8e8')}}
function fig(x,P,o,wp){const bw=P.bw||1,hy=-21+o.hy,sx=o.t,sy=hy-15,SK=P.sk,SKD=mixc(SK,'#000',.3),ts=P.ts;
 const bare=ts=='bare'||ts=='vest'||ts=='crop'||ts=='tank'||ts=='strap',tc=P.tc,tcd=mixc(tc,'#000',.32),tcl=mixc(tc,'#fff',.22);
 const leg=(f,bk)=>{const hx=bk?-2*bw:2*bw,r=ik(hx,hy+2,f[0],f[1]-2,10,10,1),pc=P.bc,pd=mixc(pc,'#000',.32),lw=mx(4,rd(5*bw)),sh=P.bs=='shorts';
  limb(x,[[hx,hy+2],r[0]],lw,pc,pd);limb(x,[r[0],r[1]],lw-1,sh?SK:pc,sh?SKD:pd);
  if(P.wrap){const a=r[0],b=r[1];limb(x,[[a[0]+(b[0]-a[0])*.5,a[1]+(b[1]-a[1])*.5],b],lw-1,P.wrap,mixc(P.wrap,'#000',.25))}
  const fx=rd(f[0]),fy=rd(f[1]);R(x,fx-3,fy-5,9,6,OL);R(x,fx-2,fy-4,7,4,P.shoe);R(x,fx-2,fy-4,7,1,mixc(P.shoe,'#fff',.45));R(x,fx+4,fy-4,1,3,mixc(P.shoe,'#000',.25));R(x,fx-2,fy-1,7,1,mixc(P.shoe,'#000',.5))};
 const arm=(h,bk)=>{const sxx=sx+(bk?-4:4)*bw,syy=sy+2,r=ik(sxx,syy,sxx+h[0],syy+h[1],8,8,0),aw=mx(3,rd(4*bw)),sl=!bare,ac=sl?tc:SK,ad=sl?tcd:SKD,e=r[1];
  limb(x,[[sxx,syy],r[0]],aw+(bare?1:0),ac,ad);limb(x,[r[0],e],aw,P.gl==SK?SK:SK,SKD);
  const gs=P.gs||(P.gl==SK?5:7),gx=rd(e[0]),gy=rd(e[1]);R(x,gx-fl(gs/2)-1,gy-fl(gs/2)-1,gs+2,gs+2,OL);R(x,gx-fl(gs/2),gy-fl(gs/2),gs,gs,P.gl);R(x,gx-fl(gs/2),gy-fl(gs/2),gs,1,mixc(P.gl,'#fff',.4));R(x,gx-fl(gs/2),gy+fl(gs/2),gs,1,mixc(P.gl,'#000',.35));if(gs>5)R(x,gx-fl(gs/2),gy-fl(gs/2)+gs-2,gs,1,mixc(P.gl,'#fff',.7));
  return e};
 leg(o.fb,1);arm(o.hb,1);
 // torse
 const top=sy-1,bot=hy+3,tw=mx(10,rd(13*bw)),bwd=mx(8,rd(10*bw)),cxa=y=>rd(sx*(1-(y-top)/(bot-top))+1);
 for(let p=0;p<2;p++)for(let y=top;y<=bot;y++){const t=(y-top)/(bot-top),w=rd(tw+(bwd-tw)*t),cx=cxa(y);if(!p){R(x,cx-fl(w/2)-1,y,w+2,1,OL)}else{
  let col=SK;const yy=y-top,crop=ts=='crop'&&yy>9;
  if(y>=hy-1)col=P.bc;if(y>=hy-2&&y<=hy-1)col=P.belt;
  else if(!bare||ts=='tank'&&yy>2||ts=='crop'&&yy<=9)col=tc;
  R(x,cx-fl(w/2),y,w,1,col);
  if(col==tc&&y<hy-2){R(x,cx-fl(w/2),y,2,1,tcl);R(x,cx+fl(w/2)-2,y,2,1,tcd)}else if(col==SK){R(x,cx+fl(w/2)-2,y,2,1,SKD);R(x,cx-fl(w/2),y,1,1,mixc(SK,'#fff',.2))}}}
 const C=y=>cxa(y);
 if(ts=='bare'||ts=='vest'||ts=='strap'||ts=='tank'||ts=='crop'){const SD=SKD;R(x,C(sy+5)-5,sy+5,5,1,SD);R(x,C(sy+5)+1,sy+5,5,1,SD);R(x,C(sy+6),sy+6,1,hy-sy-9,SD);for(let i=0;i<3;i++){R(x,C(sy+8+i*3)-3,sy+8+i*3,3,1,SD);R(x,C(sy+8+i*3)+1,sy+8+i*3,3,1,SD)}R(x,C(sy+4)-5,sy+3,3,1,mixc(SK,'#fff',.25));R(x,C(sy+4)+1,sy+3,3,1,mixc(SK,'#fff',.25))}
 if(ts=='vest'){for(let y=sy;y<hy-2;y++){const w=rd(tw+(bwd-tw)*(y-top)/(bot-top)),cx=C(y);R(x,cx-fl(w/2),y,3,1,tc);R(x,cx+fl(w/2)-3,y,3,1,tc);R(x,cx-fl(w/2),y,1,1,tcl)}R(x,C(sy+3)-4,sy+3,1,1,'#ddd');R(x,C(sy+8)+3,sy+8,1,1,'#ddd')}
 if(ts=='strap'){for(let y=sy-1;y<hy-1;y++){R(x,C(y)-4,y,2,1,tc);R(x,C(y)+2,y,2,1,tc)}}
 if(ts=='jacket'){for(let y=sy;y<hy-2;y++)R(x,C(y)+1,y,1,1,tcl);R(x,C(sy)+1,sy,3,2,tcd);R(x,C(sy+4)-2,sy+4,2,2,'#fff')}
 if(ts=='crop'){R(x,C(sy+1)+1,sy+1,3,2,tcd)}
 if(ts=='suit'||ts=='coat'){for(let y=sy;y<hy-2;y++){R(x,C(y)-1,y,3,1,ts=='suit'?'#f2f2f2':tcd);if(ts=='suit'&&y>sy+1)R(x,C(y),y,1,1,'#c91f37')}if(ts=='coat')for(let i=0;i<3;i++)R(x,C(sy+3+i*3)+2,sy+3+i*3,2,2,'#ffd54f')}
 if(ts=='hoodie'){R(x,C(sy+8)-3,sy+8,7,3,tcd);R(x,C(sy)-2,sy,2,5,tcl)}
 R(x,C(hy-2)+2,hy-2,3,2,'#ffd54f');
 leg(o.fa,0);
 if(ts=='coat'||ts=='suit'&&0){for(let y=hy;y<hy+12;y++){const w=bwd+2+(y-hy)*.7|0;R(x,-fl(w/2)-1,y,w+2,1,OL);}for(let y=hy;y<hy+12;y++){const w=bwd+2+(y-hy)*.7|0;R(x,-fl(w/2),y,w,1,y>hy+9?tcd:tc);R(x,-fl(w/2),y,2,1,tcl)}}
 head(x,P,rd(sx+1+o.h[0]),rd(sy-5+o.h[1]),o);
 const e=arm(o.ha,0);
 if(wp)wep(x,e[0],e[1],wp,o.wg);
}
function wep(x,hx,hy,k,ang){const a=ang*PI/180,L={pipe:20,bat:22,knife:10,sabre:22}[k]||12,w={pipe:3,bat:4,knife:2,sabre:2}[k]||3,cl={pipe:['#aab4c0','#5a6672'],bat:['#c8964f','#6e4a1f'],knife:['#e8f0f8','#6a4a2a'],sabre:['#e8f0f8','#8a8a96']}[k];
 const bx=hx-cos(a)*3,by=hy-sin(a)*3,ex=hx+cos(a)*L,ey=hy+sin(a)*L;limb(x,[[bx,by],[ex,ey]],w,cl[0],cl[1]);
 if(k=='knife'){limb(x,[[bx,by],[hx+cos(a)*2,hy+sin(a)*2]],3,'#8a5a2a','#4a2a10')}if(k=='sabre')limb(x,[[hx-sin(a)*3,hy+cos(a)*3],[hx+sin(a)*3,hy-cos(a)*3]],2,'#ffd54f','#a07a20')}
const SC={};
function spr(P,pn,k,fp,fh,wp){const key=P.id+pn+k+(fh?1:0)+(wp||'');let s=SC[key];if(s)return s;
 const o=pose(pn,k);if(wp&&(pn=='idle'||pn=='walk')){o.wg=-70;o.ha=[o.ha[0]-1,o.ha[1]-5]}
 const [e,x]=cv(112,100);x.translate(56,80);if(o.dy)x.translate(0,o.dy);if(o.rot){x.translate(0,-21);x.rotate(o.rot*PI/180);x.translate(0,21)}
 fig(x,P,o,wp);if(fh){x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='#fff';x.fillRect(0,0,112,100)}
 return SC[key]=e}
const PORT={};function portrait(P){if(PORT[P.id])return PORT[P.id];const [e,x]=cv(24,24),g=x.createLinearGradient(0,0,0,24);g.addColorStop(0,'#3a4a8a');g.addColorStop(1,'#101830');x.fillStyle=g;x.fillRect(0,0,24,24);head(x,P,12,14,pose('idle',0));return PORT[P.id]=e}
/* ---------- objets ---------- */
const IT={};
function mkIt(n,w,h,f){const [e,x]=cv(w,h);f(x);IT[n]=e}
mkIt('barrel',18,22,x=>{R(x,1,2,16,19,OL);R(x,2,3,14,17,'#8a5a30');R(x,2,3,4,17,'#b07a42');R(x,12,3,4,17,'#5e3a1c');R(x,2,6,14,2,'#2c2c36');R(x,2,15,14,2,'#2c2c36');R(x,2,6,14,1,'#5a5a6a');R(x,2,15,14,1,'#5a5a6a');R(x,3,0,12,3,OL);R(x,4,1,10,2,'#c89658');R(x,4,1,10,1,'#e0b070')});
mkIt('bin',16,20,x=>{R(x,0,1,16,4,OL);R(x,1,2,14,2,'#b4c0ca');R(x,6,0,4,2,OL);R(x,1,4,14,16,OL);R(x,2,5,12,14,'#74828e');R(x,2,5,3,14,'#9aa8b4');R(x,11,5,3,14,'#55616c');for(let i=0;i<3;i++)R(x,5+i*3,6,1,12,'#4a5660');R(x,2,10,12,1,'#4a5660')});
mkIt('pipe',24,7,x=>{R(x,0,1,24,5,OL);R(x,1,2,22,3,'#9aa6b2');R(x,1,2,22,1,'#d4dce4');R(x,1,4,22,1,'#5a6672');R(x,0,2,3,3,'#7a8692')});
mkIt('bat',26,8,x=>{R(x,0,1,26,6,OL);R(x,1,2,24,4,'#c8964f');R(x,1,2,24,1,'#e8b870');R(x,1,5,24,1,'#7a5226');R(x,15,0,11,8,OL);R(x,16,1,9,6,'#c8964f');R(x,16,1,9,1,'#e8b870');R(x,16,6,9,1,'#7a5226');R(x,1,2,5,4,'#2a2a2a')});
mkIt('knife',14,7,x=>{R(x,0,1,14,5,OL);R(x,1,2,4,3,'#6a4a2a');R(x,5,2,8,3,'#e8f0f8');R(x,5,4,8,1,'#8a98a8');R(x,5,1,1,5,'#ffd54f')});
mkIt('apple',12,12,x=>{R(x,2,2,8,9,OL);R(x,1,4,10,5,OL);R(x,3,3,6,8,'#e53935');R(x,2,5,8,4,'#e53935');R(x,3,4,2,3,'#ff8a80');R(x,5,0,2,3,OL);R(x,6,1,3,2,'#43a047')});
mkIt('chicken',18,14,x=>{R(x,3,1,12,10,OL);R(x,1,3,10,9,OL);R(x,4,2,10,8,'#b8651e');R(x,2,4,8,7,'#b8651e');R(x,4,3,6,2,'#e0904a');R(x,2,5,3,2,'#e0904a');R(x,11,7,6,5,OL);R(x,12,8,4,3,'#f4efe0');R(x,15,6,2,2,'#f4efe0');R(x,15,10,2,2,'#f4efe0')});
mkIt('gem',12,12,x=>{R(x,3,0,6,12,OL);R(x,1,2,10,8,OL);R(x,2,3,8,6,'#ffd54f');R(x,3,2,6,8,'#ffd54f');R(x,3,3,3,3,'#fff6b0');R(x,7,6,2,3,'#c8960c')});
const STAR=[[0,1,0,1,0],[0,1,1,1,0],[1,1,1,1,1],[0,1,1,1,0],[1,1,0,1,1]];
const star=(x,X,Y,col)=>{for(let j=0;j<5;j++)for(let i=0;i<5;i++)if(STAR[j][i])R(x,X+i,Y+j,1,1,col)};
/* ---------- décors ---------- */
const ST=[{n:'LA RUE',sub:'NUIT SUR LA VILLE',LW:1700,L:[240,640,1040,1316]},{n:'LE PORT',sub:'COUCHER DE SOLEIL',LW:1700,L:[240,640,1040,1316]},{n:'LE TOIT',sub:'DERNIER ÉTAGE',LW:1500,L:[200,560,900,1116]}];
function sky(x,w,h,stops,bh){for(let y=0;y<h;y+=bh){const t=y/h;let i=0;while(i<stops.length-2&&t>stops[i+1][0])i++;const a=stops[i],b=stops[i+1];R(x,0,y,w,bh,mixc(a[1],b[1],mx(0,mn(1,(t-a[0])/(b[0]-a[0])))))}}
function towers(x,x0,x1,baseY,minH,maxH,minW,maxW,col,seed,lit){let px=x0,i=0;while(px<x1){const w=rd(minW+sr(seed+i*3)*(maxW-minW)),h=rd(minH+sr(seed+i*7+1)*(maxH-minH));R(x,px,baseY-h,w,h,col);R(x,px,baseY-h,w,1,mixc(col,'#fff',.14));R(x,px+w-2,baseY-h,2,h,mixc(col,'#000',.25));
 for(let wy=baseY-h+4;wy<baseY-3;wy+=5)for(let wx=px+2;wx<px+w-3;wx+=4){const v=sr(seed+wx*13+wy*7);if(v<lit)R(x,wx,wy,2,3,v<lit*.5?'#ffd97a':v<lit*.8?'#ffae4a':'#7ad8ff')}
 if(sr(seed+i*11)>.65){R(x,px+(w>>1),baseY-h-9,1,9,col);R(x,px+(w>>1)-1,baseY-h-10,3,2,'#ff3030')}else if(sr(seed+i*13)>.7){R(x,px+3,baseY-h-6,w-6,6,mixc(col,'#fff',.06));R(x,px+3,baseY-h-6,w-6,1,mixc(col,'#fff',.16))}
 px+=w+rd(sr(seed+i*5)*3);i++}}
function bricks(x,X,Y,w,h,base,seed){R(x,X,Y,w,h,mixc(base,'#000',.45));for(let r=0;r*4<h;r++){const off=(r&1)*5;for(let bx=-off;bx<w;bx+=10){const v=sr(seed+r*37+bx*3),x0=mx(0,bx),x1=mn(w,bx+9);if(x1>x0)R(x,X+x0,Y+r*4,x1-x0,mn(3,h-r*4),mixc(base,v>.5?'#fff':'#000',.02+v*.14))}}}
function glow(x,X,Y,r,col,a){x.save();for(let i=3;i>0;i--){x.globalAlpha=a*(4-i)/3;x.fillStyle=col;x.beginPath();x.arc(X,Y,r*i/3,0,PI*2);x.fill()}x.restore()}
function lamp(x,X,Y,hgt,col){R(x,X-1,Y-hgt,3,hgt,OL);R(x,X,Y-hgt,1,hgt,'#4a4a60');R(x,X-3,Y-4,7,4,OL);R(x,X-2,Y-3,5,2,'#33334a');R(x,X-1,Y-hgt-1,12,3,OL);R(x,X,Y-hgt,10,1,'#4a4a60');R(x,X+7,Y-hgt+2,7,3,OL);R(x,X+8,Y-hgt+2,5,2,col||'#fff3b0');glow(x,X+10,Y-hgt+5,34,col||'#ffe9a0',.16)}
function neon(x,X,Y,w,h,t,col,on,sz){R(x,X-1,Y-1,w+2,h+2,OL);R(x,X,Y,w,h,on?'#1a0c28':'#120a1c');const c2=on?col:mixc(col,'#000',.62);R(x,X+1,Y+1,w-2,1,c2);R(x,X+1,Y+h-2,w-2,1,c2);R(x,X+1,Y+1,1,h-2,c2);R(x,X+w-2,Y+1,1,h-2,c2);
 if(on){x.save();x.globalAlpha=.22;R(x,X-4,Y-4,w+8,h+8,col);x.globalAlpha=.12;R(x,X-8,Y-8,w+16,h+16,col);x.restore()}
 SP.text(x,t,X+w/2,Y+((h-(sz||6))>>1)+1,sz||6,on?mixc(col,'#fff',.55):c2,'center')}
function windw(x,X,Y,w,h,lit,seed){R(x,X-1,Y-1,w+2,h+3,OL);R(x,X,Y,w,h+1,'#a7a0b4');R(x,X+1,Y+1,w-2,h-2,lit?'#ffd070':'#1a2448');if(lit){R(x,X+1,Y+h-6,w-2,5,'#e8a040');if(sr(seed)>.5)R(x,X+2,Y+1,3,h-3,'#c0504a');R(x,X+w-5,Y+1,3,h-3,'#c0504a')}else{R(x,X+2,Y+2,3,h-5,'#34408a');R(x,X+2,Y+2,w-4,1,'#4a58a8')}R(x,X+(w>>1),Y+1,1,h-2,'#a7a0b4');R(x,X,Y+(h>>1),w,1,'#a7a0b4');R(x,X-1,Y+h+1,w+2,2,'#8a8498')}
function awning(x,X,Y,w,c1,c2){for(let i=0;i<w;i+=6){R(x,X+i,Y,6,8,(i/6&1)?c2:c1);R(x,X+i,Y+8,6,2,(i/6&1)?mixc(c2,'#000',.3):mixc(c1,'#000',.3))}R(x,X,Y-1,w,1,OL);R(x,X,Y+10,w,1,OL)}
const SHOPS=[['BAR','#ff3b7a','#2a1f40','#ffb070'],['PIZZA','#ffb020','#40201a','#ffd070'],['ARCADE','#35e0ff','#142040','#6ad0ff'],['HÔTEL','#8cff5a','#1c3028','#ffe090'],['KEBAB','#ff6a3a','#38201a','#ffb060'],['DISCO','#c05aff','#201040','#d080ff'],['TABAC','#ff4040','#2a1a1a','#ffa060'],['CAFÉ','#ffd24a','#30241a','#ffc880']];
function buildStage(si){const S=ST[si],LW=S.LW,B={LW:LW,signs:[],anim:null};
 const [sk,sx]=cv(W,H),[fa,fx]=cv(W+(LW-W)*.2|0,H),[mi,mx2]=cv(W+(LW-W)*.5|0,H),[ne,nx]=cv(LW,H);B.sky=sk;B.far=fa;B.mid=mi;B.near=ne;const rs=si*1000;
 if(si==0){
  sky(sx,W,H,[[0,'#070820'],[.3,'#1a1250'],[.55,'#4a2070'],[.7,'#b04080'],[1,'#e87a70']],4);
  for(let i=0;i<70;i++)R(sx,sr(i+rs)*W,sr(i+99)*90,1,1,sr(i)>.8?'#fff':'#8a90d0');
  glow(sx,300,38,40,'#ffe9b0',.14);R(sx,288,26,26,26,'#f8f0d0');for(let j=0;j<26;j++)for(let i=0;i<26;i++){const d=(i-12.5)*(i-12.5)+(j-12.5)*(j-12.5);if(d>169)R(sx,288+i,26+j,1,1,sr(i+j*9)>.5?'#7a4a8a':'#a05a9a');else if(d>150)R(sx,288+i,26+j,1,1,'#e0d4a8')}
  R(sx,295,34,4,3,'#d8cc9c');R(sx,303,42,5,4,'#d8cc9c');R(sx,296,45,3,3,'#e0d8b0');
  towers(fx,0,fa.width,138,34,92,14,30,'#1a1744',rs+5,.5);towers(mx2,0,mi.width,142,50,118,18,40,'#241c52',rs+9,.45);
  // immeubles premier plan
  let bx=0,i=0;const BC=['#8a3a3a','#7a4a3a','#5a4a7a','#8a5a3a','#6a3a5a','#4a5a7a'];
  while(bx<LW){const w=i%5==3?30:rd(104+sr(i+rs)*40),top=i%5==3?60:rd(10+sr(i*3+rs)*40),sh=SHOPS[i%SHOPS.length];
   if(i%5==3){nx.fillStyle='rgba(0,0,0,0)';R(nx,bx,138,w,4,'#15122e');R(nx,bx+4,128,4,10,'#34304e');R(nx,bx+w-10,120,3,18,'#34304e')}
   else{bricks(nx,bx,top,w,142-top,BC[i%6],rs+i*50);R(nx,bx,top,w,4,'#b0a8c0');R(nx,bx,top+4,w,2,'#5a5470');R(nx,bx,top,w,1,'#d8d0e0');R(nx,bx,142-52,w,2,'#5a5470');
    for(let fy=top+12;fy<80;fy+=30)for(let wx=bx+8;wx<bx+w-14;wx+=24)windw(nx,wx,fy,12,17,sr(wx*3+fy+rs)>.45,wx+fy+rs);
    R(nx,bx,142-44,w,44,'#1a1024');R(nx,bx+7,142-40,w-40,34,OL);const sw=w-42;R(nx,bx+8,142-39,sw,32,sh[3]);R(nx,bx+8,142-39,sw,12,mixc(sh[3],'#fff',.3));R(nx,bx+8,142-27,sw,2,sh[2]);for(let k=0;k<sw-6;k+=9){R(nx,bx+11+k,142-35+(k%2)*8,4,7,mixc(sh[1],'#fff',.2));R(nx,bx+11+k,142-33+(k%2)*8,4,2,sh[1])}R(nx,bx+8,142-39,sw,32,'rgba(20,10,40,.22)');R(nx,bx+8,142-39,2,32,'rgba(255,255,255,.18)');R(nx,bx+8+(sw>>1),142-39,1,32,OL);
    R(nx,bx+w-30,142-42,22,42,OL);R(nx,bx+w-28,142-40,18,40,sh[2]);R(nx,bx+w-26,142-38,14,22,'#ffcf80');R(nx,bx+w-26,142-38,14,3,'#ffe8b0');R(nx,bx+w-13,142-20,2,2,'#ffd54f');
    awning(nx,bx+4,142-56,w-8,sh[1],mixc(sh[1],'#fff',.75));
    const sg2={x:bx+(w>>1)-22,y:142-76,w:44,h:12};neon(nx,sg2.x,sg2.y,sg2.w,sg2.h,sh[0],sh[1],0);const [oc,ox]=cv(sg2.w+20,sg2.h+20);neon(ox,10,10,sg2.w,sg2.h,sh[0],sh[1],1);B.signs.push({c:oc,x:sg2.x-10,y:sg2.y-10,ph:i*7+si})}
   if(i%3==1){R(nx,bx+6,top+16,26,18,'#d8d0c0');R(nx,bx+7,top+17,24,16,'#c04a70');SP.text(nx,'REBELLE',bx+19,top+22,6,'#fff','center')}
   bx+=w+(i%5==2?0:2);i++}
  // trottoir, route
  R(nx,0,138,LW,18,'#6e6880');R(nx,0,138,LW,4,'#4a4560');for(let y=143;y<156;y+=7)R(nx,0,y,LW,1,'#5a5570');for(let X=0;X<LW;X+=18){R(nx,X,143,1,13,'#5a5570');R(nx,X+9,150,1,6,'#5a5570')}
  R(nx,0,156,LW,4,'#aaa4bc');R(nx,0,156,LW,1,'#d8d2e6');R(nx,0,159,LW,1,'#5a5470');
  const [ro,rx]=cv(LW,56);for(let y=0;y<56;y++)R(rx,0,y,LW,1,mixc('#34303f','#15131c',y/56));for(let k=0;k<LW*2;k++)R(rx,sr(k+rs)*LW,sr(k*3+1)*56,1,1,sr(k)>.5?'#47424f':'#252230');
  for(let X=10;X<LW;X+=46)R(rx,X,26,24,2,'#e8e0b0');R(rx,0,50,LW,1,'#8a8470');
  for(let X=880;X<952;X+=10)R(rx,X,0,6,56,'#d8d4e0');
  [[320,14],[760,30],[1180,18],[1500,36]].forEach(m=>{R(rx,m[0],m[1],16,5,'#0a0910');R(rx,m[0]+1,m[1],14,4,'#26222e');R(rx,m[0]+3,m[1]+1,10,1,'#4a4658')});
  for(let k=0;k<12;k++){const X=sr(k+7)*LW,Y=8+sr(k+3)*40,w=18+sr(k)*26;rx.save();rx.globalAlpha=.55;R(rx,X,Y,w,5,'#4a5a8a');R(rx,X+3,Y+1,w-6,1,'#9ab0e0');R(rx,X+2,Y+4,w-4,1,'#2a3260');rx.restore()}
  for(let k=0;k<20;k++){const X=sr(k+31)*LW,Y=sr(k+5)*56;R(rx,X,Y,12+sr(k)*20|0,1,'#12101a')}
  nx.drawImage(ro,0,160);
  for(let X=140;X<LW;X+=330)lamp(nx,X,150,70,'#fff3b0');
  [[420,'hydrant'],[1010,'hydrant']].forEach(h=>{R(nx,h[0]-4,142,9,12,OL);R(nx,h[0]-3,143,7,10,'#d03a3a');R(nx,h[0]-5,146,11,3,'#d03a3a');R(nx,h[0]-3,143,2,10,'#f08080')});
  glow(nx,200,152,48,'#ffe9a0',.1)
 }
 else if(si==1){
  sky(sx,W,H,[[0,'#1a1260'],[.25,'#6a2a8a'],[.42,'#e0525c'],[.52,'#ff9a4d'],[.56,'#ffd27a'],[.57,'#7a3a8a'],[1,'#2a1a5a']],4);
  for(let i=0;i<30;i++)R(sx,sr(i+rs)*W,sr(i+99)*50,1,1,'#ffe0f0');
  glow(sx,250,120,70,'#ffd890',.2);for(let j=-24;j<=0;j++){const w=M.sqrt(24*24-j*j)|0;R(sx,250-w,120+j,w*2,1,mixc('#fff0a0','#ff7a40',(j+24)/24))}
  for(let y=122;y<150;y+=2){const u=(y-122)/28;R(sx,0,y,W,2,mixc('#8a3a8a','#2a1a5a',u))}
  for(let y=122;y<150;y+=2)R(sx,250-18+((y-122)>>1)%5,y,36-((y-122)>>2),1,mixc('#ffd890','#ff7a40',(y-122)/28));
  towers(fx,0,fa.width,124,6,14,20,60,'#5a2a6a',rs+3,0);
  for(let X=30;X<fa.width;X+=170){R(fx,X,56,3,70,'#3a1a50');R(fx,X-14,56,60,3,'#3a1a50');R(fx,X+30,56,2,26,'#3a1a50');R(fx,X-12,59,2,18,'#3a1a50');for(let k=0;k<9;k++)R(fx,X-8+k*5,70+(k%2)*6,1,56,'#3a1a50')}
  R(fx,400,112,140,12,'#2a1440');R(fx,420,100,60,12,'#2a1440');R(fx,436,92,10,8,'#3a1a50');for(let k=0;k<12;k++)R(fx,404+k*11,116,3,2,'#ffb050');
  const CC=['#c0392b','#2471a3','#d68910','#1e8449','#7d3c98','#cb4335'];
  for(let X=0;X<mi.width;X+=62){const n=1+(sr(X+rs)*3|0);for(let j=0;j<n;j++){const col=CC[(X/62+j*3)%6|0];R(mx2,X,136-j*14-14,56,14,OL);R(mx2,X+1,136-j*14-13,54,12,mixc(col,'#000',.35));for(let k=0;k<54;k+=4)R(mx2,X+1+k,136-j*14-13,2,12,mixc(col,'#000',.5));R(mx2,X+1,136-j*14-13,54,2,mixc(col,'#fff',.25))}}
  R(mx2,0,136,mi.width,12,'#2a1a40');
  // jetée
  const [pl,px2]=cv(LW,70);for(let y=0;y<70;y+=9){for(let X=0;X<LW;X+=1){}R(px2,0,y,LW,9,mixc('#8a6038','#4a2c18',y/70));R(px2,0,y,LW,1,'#c89058');R(px2,0,y+8,LW,1,'#2a180c');for(let X=(y/9&1)*30;X<LW;X+=60)R(px2,X,y,1,9,'#2a180c')}
  for(let k=0;k<LW/3;k++){const X=sr(k+rs)*LW,Y=sr(k*3)*70;R(px2,X,Y,10+sr(k)*18|0,1,sr(k)>.5?'#6a4424':'#a87040')}
  for(let X=14;X<LW;X+=58){R(px2,X,2,2,2,'#2a180c');R(px2,X,66,2,2,'#2a180c')}
  nx.drawImage(pl,0,146);R(nx,0,142,LW,5,'#3a2418');R(nx,0,142,LW,1,'#8a5a38');R(nx,0,146,LW,1,OL);
  for(let X=60;X<LW;X+=150){R(nx,X,134,8,10,OL);R(nx,X+1,135,6,9,'#c8a060');R(nx,X-1,132,10,3,OL);R(nx,X,133,8,2,'#ddb870')}
  for(let X=90,i=0;X<LW;X+=190+((i++)%3)*60){const n=1+(sr(X)*3|0);for(let j=0;j<n;j++){const col=CC[(X/10+j*2)%6|0],cw=50,ch=26;const Y=144-j*ch-ch;R(nx,X,Y,cw,ch,OL);R(nx,X+1,Y+1,cw-2,ch-2,col);for(let k=3;k<cw-3;k+=4){R(nx,X+k,Y+2,2,ch-4,mixc(col,'#000',.28))}R(nx,X+1,Y+1,cw-2,2,mixc(col,'#fff',.35));R(nx,X+1,Y+ch-3,cw-2,2,mixc(col,'#000',.4));R(nx,X+cw-14,Y+(ch>>1)-2,10,6,mixc(col,'#fff',.55));R(nx,X+4,Y+4,3,3,'#fff')}}
  [330,990,1480].forEach((X,i)=>{for(let y=0;y<142;y+=5){R(nx,X+8+((y/5&1)?12:0),y,2,5,'#e0a020');}R(nx,X,0,6,142,'#e0a020');R(nx,X+24,0,6,142,'#e0a020');R(nx,X,0,6,142,'#e0a020');for(let y=8;y<142;y+=14){R(nx,X,y,30,2,'#c07a10');R(nx,X+(y/14&1?0:24),y,6,2,'#fff2a0')}R(nx,X,134,30,8,'#7a4a10')});
  for(let X=200;X<LW;X+=300)lamp(nx,X,148,66,'#ffd890');
 }
 else{
  sky(sx,W,H,[[0,'#04041a'],[.35,'#14143e'],[.6,'#3a2866'],[.62,'#18123a'],[1,'#0a0820']],4);
  for(let i=0;i<110;i++)R(sx,sr(i+rs)*W,sr(i+99)*100,1,1,sr(i)>.85?'#fff':'#6a70c0');
  glow(sx,90,40,50,'#c8d8ff',.12);R(sx,70,20,40,40,'#eef2ff');for(let j=0;j<40;j++)for(let i=0;i<40;i++){const d=(i-19.5)*(i-19.5)+(j-19.5)*(j-19.5);if(d>380)R(sx,70+i,20+j,1,1,sr(i*3+j)>.5?'#18123a':'#14143e');else if(d>340)R(sx,70+i,20+j,1,1,'#b8c4ea')}
  R(sx,82,32,6,5,'#cfd8f4');R(sx,96,44,7,6,'#cfd8f4');R(sx,84,48,4,4,'#d8e0f8');
  towers(fx,0,fa.width,138,28,90,12,26,'#171538',rs+2,.35);
  for(let X=0;X<mi.width;X+=2)if(sr(X+rs)>.3)R(mx2,X,112+sr(X*3)*34,1,1,sr(X)>.6?'#ffd97a':sr(X)>.3?'#ff7a7a':'#7ad8ff');
  towers(mx2,0,mi.width,148,40,120,22,50,'#201a4a',rs+11,.45);R(mx2,0,134,mi.width,14,'#0a0820');
  for(let X=0;X<mi.width;X+=3)if(sr(X*5+rs)>.4)R(mx2,X,136+sr(X*7)*10,1,1,sr(X)>.6?'#ffd97a':'#7ad8ff');
  // garde-corps / grillage / toit
  R(nx,0,120,LW,26,'#16143a');R(nx,0,120,LW,2,'#4a4a70');R(nx,0,145,LW,2,OL);
  for(let X=0;X<LW;X+=60)for(let y=0;y<62;y++){}
  nx.save();nx.globalAlpha=.55;for(let X=-60;X<LW;X+=5){R(nx,X,60,1,1,'#7a8ab0');for(let y=60;y<124;y+=1){const u=(X+y)%10==0||(X-y+2000)%10==0;if(u)R(nx,X,y,1,1,'#8a98c0')}}nx.restore();
  for(let X=0;X<LW;X+=140){R(nx,X,56,3,90,'#2a2a4a');R(nx,X,56,1,90,'#5a5a80')}R(nx,0,56,LW,3,'#3a3a5c');R(nx,0,56,LW,1,'#7a7aa0');
  R(nx,0,120,LW,25,'#2a2850');R(nx,0,120,LW,3,'#4a4a78');for(let X=0;X<LW;X+=40)R(nx,X,123,1,22,'#1c1a3a');
  const WT=[260,780,1240];WT.forEach(X=>{for(const lx of[4,40])R(nx,X+lx,70,3,76,'#3a3a54');R(nx,X+4,92,39,2,'#3a3a54');R(nx,X,34,48,40,OL);R(nx,X+1,35,46,38,'#6a4a30');for(let k=4;k<46;k+=6){R(nx,X+k,35,1,38,'#4a3020');R(nx,X+k-2,35,1,38,'#8a6040')}R(nx,X,44,48,3,'#2a2a3a');R(nx,X,62,48,3,'#2a2a3a');R(nx,X-2,30,52,6,OL);R(nx,X-1,31,50,4,'#4a3a2a');R(nx,X+22,18,3,14,'#2a2a3a')});
  [120,520,960,1380].forEach((X,i)=>{R(nx,X,30,3,92,'#4a4a68');R(nx,X-10,52,23,2,'#4a4a68');R(nx,X-6,70,15,2,'#4a4a68');R(nx,X-14,88,31,2,'#4a4a68');B.signs.push({c:(()=>{const [e,o]=cv(10,10);o.fillStyle='rgba(255,40,40,.35)';o.fillRect(0,0,10,10);R(o,3,3,4,4,'#ff3030');return e})(),x:X-3,y:27,ph:i*11+4,blink:1})});
  for(let X=40;X<LW;X+=170)if(!WT.some(w=>ab(w-X)<90)){R(nx,X,98,36,24,OL);R(nx,X+1,99,34,22,'#7a8494');R(nx,X+1,99,34,2,'#a8b2c0');for(let k=4;k<32;k+=4)R(nx,X+k,103,2,16,'#4a5464');R(nx,X+36,106,4,12,'#5a6474')}
  // panneau néon
  const PX=500,PY=44;R(nx,PX+6,PY+30,4,96,'#34345a');R(nx,PX+84,PY+30,4,96,'#34345a');R(nx,PX-2,PY-2,100,38,OL);R(nx,PX,PY,96,34,'#1a1034');neon(nx,PX+4,PY+4,88,26,'SALONPAD','#ff3b9a',0,10);const [oc,ox]=cv(120,56);neon(ox,12,12,88,26,'SALONPAD','#ff3b9a',1,10);B.signs.push({c:oc,x:PX+4-12,y:PY+4-12,ph:5,logo:1});
  // sol béton
  R(nx,0,146,LW,70,'#3a3858');for(let y=146;y<216;y+=1)R(nx,0,y,LW,1,mixc('#403e62','#1e1c34',(y-146)/70));for(let X=0;X<LW;X+=64)R(nx,X,146,1,70,'#1c1a30');for(let y=162;y<216;y+=26)R(nx,0,y,LW,1,'#1c1a30');
  for(let k=0;k<LW;k++){const X=sr(k+rs)*LW,Y=147+sr(k*3+1)*69;R(nx,X,Y,1,1,sr(k)>.5?'#4e4c72':'#26243c')}
  for(let X=0;X<LW;X+=16){R(nx,X,147,8,3,'#e0b020');R(nx,X+8,147,8,3,'#1a1a1a')}
  for(let k=0;k<7;k++){const X=sr(k+9)*LW,Y=170+sr(k+2)*34,w=22+sr(k)*26;nx.save();nx.globalAlpha=.5;R(nx,X,Y,w,5,'#5a6aa0');R(nx,X+3,Y+1,w-6,1,'#c8d4ff');R(nx,X+2,Y+4,w-4,1,'#2a3060');nx.restore()}
 }
 return B}
/* ---------- état du jeu ---------- */
const GR=560,YMIN=152,YMAX=208;
const K={},pick={},okk={};PL.forEach((p,i)=>{K[p.id]={};pick[p.id]=i%4});
let G=0,mode='sel',PS={},ALL=[],EN=[],ITM=[],PRP=[],PRJ=[],FX=[],SPK=[],MSG=[],B=null,stg=0,cam=0,wi=0,wq=[],wst=0,go=0,shake=0,frz=0,clock=0,lastE=null,lastT=0,contN=2,mt=0,EID=0,spawnT=0,spN=0,bonus=null,bossE=null,contT=0,bossBar=0;
const WV=[[['punk','punk','punk','knife'],['punk','knife','jump','punk','punk'],['boxer','punk','knife','jump','punk','brute'],['b1','punk','punk']],
 [['jump','knife','punk','punk','boxer'],['brute','knife','jump','jump','punk'],['boxer','boxer','brute','knife','jump','knife'],['b2','knife','jump']],
 [['boxer','jump','knife','punk','jump'],['brute','boxer','knife','jump','knife','punk'],['brute','brute','boxer','jump','knife','boxer','jump'],['b3']]];
const MV=[{p:'p1',t:.26,h:.07,r:21,d:7,adv:34,typ:'p'},{p:'p2',t:.26,h:.07,r:21,d:7,adv:34,typ:'p'},{p:'p3',t:.3,h:.09,r:22,d:9,adv:46,typ:'p'}];
const FIN={c0:{p:'fk',t:.5,h:.14,r:27,d:14,adv:80,hop:110,kd:1,typ:'k',fin:1},c1:{p:'fl',t:.5,h:.12,r:32,d:12,adv:30,kd:1,typ:'k',fin:1,spin:1},c2:{p:'fb',t:.52,h:.16,r:26,d:17,adv:75,kd:1,typ:'p',fin:1},c3:{p:'fz',t:.56,h:.16,r:26,d:13,adv:40,hop:140,kd:1,typ:'k',fin:1}};
const WS={pipe:{d:13,r:30,t:.34,h:.12,dur:9},bat:{d:16,r:34,t:.38,h:.14,dur:7,kd:1},knife:{d:9,r:22,t:.22,h:.07,dur:12}};
CH[1].as=.82;CH[2].as=1.15;CH[3].as=.95;
const dfm=[0,.8,1,1.3][D],dmgm=[0,.7,1,1.3][D],grdm=[0,.55,1,1.45][D],cdm=[0,1.5,1,.7][D];
function msg(t,col,sz,dur,y){MSG.push({t:t,col:col||'#ffd166',sz:sz||10,d:dur||2,tt:0,y:y==null?84:y})}
function addFx(x,y,s,col){FX.push({x:x,y:y,t:.17,t0:.17,s:s,col:col||'#fff'})}
function sparks(x,y,col,n,sp){for(let i=0;i<n;i++)SPK.push({x:x,y:y,vx:rr(-1,1)*(sp||90),vy:rr(-1.2,.2)*(sp||90),t:rr(.25,.55),col:col,sz:rn()<.4?2:1,g:320})}
function puff(x,y,n){for(let i=0;i<(n||5);i++)SPK.push({x:x+rr(-7,7),y:y-1,vx:rr(-34,34),vy:rr(-24,-6),t:rr(.3,.55),col:'#b8b0c4',sz:2+(rn()<.4?1:0),g:-12})}
const inBox=(q,e,dir,r)=>{const dx=(e.x-q.x)*dir;return dx>-5&&dx<r+e.d.sc*5&&ab(e.y-q.y)<12&&ab(e.z-q.z)<28};
const living=()=>ALL.filter(q=>!q.out&&q.st!='dead');
/* ---------- joueurs ---------- */
function newP(p,f,i){return{p:p,f:f,id:p.id,x:36+i*9,y:168+(i%4)*11,z:0,vz:0,vx:0,face:1,st:'free',t:0,hp:f.hp,max:f.hp,lives:3,spec:40,inv:2,flash:0,step:0,ct:0,wp:null,pushT:0,tt:0,buf:0,out:0,anim:0,hd:0,gt:null,hits:0,hitT:0,hl:{},kt:0,knees:0,moving:0,mv:null,jk:0,kills:0}}
function onA(q){if(q.out||q.st=='dead')return;const Kq=K[q.id];
 switch(q.st){
 case'free':{if(!q.wp){const it=ITM.find(i=>i.w&&ab(i.x-q.x)<20&&ab(i.y-q.y)<12);if(it){ITM.splice(ITM.indexOf(it),1);q.wp={k:it.k,dur:it.dur};q.st='pick';q.t=.25;snd('pick');return}}
  const dx=(Kq.R?1:0)-(Kq.L?1:0);if(dx&&dx!=q.face)startMove(q,'back');else startMove(q,q.ct>0&&q.step<(q.wp?2:3)?q.step+1:0);return}
 case'atk':q.buf=1;return;
 case'air':if(!q.jk){if(Kq.D){q.jk=2;q.vz=-250;q.vx=q.face*120}else q.jk=1;q.hl={};snd('whoosh')}return;
 case'grab':grabA(q)}}
function onB(q){if(q.out||q.st!='free'&&q.st!='guard')return;const Kq=K[q.id];q.st='air';q.vz=178;q.vx=((Kq.R?1:0)-(Kq.L?1:0))*q.f.sp*1.05;q.jk=0;q.hl={};snd('jump')}
function onC(q){if(q.out||q.st!='free'&&q.st!='guard')return;
 if(q.spec>=34)q.spec-=34;else if(q.hp>13){q.hp-=12;q.flash=.2;snd('bad')}else{snd('bad');return}
 q.st='spc';q.t=0;q.hl={};q.inv=1.5;q.hd=0;q.spT=0;q.qk=0;q.lh=-1;q.fxT=0;snd('spc');snd('kiai')}
function mvFor(q,step){const f=q.f,as=f.as||1;let m;
 if(step=='back')m={p:'back',t:.38,h:.1,r:25,d:9,kd:1,behind:1,adv:0,typ:'k'};
 else if(q.wp){const w=WS[q.wp.k];m={p:'wep',t:w.t,h:w.h,r:w.r,d:w.d,kd:step==2||w.kd,adv:26,typ:'w',w:1}}
 else if(step==3)m=Object.assign({},FIN[f.id]);else m=Object.assign({},MV[step]);
 m.t*=as;m.h*=as;m.d*=f.pw;m.step=step;return m}
function startMove(q,step){const m=mvFor(q,step);q.mv=m;q.st='atk';q.t=0;q.hd=0;q.buf=0;q.step=step=='back'?0:step;q.back=step=='back';if(m.hop)q.vz=m.hop;snd(m.fin?'kiai':'whoosh',40)}
function doStrike(q,m){const dir=m.behind?-q.face:q.face;let n=0;
 EN.forEach(e=>{if(canHit(e)&&inBox(q,e,dir,m.r)&&hitE(q,e,{d:m.d,kd:m.kd,fin:m.fin,typ:m.typ,dir:dir}))n++});
 PRP.forEach(r=>{if(r.hp>0&&ab(r.x-q.x-dir*m.r*.6)<m.r*.7+6&&ab(r.y-q.y)<12)breakProp(r)});
 if(n&&q.wp&&m.w){q.wp.dur--;if(q.wp.dur<=0){puff(q.x+q.face*14,q.y-20,6);sparks(q.x+q.face*14,q.y-20,'#ddd',8);q.wp=null;snd('brk')}}}
const canHit=e=>!e.dying&&e.st!='down'&&e.st!='thrown'&&e.st!='getup'&&e.inv<=0;
function breakProp(r){r.hp=0;snd('brk');sparks(r.x,r.y-10,r.k=='barrel'?'#8a5a30':'#8a98a4',12,110);puff(r.x,r.y,5);shake=mx(shake,.1);
 const v=rn(),it={x:r.x,y:r.y,z:0};if(v<.34){const k=['pipe','bat','knife'][rn()*3|0];it.k=k;it.w=1;it.dur=WS[k].dur}else if(v<.8){it.k=rn()<.55?'apple':'chicken';it.heal=it.k=='apple'?.22:.55}else{it.k='gem';it.pts=500}ITM.push(it)}
function grabA(q){const e=q.gt;if(!e||q.kt>0)return;const Kq=K[q.id],back=q.face==1?Kq.L:Kq.R;
 if(back)return throwE(q,-q.face);if(q.knees>=3)return throwE(q,q.face);
 q.knees++;q.kt=.28;e.hp-=5*q.f.pw;e.flash=.12;q.spec=mn(100,q.spec+4);SP.score(q.p,8);addFx(e.x,e.y-24,10);snd('kick');frz=.04;lastE=e;lastT=3;if(q.knees>=3)q.auto=.5;if(e.hp<=0)killE(e,q,q.face)}
function throwE(q,dir){const e=q.gt;q.gt=null;q.auto=0;if(!e)return;e.st='thrown';e.vx=dir*240;e.vz=130;e.z=2;e.thr=q;e.hit={};e.t=0;q.st='throw';q.t=.4;snd('whoosh');snd('kiai')}
function relE(q){const e=q.gt;q.gt=null;if(e&&e.st=='held'){e.st='walk';e.cd=1;e.x+=q.face*10}q.st='free'}
function hitE(q,e,o){const dir=o.dir||q.face,tw=e.d.sc;
 if(!o.unb&&!o.fin&&!o.spc&&(e.st=='walk'||e.st=='guard'||e.st=='atk'&&e.ph==0&&!e.d.boss&&false)){
  if(e.st=='guard'||rn()<e.d.gd*grdm){e.st='guard';e.t=.5;e.face=e.x>q.x?-1:1;e.x+=dir*2;addFx(e.x-e.face*-4,e.y-26,8,'#7fd0ff');sparks(e.x,e.y-26,'#7fd0ff',6,80);snd('clink');frz=.03;
   if(rn()<(e.d.counter||.4)*(.5+D*.3))e.cntr=1;return 1}
  if(e.d.dg&&rn()<e.d.dg*dfm){e.st='dodge';e.t=.3;e.inv=.3;e.vx=dir*190;return 0}}
 let d=o.d;if(e.st=='held')d*=1;e.hp-=d;e.flash=.12;e.lastQ=q;lastE=e;lastT=3.5;e.acc=(e.acc||0)+d;
 q.spec=mn(100,q.spec+d*.8);SP.score(q.p,rd(d));q.hits++;q.hitT=1.5;
 const big=o.fin||o.spc||o.kd;addFx(e.x-dir*-2,e.y-26*tw-e.z,big?16:11);sparks(e.x,e.y-24-e.z,big?'#ffd54f':'#fff',big?10:5,100);
 snd(o.typ=='w'?'wep':o.fin||o.spc?'heavy':o.typ=='k'?'kick':'punch');frz=mx(frz,big?.07:.035);shake=mx(shake,big?.14:.05);
 if(e.st=='held'){return 1}
 const cl=e.st=='atk'&&e.d.boss;
 if(e.hp<=0){killE(e,q,dir);return 1}
 const kdOK=o.kd&&(!e.d.boss&&!e.d.arm||o.fin||o.spc)&&(!e.d.boss||o.spc||e.acc>e.max*.2);
 if(kdOK||o.spc&&!e.d.boss){knockE(e,dir,o.spc?170:130,o.spc?150:120);e.acc=0}
 else if(e.d.boss||e.d.arm){if(o.fin||o.kd){e.st='hurt';e.t=.3;e.vx=dir*30}else if(!cl&&e.st!='atk'){e.st='hurt';e.t=.16}}
 else{if(e.st=='atk'&&e.sq&&e.sq[e.si].big){}else{e.st='hurt';e.t=.34;e.vx=dir*50;e.face=-dir;e.sq=null;e.ph=0}}
 if(e.st=='hurt'||e.st=='down'){if(e.wp&&e.d.id!='b2'){ITM.push({k:e.wp,w:1,dur:WS[e.wp].dur,x:e.x,y:e.y});e.wp=null}}
 return 1}
function knockE(e,dir,vx,vz){e.st='down';e.t=1;e.vx=dir*vx;e.vz=vz;e.z=mx(e.z,1);e.face=-dir;e.sq=null;if(e.wp&&e.d.id!='b2'){ITM.push({k:e.wp,w:1,dur:WS[e.wp].dur,x:e.x,y:e.y});e.wp=null}}
function killE(e,q,dir){e.hp=0;e.dying=1;e.st='down';e.t=.9;e.vx=dir*(e.d.boss?50:160);e.vz=e.d.boss?90:160;e.z=mx(e.z,1);e.sq=null;if(q){SP.score(q.p,e.d.pts);q.kills++}
 if(e.wp&&e.d.id!='b2'){ITM.push({k:e.wp,w:1,dur:WS[e.wp].dur,x:e.x,y:e.y});e.wp=null}
 if(e.d.boss){snd('explode');shake=.7;frz=.2;for(let i=0;i<5;i++)setTimeout(()=>SP.alive&&G&&sparks(e.x+rr(-20,20),e.y-rr(10,50),'#ffd54f',14,160),i*140)}
 else if(rn()<.1){const k=['pipe','bat'][rn()*2|0];ITM.push({k:k,w:1,dur:WS[k].dur,x:e.x+dir*20,y:e.y})}else if(rn()<.09)ITM.push({k:'apple',heal:.22,x:e.x+dir*20,y:e.y})}
function hurtP(q,dmg,e,o){o=o||{};if(q.inv>0||q.out||q.st=='down'||q.st=='getup'||q.st=='dead'||q.st=='spc'||q.st=='held'||q.st=='thrown')return 0;
 const dir=e.x>q.x?-1:1;
 if(q.st=='guard'&&!o.unb&&(e.x-q.x)*q.face>-6){q.hp-=dmg*.08;q.vx=dir*70;q.inv=.12;addFx(q.x+q.face*10,q.y-28,10,'#7fd0ff');sparks(q.x+q.face*10,q.y-28,'#7fd0ff',8,100);snd('clink');frz=.03;shake=mx(shake,.03);if(q.hp<1)q.hp=1;if(o.kd&&e.d.boss)e.t=mx(e.t,.1);return 2}
 dmg*=dmgm;q.hp-=dmg;q.flash=.14;q.hits=0;q.vx=dir*(o.kd?130:60);if(q.wp){sparks(q.x,q.y-24,'#ddd',8);q.wp=null;snd('brk')}
 if(q.gt)relE(q);addFx(q.x,q.y-28-q.z,o.kd?16:11);sparks(q.x,q.y-26-q.z,'#ff6a4a',6,90);snd(o.kd?'heavy':'punch');frz=mx(frz,o.kd?.07:.04);shake=mx(shake,o.kd?.16:.07);
 if(q.hp<=0){q.hp=0;q.st='down';q.t=1.1;q.vz=130;q.vx=dir*100;q.dieT=1;SP.sfx('lose')}
 else if(o.kd||q.z>0){q.st='down';q.t=.9;q.vz=mx(q.vz,120);q.vx=dir*110;q.jk=0}
 else{q.st='hurt';q.t=.3;q.inv=.55}
 return 1}
/* ---------- mise à jour des joueurs ---------- */
function landP(q){q.z=0;q.vz=0;puff(q.x,q.y,4);snd('land',80)}
function upP(q,dt){q.anim+=dt;q.flash-=dt;q.inv-=dt;q.ct-=dt;q.hitT-=dt;if(q.hitT<=0)q.hits=0;
 const Kq=K[q.id],dx=(Kq.R?1:0)-(Kq.L?1:0),dy=(Kq.D?1:0)-(Kq.U?1:0),f=q.f;
 if(q.z>0||q.vz>0){q.z+=q.vz*dt;q.vz-=GR*dt;if(q.z<=0&&q.st!='spc'){const wasAir=q.st=='air'||q.st=='atk'&&q.mv&&q.mv.hop;landP(q);if(q.st=='air'){if(q.jk==2){q.st='land';q.t=.28;shake=mx(shake,.08)}else{q.st='land';q.t=.1}q.jk=0}else if(q.st=='down')q.vx*=.4}}
 switch(q.st){
 case'free':case'guard':{
  if(Kq.E){if(q.st!='guard'){q.st='guard';snd('select')}}else if(q.st=='guard')q.st='free';
  if(q.st=='guard'){q.pushT=0;if(dx)q.face=dx;if(q.ct<0)q.ct=0;break}
  q.moving=dx||dy;const sp=f.sp*(q.wp?.95:1)*(dx&&dy?.85:1);q.x+=dx*sp*dt;q.y+=dy*sp*.62*dt;
  if(dx&&dx!=q.face){q.tt+=dt;if(q.tt>.09){q.face=dx;q.tt=0}}else q.tt=0;
  if(dx&&dx==q.face){const e=EN.find(e=>!e.d.boss&&!e.dying&&(e.st=='walk'||e.st=='guard'||e.st=='hurt')&&e.z<4&&(e.x-q.x)*q.face>0&&(e.x-q.x)*q.face<17&&ab(e.y-q.y)<8);
   if(e){q.pushT+=dt;if(q.pushT>.2&&q.z==0){q.pushT=0;q.st='grab';q.gt=e;q.knees=0;q.kt=0;q.auto=0;q.gtm=3;e.st='held';e.hold=q;e.sq=null;snd('select')}}else q.pushT=0}else q.pushT=0;
  break}
 case'atk':{const m=q.mv;q.t+=dt;if(q.t<m.t*.65)q.x+=(m.behind?0:q.face)*m.adv*dt*(m.fin?1:1-q.t/m.t);
  if(!q.hd&&q.t>=m.h){q.hd=1;doStrike(q,m)}
  if(q.t>=m.t*.78&&q.buf&&q.step<(q.wp?2:3)&&!q.back){startMove(q,q.step+1)}
  else if(q.t>=m.t){q.st='free';q.ct=(m.fin||q.back)?0:.3;if(q.z>0)q.st='air'}
  break}
 case'air':{q.x+=q.vx*dt;if(q.jk!=2)q.vx+=(dx*f.sp*1.05-q.vx)*mn(1,dt*4);
  if(q.jk){EN.forEach(e=>{if(canHit(e)&&!q.hl[e.id]&&inBox(q,e,q.face,q.jk==2?15:23)){q.hl[e.id]=1;hitE(q,e,{d:(q.jk==2?12:9)*f.pw,kd:q.jk==2,typ:'k',dir:q.face})}})}
  break}
 case'land':q.t-=dt;if(q.t<=0)q.st='free';break;
 case'pick':q.t-=dt;if(q.t<=0)q.st='free';break;
 case'hurt':q.t-=dt;q.x+=q.vx*dt;q.vx*=.9;if(q.t<=0)q.st='free';break;
 case'down':q.x+=q.vx*dt;if(q.z<=0){q.vx*=.86;q.t-=dt;if(q.t<=0){if(q.hp<=0)q.st='dead',q.rev=1.6;else{q.st='getup';q.t=.3;q.inv=1.4}}}break;
 case'dead':q.rev-=dt;if(q.rev<=0){q.lives--;if(q.lives<=0){q.out=1;q.st='out'}else{q.hp=q.max;q.spec=mx(q.spec,25);q.st='air';q.x=cam+30;q.y=170+rn()*30;q.z=70;q.vz=0;q.inv=3;q.vx=0;q.wp=null;q.jk=0;snd('coin')}}break;
 case'getup':q.t-=dt;if(q.t<=0)q.st='free';break;
 case'grab':{const e=q.gt;if(!e||e.dying||e.st!='held'){q.gt=null;q.st='free';break}q.gtm-=dt;e.x=q.x+q.face*16;e.y=q.y;e.face=-q.face;e.z=0;if(q.kt>0)q.kt-=dt;
  if(q.auto>0){q.auto-=dt;if(q.auto<=0)throwE(q,q.face)}if(q.gtm<=0){relE(q);q.inv=.3}break}
 case'throw':q.t-=dt;if(q.t<=0)q.st='free';break;
 case'held':{const e=q.hb;if(!e||e.st!='hold'){q.st='free'}else{q.x=e.x+e.face*14;q.y=e.y;q.z=0}break}
 case'thrown':{q.x+=q.vx*dt;if(q.z<=0){q.st='down';q.t=.9;q.vx*=.3;landP(q);shake=mx(shake,.12);q.hp-=6*dmgm;if(q.hp<=0){q.hp=1}}break}
 case'spc':spcP(q,dt,dx,dy);break;
 case'win':break}
 if(q.st!='held'&&q.st!='dead'){q.x=mx(cam+10,mn(q.x,cam+W-10,B.LW-10));q.y=mx(YMIN,mn(YMAX,q.y))}
 // objets
 if(q.st=='free'||q.st=='guard'||q.st=='atk'||q.st=='air')ITM.forEach(it=>{if(!it.w&&!it.got&&ab(it.x-q.x)<13&&ab(it.y-q.y)<10&&q.z<10){it.got=1;if(it.heal){q.hp=mn(q.max,q.hp+q.max*it.heal);snd('food');sparks(q.x,q.y-20,'#7dff7d',10,70)}else{SP.score(q.p,it.pts||500);snd('coin');sparks(q.x,q.y-20,'#ffd54f',10,70)}}});
 ITM=ITM.filter(i=>!i.got)}
function spcP(q,dt,dx,dy){const c=q.f.id,t=q.spT+=dt,hitAll=(r,d,kd,reset)=>{if(reset)q.hl={};EN.forEach(e=>{if(canHit(e)&&!q.hl[e.id]&&ab(e.x-q.x)<r+e.d.sc*4&&ab(e.y-q.y)<14+(c=='c2'?30:0)&&ab(e.z-q.z)<40){q.hl[e.id]=1;hitE(q,e,{d:d*q.f.pw,kd:kd,spc:kd,typ:'s',dir:e.x>=q.x?1:-1})}})};
 q.inv=mx(q.inv,.2);
 if(c=='c0'){if(t<.14){}else if(t<.52){q.x+=q.face*270*dt;q.z=11;q.vz=0;if(((t*40)|0)%3==0&&!q.fxT){q.fxT=1;puff(q.x-q.face*10,q.y,2)}if(((t*40)|0)%3)q.fxT=0;hitAll(24,12,t>.46,0)}else{q.z=0;q.st='free';q.inv=.4;q.ct=0;puff(q.x,q.y,5)}}
 else if(c=='c1'){q.face=((t*13)|0)%2?-q.face*0+1:-1;q.x+=dx*45*dt;q.y+=dy*30*dt;q.z=mx(0,6*sin(t*6));if(((t*9)|0)!=q.lh){q.lh=(t*9)|0;hitAll(38,7,t>.62,1);snd('whoosh')}if(t>.78){q.z=0;q.st='free';q.inv=.4;q.face=dx||1}}
 else if(c=='c2'){if(t<.3){q.z=mx(q.z,0);q.vz=0;q.z=fl(t/.3*34)}else if(t<.4){q.z=34*(1-(t-.3)/.1)}else if(t<.42&&!q.qk){q.qk=1;q.z=0;shake=.5;frz=.1;snd('quake');for(let i=0;i<14;i++){SPK.push({x:q.x+rr(-70,70),y:q.y+rr(-6,6),vx:rr(-30,30),vy:rr(-120,-40),t:.5,col:'#8a7a6a',sz:2,g:300})}
  EN.forEach(e=>{if(!e.dying&&e.z<10&&ab(e.x-q.x)<110&&ab(e.y-q.y)<46&&e.st!='down'){e.inv=0;hitE(q,e,{d:20*q.f.pw,kd:1,spc:1,typ:'s',unb:1,dir:e.x>=q.x?1:-1});if(!e.dying)knockE(e,e.x>=q.x?1:-1,90,170)}});q.hl={}}
  else if(t>=.42){q.z=0;if(t>.95){q.st='free';q.qk=0;q.inv=.4}}}
 else{q.x+=q.face*115*dt;q.z=13;q.vz=0;if(((t*10)|0)!=q.lh){q.lh=(t*10)|0;hitAll(26,8,t>.6,1);snd('whoosh')}if(t>.78){q.z=0;q.st='free';q.inv=.4}}}
/* ---------- ennemis ---------- */
function mkE(type,x,y){const d=ET[type],bm=d.boss?1+.5*(NP-1):1+.1*(NP-1),hp=d.hp*dfm*bm;return{d:d,type:type,x:x,y:y,z:0,vz:0,vx:0,face:-1,st:'walk',t:0,cd:rr(.5,1.2),hp:hp,max:hp,flash:0,inv:0,id:++EID,wp:d.wp||null,sq:null,si:0,ph:0,eng:0,anim:rn()*9,tg:null,tgT:0,acc:0,dying:0,cntr:0,bl:0,sn:0,hl:{}}}
function pickTg(e){let b=null,bd=1e9;ALL.forEach(q=>{if(q.out||q.st=='dead')return;const d=ab(q.x-e.x)+ab(q.y-e.y)*2+(q.st=='down'?70:0);if(d<bd){bd=d;b=q}});return b}
function startAtk(e,k){const d=e.d,sp=[0,1.2,1,.8][D],r=d.sc>1.1?30:23,mk=(w,dm,kd)=>({w:w*sp*(d.boss?.8:1),r:r,d:d.dmg*dm,kd:kd});
 e.sq=k=='m1'?[mk(.38,1.1,0)]:k=='m2'?[mk(.34,.9,0),mk(.22,1.1,1)]:k=='m3'?[mk(.3,.8,0),mk(.2,.8,0),mk(.22,1.2,1)]:[mk(.28,.7,0),mk(.17,.7,0),mk(.17,.8,0),mk(.22,1.3,1)];e.st='atk';e.si=0;e.ph=0;e.t=e.sq[0].w}
function startSp(e,k){e.st=k;e.ph=0;e.hl={};e.k1=0;e.t=({dash:.42,leap:.3,slam:.55,proj:.45,whirl:.45,grab:.4})[k]*(D==3?.85:1)}
const endAtk=e=>{e.st='walk';e.sq=null;e.cd=rr(.7,1.4)*cdm*(e.d.boss?.55:1)*(e.d.id=='boxer'?.7:1)};
function strikeE(e,s){snd('whoosh',50);ALL.forEach(q=>{if(q.out)return;const dx=(q.x-e.x)*e.face;if(dx>-4&&dx<s.r&&ab(q.y-e.y)<10&&ab(q.z-e.z)<24)hurtP(q,s.d,e,{kd:s.kd})})}
function landE(e){if(e.st=='leap'){e.st='rec';e.t=.35;puff(e.x,e.y,3)}
 else if(e.st=='slam'){e.st='rec';e.t=.8;e.ph=2;shake=mx(shake,.4);frz=.08;snd('quake');puff(e.x,e.y,10);for(let i=0;i<10;i++)SPK.push({x:e.x+rr(-40,40),y:e.y,vx:rr(-50,50),vy:rr(-110,-30),t:.45,col:'#8a7a6a',sz:2,g:300});ALL.forEach(q=>{if(!q.out&&ab(q.x-e.x)<62&&ab(q.y-e.y)<30&&q.z<14)hurtP(q,e.d.dmg*1.2,e,{kd:1,unb:1})})}
 else if(e.st=='thrown'){e.st='down';e.t=1;e.vx*=.3;e.hp-=8;puff(e.x,e.y,5);snd('land');shake=mx(shake,.12);if(e.hp<=0&&!e.dying)killE(e,e.thr,1)}
 else if(e.st=='down'){puff(e.x,e.y,3);snd('land',60);if(ab(e.vx)>40)e.vz=40,e.z=.01}}
function upE(e,dt){e.flash-=dt;e.inv-=dt;e.cd-=dt;e.anim+=dt;e.tgT-=dt;if(e.tgT<=0||!e.tg||e.tg.out||e.tg.st=='dead'){e.tg=pickTg(e);e.tgT=.7}
 const tg=e.tg,d=e.d,boss=d.boss,tx=tg?tg.x:e.x,ty=tg?tg.y:e.y,spd=d.sp*(boss&&e.hp<e.max*.5?1.25:1)*[0,.85,1,1.12][D];
 if(e.z>0||e.vz>0){e.z+=e.vz*dt;e.vz-=GR*dt;if(e.z<=0){e.z=0;e.vz=0;landE(e)}}
 switch(e.st){
 case'walk':{if(!tg)break;const dxs=tx-e.x,dys=ty-e.y,side=e.x<tx?-1:1;e.face=dxs>=0?1:-1;let ax,ay,sp=spd;
  if(e.eng||boss){ax=tx+side*((d.id=='brute'?26:boss?28+d.sc*6:21)-3);ay=ty}else{ax=tx+side*(68+(e.id%3)*18);ay=ty+sin(clock*.9+e.id*1.7)*30;sp*=.7}
  if(e.sn){ax=mx(cam+16,mn(ax,cam+W-16))}ay=mx(YMIN,mn(YMAX,ay));const mdx=ax-e.x,mdy=ay-e.y;e.moving=0;
  if(ab(mdx)>3){e.x+=sg(mdx)*sp*dt;e.moving=1}if(ab(mdy)>2){e.y+=sg(mdy)*sp*.65*dt;e.moving=1}
  if(e.cd<=0&&(e.eng||boss)&&tg.st!='dead'){const dd=ab(dxs),dy=ab(dys),k=d.atk[rn()*d.atk.length|0];
   if(k[0]=='m'){if(dd<(d.sc>1.1?36:27)&&dy<7)startAtk(e,k)}else if(k=='dash'){if(dd>60&&dd<190&&dy<9)startSp(e,k)}else if(k=='leap'){if(dd>46&&dd<130)startSp(e,k)}
   else if(k=='slam'){if(dd<160&&dd>24)startSp(e,k)}else if(k=='proj'){if(dd>70&&dy<9)startSp(e,k)}else if(k=='whirl'){if(dd<50&&dy<12)startSp(e,k)}else if(k=='grab'){if(dd<32&&dy<8&&tg.z<8&&tg.st!='down')startSp(e,k)}}
  if(boss&&d.id=='b3'&&!e.sum&&e.hp<e.max*.5){e.sum=1;msg('RENFORTS !','#ff6a6a',8,1.5,60);wq.push('punk','jump')}
  break}
 case'atk':{e.t-=dt;if(e.ph==0&&tg)e.face=tx>=e.x?1:-1;const s=e.sq[e.si];
  if(e.ph==0&&e.t<=0){e.ph=1;e.t=.2;strikeE(e,s)}else if(e.ph==1&&e.t<=0){if(e.si+1<e.sq.length&&tg&&ab(tx-e.x)<s.r+12&&ab(ty-e.y)<10&&tg.st!='down'&&tg.st!='dead'){e.si++;e.ph=0;e.t=e.sq[e.si].w}else endAtk(e)}break}
 case'dash':{e.t-=dt;if(e.ph==0){if(tg)e.face=tx>=e.x?1:-1;if(e.t<=0){e.ph=1;e.t=.4;snd('power');puff(e.x,e.y,4)}}else{e.x+=e.face*(boss?240:205)*dt;if(((e.t*30)|0)%4==0)puff(e.x-e.face*10,e.y,1);ALL.forEach(q=>{if(!q.out&&!e.hl[q.id]&&ab(q.x-e.x)<15&&ab(q.y-e.y)<10&&q.z<20){e.hl[q.id]=1;hurtP(q,d.dmg*1.2,e,{kd:1});e.t=mn(e.t,.12)}});if(e.t<=0)endAtk(e)}break}
 case'leap':{if(e.ph==0){e.t-=dt;if(tg)e.face=tx>=e.x?1:-1;if(e.t<=0){e.ph=1;e.vz=185;e.z=1;e.vx=e.face*mx(60,mn(170,ab(tx-e.x)*1.2));snd('jump')}}else{e.x+=e.vx*dt;ALL.forEach(q=>{if(!q.out&&!e.hl[q.id]&&ab(q.x-e.x)<16&&ab(q.y-e.y)<10&&ab(q.z-e.z)<24){e.hl[q.id]=1;hurtP(q,d.dmg,e,{kd:0})}})}break}
 case'slam':{if(e.ph==0){e.t-=dt;if(tg)e.face=tx>=e.x?1:-1;if(e.t<=0){e.ph=1;e.vz=215;e.z=1;e.vx=mx(-130,mn(130,(tx-e.x)*1.1));snd('jump')}}else e.x+=e.vx*dt;break}
 case'proj':{e.t-=dt;if(e.ph==0){if(tg)e.face=tx>=e.x?1:-1;if(e.t<=0){e.ph=1;e.t=.4;snd('whoosh');PRJ.push({x:e.x+e.face*16,y:e.y,z:16,vx:e.face*(d.id=='b3'?175:240),d:d.dmg,k:d.id=='b3'?'wave':'dagger',t:3,e:e})}}else if(e.t<=0)endAtk(e);break}
 case'whirl':{e.t-=dt;if(e.ph==0){if(e.t<=0){e.ph=1;e.t=.95;e.lh=-1;snd('spc')}}else{if(tg){e.x+=sg(tx-e.x)*spd*.55*dt;e.y+=sg(ty-e.y)*spd*.4*dt}const n=(e.t*5)|0;if(n!=e.lh){e.lh=n;snd('whoosh');ALL.forEach(q=>{if(!q.out&&ab(q.x-e.x)<38&&ab(q.y-e.y)<14&&q.z<24)hurtP(q,d.dmg*.7,e,{unb:1,kd:n==0})})}if(e.t<=0)endAtk(e)}break}
 case'grab':{e.t-=dt;if(tg)e.face=tx>=e.x?1:-1;if(e.t<=0){let q=ALL.find(q=>!q.out&&q.inv<=0&&q.st!='down'&&q.st!='getup'&&q.st!='dead'&&q.st!='spc'&&q.st!='held'&&(q.x-e.x)*e.face>-4&&(q.x-e.x)*e.face<27&&ab(q.y-e.y)<10&&q.z<8);
  if(q){if(q.gt)relE(q);q.st='held';q.hb=e;e.st='hold';e.gp=q;e.t=.95;e.k1=0;snd('heavy')}else{e.st='rec';e.t=.5}}break}
 case'hold':{e.t-=dt;const q=e.gp;if(!q||q.st!='held'){e.st='walk';e.cd=1;break}if(e.t<.6&&!e.k1){e.k1=1;q.hp-=6*dmgm;q.flash=.15;addFx(q.x,q.y-24,11);snd('punch');shake=mx(shake,.08);frz=.04;if(q.hp<1)q.hp=1}
  if(e.t<=0){q.st='thrown';q.hb=null;q.vx=e.face*230;q.vz=130;q.z=2;q.hp-=7*dmgm;if(q.hp<1)q.hp=1;q.flash=.2;snd('whoosh');e.st='rec';e.t=.5}break}
 case'rec':e.t-=dt;if(e.t<=0){e.st='walk';e.cd=rr(.7,1.3)*cdm}break;
 case'guard':e.t-=dt;if(tg)e.face=tx>=e.x?1:-1;if(e.t<=0){if(e.cntr&&tg){e.cntr=0;startAtk(e,d.atk[0]=='m1'||d.atk[0]=='m2'||d.atk[0]=='m3'?d.atk[0]:'m1');e.sq[0].w=.14}else{e.cntr=0;e.st='walk';e.cd=mn(e.cd,.6)}}break;
 case'dodge':e.t-=dt;e.x+=e.vx*dt;e.vx*=.9;if(e.t<=0){e.st='walk';e.cd=0}break;
 case'hurt':e.t-=dt;e.x+=e.vx*dt;e.vx*=.88;if(e.t<=0){e.st='walk';e.cd=rr(.2,.7)}break;
 case'down':e.x+=e.vx*dt;if(e.z<=0){e.vx*=.86;e.t-=dt;if(e.t<=0){if(e.dying){e.bl+=dt;if(e.bl>.7)e.dead=1}else{e.st='getup';e.t=.3;e.inv=.7}}}break;
 case'getup':e.t-=dt;if(e.t<=0){e.st='walk';e.cd=rr(.3,.9)}break;
 case'held':if(!e.hold||e.hold.gt!=e){e.st='walk';e.cd=.6}break;
 case'thrown':{e.x+=e.vx*dt;EN.forEach(o=>{if(o!=e&&!o.dying&&!e.hit[o.id]&&o.st!='down'&&o.st!='thrown'&&ab(o.x-e.x)<17&&ab(o.y-e.y)<13&&o.z<30){e.hit[o.id]=1;o.hp-=12*(e.thr?e.thr.f.pw:1);o.flash=.15;addFx(o.x,o.y-26,14);sparks(o.x,o.y-26,'#ffd54f',8,100);snd('heavy');frz=.06;shake=mx(shake,.12);if(e.thr)SP.score(e.thr.p,20);if(o.hp<=0)killE(o,e.thr,sg(e.vx));else knockE(o,sg(e.vx),120,120)}});
  PRP.forEach(r=>{if(r.hp>0&&ab(r.x-e.x)<14&&ab(r.y-e.y)<12)breakProp(r)});break}}
 if(!e.sn&&e.x>cam+14&&e.x<cam+W-14)e.sn=1;if(e.sn&&e.st!='thrown'&&e.st!='down'){e.x=mx(cam+8,mn(e.x,cam+W-8))}e.y=mx(YMIN,mn(YMAX,e.y))}
function assignEng(){const w=EN.filter(e=>e.st=='walk'&&!e.d.boss&&!e.dying),busy=EN.filter(e=>(e.st=='atk'||e.st=='dash'||e.st=='leap'||e.st=='grab'||e.st=='hold'||e.st=='slam')&&!e.d.boss).length;
 w.forEach(e=>{e.dist=e.tg?ab(e.tg.x-e.x)+ab(e.tg.y-e.y)*2:999});w.sort((a,b)=>(b.eng-a.eng)||(a.dist-b.dist));let slots=mx(0,2-busy+(D==3&&NP>3?1:0));w.forEach(e=>{e.eng=slots>0?1:0;if(slots>0)slots--})}
/* ---------- niveau ---------- */
function spawnE(type){const sd=(spN++%2)?1:-1,boss=ET[type].boss,e=mkE(type,boss?cam+W+30:sd>0?cam+W+26:cam-26,boss?176:rr(158,204));e.face=boss?-1:-sd;if(boss){bossE=e;e.sn=0}EN.push(e);return e}
function startWave(){wst=1;const l=WV[stg][wi];let q=[];
 if(l[0][0]=='b'){q=l.slice();for(let i=0;i<D-1+(NP>4?1:0);i++)q.push(['punk','knife','jump'][i%3]);msg('ATTENTION !','#ff4a4a',12,2.2,70);SP.music('boss');snd('boss')}
 else{const n=rd(l.length*(.7+.15*D)+(NP-1)*.8);for(let i=0;i<n;i++)q.push(l[i%l.length]);for(let i=q.length-1;i>0;i--){const j=rn()*(i+1)|0,t=q[i];q[i]=q[j];q[j]=t}}
 wq=q;spawnT=0}
function beginStage(i){stg=i;B=buildStage(i);cam=0;wi=0;wst=0;go=0;EN=[];ITM=[];PRJ=[];FX=[];SPK=[];wq=[];bossE=null;lastE=null;PRP=[];
 ST[i].L.forEach((L,k)=>{const n=1+(k<3?(rn()<.6?1:0):0);for(let j=0;j<n;j++)PRP.push({x:L+rr(90,W-60)+(k==0?0:0),y:rr(160,200),k:rn()<.5?'barrel':'bin',hp:1});if(k>0)PRP.push({x:L-rr(100,220),y:rr(158,200),k:rn()<.5?'barrel':'bin',hp:1})});
 ALL.forEach((q,n)=>{if(q.out){q.out=0;q.lives=1;q.hp=q.max;q.st='free'}q.x=26+n*8;q.y=168+(n%4)*11;q.z=0;q.st='free';q.inv=2.5;q.wp=i?q.wp:null;q.gt=null;q.vx=0;q.hp=mn(q.max,q.hp+q.max*(i?.35:0))});
 mode='title';mt=0;SP.music(null);setTimeout(()=>{if(SP.alive&&mode=='title')SP.music('action')},700)}
function doContinue(){if(contN<=0)return;contN--;ALL.forEach((q,n)=>{q.out=0;q.lives=3;q.hp=q.max;q.st='air';q.z=60;q.vz=0;q.x=cam+30+n*10;q.y=168+(n%4)*11;q.inv=3;q.spec=30;q.wp=null;q.gt=null});mode='play';snd('ok');SP.music(bossE&&!bossE.dead?'boss':'action')}
function upProj(dt){PRJ.forEach(p=>{p.x+=p.vx*dt;p.t-=dt;ALL.forEach(q=>{if(p.t>0&&!q.out&&ab(q.x-p.x)<9&&ab(q.y-p.y)<9&&ab(q.z-(p.z-14))<24){const r=hurtP(q,p.d*(p.k=='wave'?1.1:.9),p.e,{kd:p.k=='wave'});if(r)p.t=0}});if(p.x<cam-30||p.x>cam+W+30)p.t=0});PRJ=PRJ.filter(p=>p.t>0)}
function updateGame(dt){
 clock+=dt;lastT-=dt;ALL.forEach(q=>{if(!q.out)upP(q,dt)});assignEng();EN.forEach(e=>upE(e,dt));EN=EN.filter(e=>!e.dead);
 for(let i=0;i<EN.length;i++)for(let j=i+1;j<EN.length;j++){const a=EN[i],b=EN[j];if(a.z<5&&b.z<5&&ab(a.x-b.x)<11&&ab(a.y-b.y)<5&&a.st=='walk'&&b.st=='walk'){const s=a.y<=b.y?-1:1;a.y+=s*30*dt;b.y-=s*30*dt;a.x+=sg(a.x-b.x||1)*20*dt}}
 upProj(dt);PRP=PRP.filter(r=>r.hp>0);
 // vagues
 const L=ST[stg].L,lv=living();
 if(wst==1){spawnT-=dt;const cap=3+mn(NP,4)+D;if(wq.length&&spawnT<=0&&EN.filter(e=>!e.d.boss&&!e.dying).length<cap){spawnE(wq.shift());spawnT=.55+rn()*.4}
  if(!wq.length&&!EN.length){wst=0;wi++;go=0;if(wi>=L.length){mode='clear';mt=0;SP.music(null);snd('win');ALL.forEach(q=>{if(!q.out){q.st='win';q.vx=0;q.gt=null}});msg('NIVEAU TERMINÉ !','#ffd166',12,3,84)}else{go=1;snd('go');SP.music('action')}}}
 if(mode=='play'){let front=-1;lv.forEach(q=>{if(q.st!='dead')front=mx(front,q.x)});const lim=L[mn(wi,L.length-1)];
  if(wst==0&&front>=0){const tgt=mn(lim,front-W*.4);if(tgt>cam)cam+=(tgt-cam)*mn(1,dt*5);if(cam>lim-1&&wi<L.length){cam=lim;go=0;startWave()}}
  if(wst==0&&go&&cam>L[mx(0,wi-1)]+W*.6)go=0}
 if(mode=='play'&&!lv.length){mode='cont';contT=9.99;SP.music(null);snd('lose')}}
/* ---------- rendu ---------- */
const WP=['idle','walk','wep','jump','jk','p1','p2','p3','raise','guard'];
function poseOf(u,isP){const st=u.st,t=u.t;
 if(isP){switch(st){
  case'free':return u.moving?['walk',(u.anim*9|0)%4]:['idle',(u.anim*2.2|0)%2];case'guard':return['guard',0];
  case'atk':{const m=u.mv,k=u.t<m.h*.7?0:u.t<m.h+.1?1:2;return[m.p,k,m.spin&&u.t>m.h*.6&&((u.t*16)|0)%2]}
  case'air':return u.jk==2?['dive',0]:u.jk==1?['jk',0]:['jump',u.vz>0?0:1];case'land':return['land',0];case'pick':return['pick',0];
  case'hurt':return['hurt',t>.15?0:1];case'down':case'dead':return u.z>3?['hurt',1]:['down',0];case'getup':return['getup',t>.15?0:1];
  case'grab':return u.kt>0?['knee',0]:['grab',0];case'throw':return['throw',t>.2?0:1];case'held':return['hurt',1];case'thrown':return['fly',(u.anim*12|0)%4];
  case'spc':{const c=u.f.id,s=u.spT;return c=='c0'?(s<.14?['fk',0]:['spk',0]):c=='c1'?['spin',(s*13|0)%2,((s*13|0)%2)==1]:c=='c2'?(s<.42?['sb0',0]:['sb1',0]):['cart',(s/.78*8|0)%8]}
  case'win':return['win',(u.anim*3|0)%2]}return['idle',0]}
 const w=u.wp;switch(st){
  case'walk':return u.moving?['walk',(u.anim*8|0)%4]:[u.d.id=='boxer'?'guard':'idle',(u.anim*2.2|0)%2];
  case'atk':{if(u.ph==0)return[w?'wep':'raise',0];const i=u.si%3;return w?['wep',1]:[['p1','p2','p3'][i],1]}
  case'dash':return u.ph==0?['raise',0]:['p2',1];case'leap':return u.ph==0?['land',0]:['jk',0];case'slam':return u.ph==0?['sb0',0]:['sb0',0];
  case'rec':return u.ph==2?['sb1',0]:['land',0];case'proj':return['throw',u.ph];case'whirl':return u.ph==0?['raise',0]:['spin',(clock*14|0)%2,((clock*14|0)%2)==1];
  case'grab':return['egrab',0];case'hold':return['knee',0];case'guard':return['guard',0];case'dodge':return['land',0];case'hurt':return['hurt',t>.17?0:1];
  case'down':return u.z>3?['hurt',1]:['down',0];case'getup':return['getup',t>.15?0:1];case'held':return['hurt',1];case'thrown':return['fly',(u.anim*12|0)%4]}return['idle',0]}
function drawU(u,isP){const pr=poseOf(u,isP),P=isP?u.f:u.d,sc=P.sc||1;let fp=u.face<0;if(pr[2])fp=!fp;
 const wk=isP?(u.wp&&u.wp.k):u.wp,s=spr(P,pr[0],pr[1],fp,u.flash>0,wk&&WP.indexOf(pr[0])>=0?wk:null);
 if(!isP&&u.dying&&u.z<=0&&((clock*22)|0)%2)return;if(isP&&u.inv>0&&u.st!='spc'&&u.st!='getup'&&u.st!='down'&&((clock*18)|0)%3==0&&u.inv>.2)return;
 const X=rd(u.x)-cam0,Y=rd(u.y-u.z-80*sc);if(fp){c.save();c.translate(X,0);c.scale(-1,1);c.drawImage(s,rd(-56*sc),Y,rd(112*sc),rd(100*sc));c.restore()}else c.drawImage(s,X+rd(-56*sc),Y,rd(112*sc),rd(100*sc))}
function shadow(u,sc){const sw=rd(22*sc*(1-mn(.6,u.z/80)));const X=rd(u.x)-cam0;R(c,X-(sw>>1)+3,u.y-2,sw-6,1,'rgba(0,0,0,.35)');R(c,X-(sw>>1),u.y-1,sw,2,'rgba(0,0,0,.4)');R(c,X-(sw>>1)+3,u.y+1,sw-6,1,'rgba(0,0,0,.35)')}
let cam0=0;
function drawWorld(){const sx=shake>0?rd((rn()-.5)*mn(7,shake*22)):0,sy=shake>0?rd((rn()-.5)*mn(5,shake*14)):0;cam0=rd(cam);c.save();c.translate(sx,sy);
 c.drawImage(B.sky,0,0);
 if(stg==1){for(let r=0;r<12;r++){const y=123+r*2,a=.1+r*.012;for(let k=0;k<5;k++){const x0=((r*57+k*83+clock*(6+r*1.5))%(W+30))-15;c.fillStyle='rgba(255,'+(170+r*5)+',150,'+a+')';c.fillRect(rd(x0),y,8+((r+k)%3)*7,1)}c.fillStyle='rgba(255,230,160,'+(.12+r*.02)+')';const ww=6+r*2+sin(clock*3+r)*3;c.fillRect(rd(250-ww/2+sin(clock*2+r*.9)*2),y,rd(ww),1)}}
 c.drawImage(B.far,rd(cam*.2),0,W,H,0,0,W,H);c.drawImage(B.mid,rd(cam*.5),0,W,H,0,0,W,H);c.drawImage(B.near,cam0,0,W,H,0,0,W,H);
 B.signs.forEach(s=>{const X=s.x-cam0;if(X>W||X<-140)return;let on;if(s.blink)on=((clock*.9+s.ph*.3)%2)<.35;else{const ph=(clock*3+s.ph)%9;on=ph<7.3||ph>8}if(on)c.drawImage(s.c,X,s.y)});
 const L=[];
 PRP.forEach(r=>{const im=IT[r.k];L.push({y:r.y,f:()=>{R(c,r.x-8-cam0,r.y-1,16,2,'rgba(0,0,0,.4)');c.drawImage(im,rd(r.x-im.width/2)-cam0,rd(r.y-im.height))}})});
 ITM.forEach(i=>{const im=IT[i.k];L.push({y:i.y-1,f:()=>{const bob=i.w?0:(sin(clock*5+i.x)*1.5)|0;R(c,i.x-7-cam0,i.y-1,14,2,'rgba(0,0,0,.35)');c.drawImage(im,rd(i.x-im.width/2)-cam0,rd(i.y-im.height-2+bob))}})});
 PRJ.forEach(p=>L.push({y:p.y,f:()=>{const X=rd(p.x)-cam0,Y=rd(p.y-p.z);if(p.k=='dagger'){c.drawImage(IT.knife,X-7,Y)}else{R(c,X-6,Y-4,12,10,'rgba(255,60,150,.35)');R(c,X-4,Y-2,8,6,'#ff4aa0');R(c,X-2,Y-1,5,3,'#fff');R(c,X+(p.vx>0?4:-8),Y-6,4,14,'rgba(255,120,200,.6)')}R(c,X-5,p.y-1,10,2,'rgba(0,0,0,.3)')}}));
 EN.forEach(e=>L.push({y:e.y,f:()=>{shadow(e,e.d.sc);drawU(e,0)}}));
 ALL.forEach(q=>{if(q.out||q.st=='dead'&&q.rev<=0)return;L.push({y:q.y+(q.st=='down'?-1:0),f:()=>{shadow(q,q.f.sc);drawU(q,1);
  if(!q.out){const X=rd(q.x)-cam0;c.fillStyle=q.p.col;c.fillRect(X-3,rd(q.y-q.z-58*q.f.sc)-3,7,1);c.fillRect(X-2,rd(q.y-q.z-58*q.f.sc)-2,5,1);c.fillRect(X-1,rd(q.y-q.z-58*q.f.sc)-1,3,1);c.fillRect(X,rd(q.y-q.z-58*q.f.sc),1,1)}}})});
 L.sort((a,b)=>a.y-b.y);L.forEach(l=>l.f());
 FX.forEach(f=>{const u=1-f.t/f.t0,L2=f.s*(.4+u*.9),X=rd(f.x)-cam0,Y=rd(f.y);c.fillStyle=f.col;for(let a=0;a<8;a++){const dx=[1,1,0,-1,-1,-1,0,1][a],dy=[0,1,1,1,0,-1,-1,-1][a],ln=a&1?L2*.6:L2;for(let r=2;r<ln;r+=1){c.fillRect(X+dx*r-(dx?0:1),Y+dy*r-(dy?0:1),a&1?1:(r<ln*.5?3:2),a&1?1:(r<ln*.5?3:2))}}c.fillStyle='#fff';c.fillRect(X-3,Y-3,7,7);c.fillStyle=f.col;c.fillRect(X-2,Y-2,5,5);c.fillStyle='#fff';c.fillRect(X-1,Y-1,3,3)});
 SPK.forEach(p=>{c.fillStyle=p.col;c.fillRect(rd(p.x)-cam0,rd(p.y),p.sz,p.sz)});
 c.restore()}
const pad0=(n,l)=>{n=String(n|0);while(n.length<l)n='0'+n;return n};
function hud(){const NPc=ALL.length,cols=mn(NPc,4),cw=mn(94,((W-8)/cols)|0);
 ALL.forEach((q,i)=>{const X=4+(i%4)*cw,Y=3+((i/4)|0)*29,P=q.f;R(c,X,Y,24,24,q.p.col);c.drawImage(portrait(P),X+1,Y+1);if(q.out||q.st=='dead'&&q.rev>0)R(c,X+1,Y+1,22,22,'rgba(0,0,0,.6)');if(q.flash>0)R(c,X+1,Y+1,22,22,'rgba(255,255,255,.5)');
  SP.text(c,q.p.name.slice(0,7),X+27,Y+1,6,q.p.col);
  const bw=cw-31,fw=rd(bw*mx(0,q.hp)/q.max),low=q.hp<q.max*.25&&((clock*6)|0)%2;R(c,X+26,Y+9,bw+2,7,OL);R(c,X+27,Y+10,bw,5,'#5a1010');R(c,X+27,Y+10,fw,5,low?'#ff5050':'#ffd24a');R(c,X+27,Y+10,fw,1,low?'#ffa0a0':'#fff2a0');R(c,X+27,Y+14,fw,1,low?'#a02020':'#d89a10');for(let s=3;s<bw;s+=4)R(c,X+27+s,Y+10,1,5,'rgba(0,0,0,.35)');
  SP.text(c,'x'+q.lives,X+27,Y+17,6,'#fff');SP.text(c,pad0(q.p.score,6),X+bw+28,Y+17,6,'#ffe9a0','right');
  for(let s=0;s<3;s++)star(c,X+27+s*7+(q.lives>9?6:0)+14,Y+18,q.spec>=34*(s+1)?'#ffd24a':q.spec>=34*s+10?'#9a7a20':'#3a3a4a');
  if(q.out)SP.text(c,'K.O.',X+27,Y+10,6,'#f66');
  if(q.hits>=3&&q.hitT>0&&mode=='play'){const z=q.hits;if(!q.cb||z>q.cb.n)q.cb={n:z,t:0}}});
 // combo
 let best=null;ALL.forEach(q=>{if(q.hits>=3&&q.hitT>0&&(!best||q.hits>best.hits))best=q});if(best){const k=1+mx(0,.5-(1.5-best.hitT)*2)*.4;SP.text(c,best.hits+' HITS!',W-6,52+(4-mn(4,best.hits))*0,8,'#ffd24a','right');SP.text(c,best.p.name.slice(0,7),W-6,63,6,best.p.col,'right')}
 const row=((NPc-1)/4|0)+1;if(lastE&&lastT>0&&!lastE.dead&&!lastE.d.boss){const e=lastE,X=W/2-50,Y=3+row*29-2;SP.text(c,e.d.n,X,Y,6,'#fff');R(c,X-1,Y+8,102,7,OL);R(c,X,Y+9,100,5,'#401010');R(c,X,Y+9,rd(100*mx(0,e.hp)/e.max),5,'#e84a4a');R(c,X,Y+9,rd(100*mx(0,e.hp)/e.max),1,'#ffa0a0');for(let s=10;s<100;s+=10)R(c,X+s,Y+9,1,5,'rgba(0,0,0,.4)')}
 if(bossE&&!bossE.dead&&wst==1){const e=bossE,X=40,Y=H-18,bw=W-80;SP.text(c,e.d.n,X,Y-9,6,'#ff7a7a');R(c,X-1,Y-1,bw+2,9,OL);R(c,X,Y,bw,7,'#401010');R(c,X,Y,rd(bw*mx(0,e.hp)/e.max),7,e.hp<e.max*.3?'#ff3030':'#e0402a');R(c,X,Y,rd(bw*mx(0,e.hp)/e.max),2,'#ffa090');for(let s=8;s<bw;s+=8)R(c,X+s,Y,1,7,'rgba(0,0,0,.35)');SP.text(c,'BOSS',X-4,Y+1,6,'#fff','right')}}
function overlays(){
 MSG.forEach(m=>{const a=m.tt<.2?m.tt/.2:m.tt>m.d-.3?(m.d-m.tt)/.3:1;c.save();c.globalAlpha=mx(0,a);R(c,0,m.y-4,W,m.sz+8,'rgba(0,0,0,.55)');SP.text(c,m.t,W/2,m.y,m.sz,m.col,'center');c.restore()});
 if(go&&mode=='play'&&((clock*3)|0)%2){for(let i=0;i<10;i++)R(c,W-24+i,96+i,2,28-i*2,OL);R(c,W-38,104,16,12,OL);R(c,W-37,105,14,10,'#ffd24a');for(let i=0;i<9;i++)R(c,W-22+i,98+i,2,24-i*2,'#ffd24a');SP.text(c,'GO!',W-30,86,8,'#ffd24a','center')}
 if(mode=='title'){const a=mn(1,mx(0,(2.7-mt)/.5)),b=mx(0,1-mt/.4);if(b>0){c.fillStyle='rgba(0,0,0,'+b+')';c.fillRect(0,0,W,H)}c.save();c.globalAlpha=a;R(c,0,70,W,64,'rgba(0,0,0,.72)');R(c,0,70,W,2,'#ffd24a');R(c,0,132,W,2,'#ffd24a');SP.text(c,'NIVEAU '+(stg+1),W/2,78,8,'#ffd24a','center');SP.text(c,ST[stg].n,W/2,92,16,'#fff','center');SP.text(c,ST[stg].sub,W/2,116,6,'#9ab4d8','center');c.restore()}
 if(mode=='bonus'&&bonus){R(c,40,36,W-80,150,'rgba(0,0,10,.82)');R(c,40,36,W-80,2,'#ffd24a');R(c,40,184,W-80,2,'#ffd24a');SP.text(c,'BONUS DE FIN DE NIVEAU',W/2,44,8,'#ffd24a','center');
  bonus.forEach((b,i)=>{const Y=62+i*17,u=mn(1,mt/1.2);if(Y>170)return;SP.text(c,b.q.p.name.slice(0,7),50,Y,6,b.q.p.col);SP.text(c,'VIE +'+rd(b.h*u),150,Y,6,'#fff');SP.text(c,'VIES +'+rd(b.l*u),230,Y,6,'#fff');SP.text(c,pad0(b.q.p.score,6),W-50,Y,6,'#ffe9a0','right')})}
 if(mode=='cont'){R(c,0,60,W,90,'rgba(0,0,0,.75)');SP.text(c,'CONTINUER ?',W/2,70,14,'#ff6a6a','center');SP.text(c,String(mx(0,contT|0)),W/2,98,24,'#fff','center');SP.text(c,contN>0?'APPUIE SUR A  ·  CRÉDITS : '+contN:'PLUS DE CRÉDITS',W/2,134,6,'#ffd24a','center')}
 if(mode=='over'){R(c,0,76,W,56,'rgba(0,0,0,.8)');SP.text(c,'GAME OVER',W/2,92,16,'#ff4a4a','center')}
 if(mode=='end'){c.fillStyle='rgba(0,0,0,.5)';c.fillRect(0,0,W,H);SP.text(c,'FÉLICITATIONS !',W/2,70,14,'#ffd24a','center');SP.text(c,'LA RUE EST À VOUS',W/2,96,8,'#fff','center');SP.text(c,'SCORE TOTAL '+ALL.reduce((a,q)=>a+q.p.score,0),W/2,116,8,'#ffe9a0','center')}}
/* ---------- choix des persos ---------- */
const [sbg,sbx]=cv(W,H);sky(sbx,W,H,[[0,'#0a0a2c'],[.6,'#3a1a5a'],[1,'#a83a6a']],4);towers(sbx,0,W,150,40,100,16,34,'#14123a',77,.5);R(sbx,0,150,W,66,'#1c1830');
{const t0=performance.now();
 SP.pad('pad');SP.music('menu');
 SP.input((p,v)=>{if(typeof v!='string')return;if(MA&&MA.state=='suspended')MA.resume();const Kp=K[p.id];if(!Kp)return;const key=v[0],dn=v[1]=='1';Kp[key]=dn;if(!dn)return;
  if(!G){if(okk[p.id])return;if(key=='L'||key=='R'){pick[p.id]=(pick[p.id]+(key=='L'?3:1))%4;snd('select')}if(key=='A'){okk[p.id]=1;snd('ok')}return}
  if(mode=='cont'){if(key=='A'||key=='C')doContinue();return}if(mode!='play')return;const q=PS[p.id];if(!q)return;if(key=='A')onA(q);else if(key=='B')onB(q);else if(key=='C')onC(q)});
 await SP.loop(dt=>{const t=(performance.now()-t0)/1000,left=mx(0,25-t|0);c.drawImage(sbg,0,0);
  for(let i=0;i<40;i++)R(c,sr(i)*W,sr(i+9)*90,1,1,'#fff6');
  SP.text(c,'RUE REBELLE',W/2+1,7,16,'#7a1010','center');SP.text(c,'RUE REBELLE',W/2,6,16,'#ffd24a','center');SP.text(c,'CHOISIS TON COMBATTANT',W/2,27,6,'#cfd8ff','center');
  CH.forEach((f,i)=>{const X=8+i*93,Y=38;R(c,X,Y,88,150,OL);R(c,X+1,Y+1,86,148,'#1c1840');const sel=PL.filter(p=>pick[p.id]==i);R(c,X+1,Y+1,86,2,sel.length?sel[0].col:'#3a3470');
   R(c,X+4,Y+6,80,64,'#2a2460');R(c,X+4,Y+58,80,12,'#3a3070');c.drawImage(spr(f,'idle',(t*2.2|0)%2,0,0,null),X+44-56*1.15,Y+66-80*1.15,rd(112*1.15),rd(100*1.15));
   SP.text(c,f.n,X+44,Y+74,8,'#fff','center');SP.text(c,f.d,X+44,Y+85,6,'#9ab4d8','center');
   [['VIT',f.sp/92],['FOR',f.pw/1.45],['PV',f.hp/135]].forEach((b,j)=>{SP.text(c,b[0],X+6,Y+97+j*9,6,'#cfd8ff');R(c,X+30,Y+97+j*9,52,6,OL);R(c,X+31,Y+98+j*9,50,4,'#2a2a4a');R(c,X+31,Y+98+j*9,rd(50*b[1]),4,j==0?'#4dd4ff':j==1?'#ff6a4a':'#6aff7a')});
   SP.text(c,'C '+f.spc,X+44,Y+122,6,'#ffd24a','center');SP.text(c,'A+ '+f.fin,X+44,Y+130,6,'#ff9a6a','center');
   sel.forEach((p,j)=>{const px=X+6+(j%6)*13,py=Y+140;R(c,px,py,11,8,p.col);if(okk[p.id])SP.text(c,'✓',px+5,py+1,6,'#000','center')})});
  SP.text(c,'◀ ▶ CHOISIR  ·  A VALIDER  ·  '+left+'s',W/2,196,6,'#fff','center');
  return t>25||PL.every(p=>okk[p.id])});
 if(!SP.alive)return}
/* ---------- partie ---------- */
ALL=PL.map((p,i)=>{const q=newP(p,CH[pick[p.id]],i);PS[p.id]=q;return q});
SP.pad('pad4',{labels:{A:'FRAPPE',B:'SAUT',C:'SPÉCIAL',E:'GARDE'}});G=1;window.__RRD=()=>({ALL:ALL,EN:EN,mode:mode,cam:cam,wst:wst,stg:stg,wi:wi,K:K,SH:{spr:spr,CH:CH,ET:ET},SCn:()=>Object.keys(SC).length,X:f=>f({ALL:ALL,EN:EN,mkE:mkE,ITM:ITM,PRP:PRP,K:K,onA:onA,onB:onB,onC:onC,cam:cam,hurtP:hurtP,spawnE:spawnE}),skip:()=>{EN.forEach(e=>{e.dead=1});wq=[]},kill:()=>{ALL.forEach(q=>{q.lives=0;q.hp=0;q.st='dead';q.rev=.1})}});beginStage(+(window.__RRS||0));
await SP.loop(dt=>{shake=mx(0,shake-dt);
 if(frz>0)frz-=dt;else{
  if(mode=='play')updateGame(dt);
  else if(mode=='title'){mt+=dt;ALL.forEach(q=>{q.anim+=dt});if(mt>2.8){mode='play'}}
  else if(mode=='clear'){mt+=dt;updateGame(dt);if(mt>3.2){mode='bonus';mt=0;bonus=ALL.filter(q=>!q.out).map(q=>({q:q,h:rd(q.hp/q.max*1000),l:q.lives*500}));bonus.forEach(b=>SP.score(b.q.p,b.h+b.l));snd('coin')}}
  else if(mode=='bonus'){mt+=dt;ALL.forEach(q=>q.anim+=dt);if(mt>5){if(stg<2)beginStage(stg+1);else{mode='end';mt=0;SP.sfx('win');ALL.forEach(q=>{if(!q.out)q.st='win'})}}}
  else if(mode=='end'){mt+=dt;ALL.forEach(q=>q.anim+=dt);if(mt>6)return true}
  else if(mode=='cont'){contT-=dt;ALL.forEach(q=>q.anim+=dt);if(contT<=0||contN<=0){mode='over';mt=0}}
  else if(mode=='over'){mt+=dt;if(mt>4)return true}
  clock+=mode=='play'?0:dt;
  FX.forEach(f=>f.t-=dt);FX=FX.filter(f=>f.t>0);SPK.forEach(p=>{p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt});SPK=SPK.filter(p=>p.t>0);MSG.forEach(m=>m.tt+=dt);MSG=MSG.filter(m=>m.tt<m.d)}
 drawWorld();hud();overlays();return false});
}});
