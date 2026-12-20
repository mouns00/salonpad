/* SalonPad - pack 2 : Mini Foot, Boules de neige, Fantômes, Tour infinie, Duel Western (16 bits, Chrome 68 ok) */
(function(){
const W=320,H=180,R=Math.random,rn=(a,b)=>a+R()*(b-a),cl=(v,a,b)=>v<a?a:v>b?b:v;
const pts=(p,n)=>{p.g.pts=Math.max(0,p.g.pts+n);SP.score(p,n)};
function keys(on){const K={};SP.input((p,v)=>{const k=K[p.id]||(K[p.id]={}),dn=v[1]=='1';k[v[0]]=dn?1:0;if(dn&&on)on(p,v[0])});return K}
const kk=(K,p)=>K[p.id]||{};
function lg(c,y0,y1,a,b){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function Parts(){const a=[];return{
 add(x,y,col,n,s){for(let i=0;i<n;i++){const an=R()*6.3,v=rn(.3,1)*(s||60);a.push({x:x,y:y,vx:Math.cos(an)*v,vy:Math.sin(an)*v-15,l:rn(.3,.8),c:col})}},
 step(dt){for(let i=a.length-1;i>=0;i--){const q=a[i];q.l-=dt;if(q.l<=0){a.splice(i,1);continue}q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=110*dt}},
 draw(c){a.forEach(q=>{c.fillStyle=q.c;c.fillRect(q.x|0,q.y|0,2,2)})}}}
/* petit perso pixel-art avec yeux ; x,y = pieds */
function guy(c,x,y,col,d,o){o=o||{};x=Math.round(x);y=Math.round(y);const w=o.walk?(Math.sin(o.walk*16)>0?1:-1):0;
 c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x-4,y-1,9,2);
 c.fillStyle='#2a2540';c.fillRect(x-3,y-3+(w>0?-1:0),2,3);c.fillRect(x+1,y-3+(w<0?-1:0),2,3);
 c.fillStyle=col;c.fillRect(x-3,y-8,7,5);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x-3,y-8,7,1);
 c.fillStyle='#f5c9a0';c.fillRect(x-3,y-13,7,5);
 for(let e=-2;e<=1;e+=3){c.fillStyle='#fff';c.fillRect(x+e,y-12,2,2);c.fillStyle='#000';c.fillRect(x+e+(d>0?1:0),y-12,1,2)}
 if(o.hat){c.fillStyle=o.hat;c.fillRect(x-4,y-14,9,2);c.fillRect(x-2,y-17,5,3)}}
function hud(c,ps,f){c.fillStyle='rgba(0,0,20,.78)';c.fillRect(0,0,W,17);const n=ps.length,w=Math.min(64,W/n),o=(W-w*n)/2;
 ps.forEach((p,i)=>{const x=o+i*w;c.fillStyle=p.col;c.fillRect(x+2,3,4,4);SP.text(c,p.name.slice(0,Math.max(2,(w-10)/7|0)),x+8,1,7,p.col);SP.text(c,''+f(p),x+8,9,7,'#fff')})}
/* écran de fin de manche : rows=[[couleur,texte]] */
async function fin(c,title,rows){if(!SP.alive)return;c.fillStyle='rgba(0,0,20,.8)';c.fillRect(0,0,W,H);
 SP.text(c,title,160,18,12,'#ffd166','center');c.fillStyle='#ffd166';c.fillRect(60,36,200,1);
 rows.slice(0,9).forEach((r,i)=>SP.text(c,r[1],160,46+i*14,8,r[0],'center'));SP.sfx('win');await SP.sleep(4500)}

/* ================= 1. MINI FOOT ================= */
SP.add({id:'foot',icon:'⚽',name:'Mini Foot',desc:'2 équipes · A = tirer · 2 minutes',color:'#3ddc84',run:async()=>{
 const d=SP.diff,c=SP.canvas(W,H),ps=SP.players(),K=keys(),pa=Parts(),TC=['#4dd4ff','#ff5470'];
 const X0=8,X1=312,Y0=26,Y1=172,GY=99,GH=[0,78,62,48][d],ag=[];
 ps.forEach((p,i)=>{p.g={pts:0};ag.push({p:p,t:i%2,col:p.col,name:p.name})});
 const cnt=t=>ag.filter(a=>a.t==t).length;
 for(let t=0;t<2;t++)while(cnt(t)<Math.max(1,cnt(1-t)))ag.push({t:t,bot:1,col:'#c8c8c8',name:'CPU'});
 const ball={x:160,y:GY,vx:0,vy:0,last:null},sc=[0,0],sp=a=>a.bot?[0,36,48,60][d]:66;let T=120,fr=0,tt=0,msg='';
 function reset(){ball.x=160;ball.y=GY;ball.vx=ball.vy=0;[0,1].forEach(t=>{const m=ag.filter(a=>a.t==t);m.forEach((a,k)=>{a.x=t?X1-70:X0+70;a.y=Y0+(k+1)*(Y1-Y0)/(m.length+1);a.ax=t?-1:1;a.ay=0;a.cd=0;a.w=0;a.home={x:a.x,y:a.y}})})}
 function goal(ts){sc[ts]++;if(ball.last&&!ball.last.bot&&ball.last.t==ts)pts(ball.last.p,100);fr=2;msg='BUT !';SP.sfx('win');SP.sfx('explode');pa.add(ball.x<160?X0:X1,GY,TC[ts],40,100);pa.add(ball.x<160?X0:X1,GY,'#fff',20,80);ball.vx=ball.vy=0}
 reset();SP.music('action');SP.pad('pad');
 const names=t=>ag.filter(a=>a.t==t&&!a.bot);
 await SP.loop(dt=>{tt+=dt;pa.step(dt);
  if(fr>0){fr-=dt;if(fr<=0)reset()}else{T-=dt;
   const chase=[0,1].map(t=>{let b=null,bd=1e9;ag.forEach(a=>{if(a.t==t&&a.bot){const q=Math.hypot(a.x-ball.x,a.y-ball.y);if(q<bd){bd=q;b=a}}});return b});
   ag.forEach(a=>{let mx=0,my=0,sh=0;
    if(a.bot){const dir=a.t?-1:1,gx=a.t?X0:X1;let tx,ty;
     if(chase[a.t]==a){const bh=(ball.x-a.x)*dir>0;tx=bh?ball.x:ball.x-dir*16;ty=ball.y+(bh?0:(a.y<ball.y?-10:10))}
     else{tx=cl(ball.x,X0+30,X1-30)*.35+a.home.x*.65;ty=a.home.y*.6+ball.y*.4}
     const dx=tx-a.x,dy=ty-a.y,dl=Math.hypot(dx,dy);if(dl>3){mx=dx/dl;my=dy/dl}
     if(Math.hypot(ball.x-a.x,ball.y-a.y)<11&&(ball.x-a.x)*dir>-2){const ex=gx-a.x,ey=GY+(R()-.5)*GH*.6-a.y,el=Math.hypot(ex,ey)||1;a.ax=ex/el;a.ay=ey/el;sh=1}
     else if(mx||my){a.ax=mx;a.ay=my}}
    else{const k=kk(K,a.p);mx=(k.R||0)-(k.L||0);my=(k.D||0)-(k.U||0);sh=k.A;if(mx&&my){mx*=.707;my*=.707}if(mx||my){const l=Math.hypot(mx,my);a.ax=mx/l;a.ay=my/l}}
    a.x=cl(a.x+mx*sp(a)*dt,X0+4,X1-4);a.y=cl(a.y+my*sp(a)*dt,Y0+6,Y1-1);a.w=(mx||my)?a.w+dt:0;a.cd-=dt;
    const dx=ball.x-a.x,dy=ball.y-(a.y-3),dl=Math.hypot(dx,dy)||1;
    if(dl<12&&sh&&a.cd<=0){const v=a.bot?150+d*15:190;ball.vx=a.ax*v;ball.vy=a.ay*v;a.cd=.3;ball.last=a;SP.sfx('hit');pa.add(ball.x,ball.y,'#fff',6,50)}
    else if(dl<8){ball.x=a.x+dx/dl*8;ball.y=a.y-3+dy/dl*8;ball.vx=ball.vx*.4+(dx/dl*45+mx*sp(a))*.6;ball.vy=ball.vy*.4+(dy/dl*45+my*sp(a))*.6;ball.last=a}});
   const f=Math.pow(.35,dt);ball.vx*=f;ball.vy*=f;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
   if(ball.y<Y0+3){ball.y=Y0+3;ball.vy=Math.abs(ball.vy)*.8}if(ball.y>Y1-3){ball.y=Y1-3;ball.vy=-Math.abs(ball.vy)*.8}
   const ing=Math.abs(ball.y-GY)<GH/2;
   if(!ing){if(ball.x<X0+3){ball.x=X0+3;ball.vx=Math.abs(ball.vx)*.8}if(ball.x>X1-3){ball.x=X1-3;ball.vx=-Math.abs(ball.vx)*.8}}
   else if(ball.x<X0-3||ball.x>X1+3)goal(ball.x<X0?1:0);
   if(Math.hypot(ball.vx,ball.vy)>90&&R()<.5)pa.add(ball.x,ball.y,'#fff',1,10)}
  /* dessin */
  const sx=fr>0?rn(-2,2)|0:0;c.save();c.translate(sx,0);
  c.fillStyle='#1f1a3a';c.fillRect(-4,0,W+8,26);
  for(let i=0;i<82;i++){c.fillStyle=['#ff5470','#ffd166','#4dd4ff','#c77dff','#f8f8f8'][(i*7+(i%3?0:(tt*(fr>0?8:2)|0)))%5];c.fillRect(i*4,7+(i%3)*5-(fr>0&&i%2&&(tt*10|0)%2?2:0),3,4)}
  c.fillStyle='#237a3d';c.fillRect(-4,24,W+8,H-24);
  for(let i=0;i<10;i++){c.fillStyle=i%2?'#2e9b4f':'#35ad58';c.fillRect(X0+i*30.4|0,Y0,31,Y1-Y0)}
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1;c.strokeRect(X0+.5,Y0+.5,X1-X0,Y1-Y0);c.beginPath();c.moveTo(160.5,Y0);c.lineTo(160.5,Y1);c.stroke();c.beginPath();c.arc(160,GY,22,0,6.3);c.stroke();
  [0,1].forEach(t=>{const gx=t?X1:X0-8;c.fillStyle='rgba(255,255,255,.28)';c.fillRect(gx,GY-GH/2,8,GH);c.fillStyle=TC[1-t];c.fillRect(gx,GY-GH/2-2,8,2);c.fillRect(gx,GY+GH/2,8,2);c.fillRect(t?X1+6:X0-8,GY-GH/2,2,GH)});
  c.fillStyle='rgba(0,0,0,.3)';c.fillRect(ball.x-2,ball.y+1,5,2);
  ag.slice().sort((a,b)=>a.y-b.y).forEach(a=>{guy(c,a.x,a.y,a.col,a.ax,{walk:a.w});c.fillStyle=TC[a.t];c.fillRect(a.x-2|0,a.y-19|0,5,2);c.fillRect(a.x-1|0,a.y-17|0,3,1)});
  c.fillStyle='#fff';c.beginPath();c.arc(ball.x,ball.y-2,3,0,6.3);c.fill();c.fillStyle='#222';c.fillRect(ball.x-1|0,ball.y-3|0,2,2);
  pa.draw(c);
  if(fr>0)SP.text(c,msg,160,76,24,'#ffd166','center');
  c.restore();
  /* HUD équipes */
  c.fillStyle='rgba(0,0,20,.8)';c.fillRect(0,0,W,17);
  [0,1].forEach(t=>{let x=t?W-4:4;names(t).forEach(a=>{const s=a.name.slice(0,5),w=s.length*7+6;if(t)x-=w;c.fillStyle=a.col;c.fillRect(x,3,4,4);SP.text(c,s,x+6,1,7,a.col);if(!t)x+=w;else{}});c.fillStyle=TC[t];c.fillRect(t?W-4-30:4,11,30,2)});
  SP.text(c,sc[0]+' - '+sc[1],160,1,10,'#fff','center');SP.text(c,Math.floor(Math.max(0,T)/60)+':'+('0'+Math.ceil(Math.max(0,T))%60).slice(-2),160,11,6,'#ffd166','center');
  return T<=0});
 if(!SP.alive)return;
 const w=sc[0]>sc[1]?0:sc[1]>sc[0]?1:-1;if(w>=0)names(w).forEach(a=>pts(a.p,200));
 await fin(c,w<0?'MATCH NUL':(w?'ROUGES':'BLEUS')+' GAGNENT',[[TC[0],'BLEUS '+sc[0]],[TC[1],'ROUGES '+sc[1]]].concat(ps.slice().sort((a,b)=>b.g.pts-a.g.pts).map(p=>[p.col,p.name+' '+p.g.pts])))}});

/* ================= 2. BOULES DE NEIGE ================= */
SP.add({id:'snow',icon:'❄️',name:'Bataille de neige',desc:'A = lancer · B = faire des boules · abris',color:'#6ec6ff',run:async()=>{
 const d=SP.diff,c=SP.canvas(W,H),ps=SP.players(),pa=Parts(),X0=6,X1=314,Y0=26,Y1=174;
 const E=ps.slice(),walls=[],balls=[],SS=[0,115,145,180][d],HR=[0,9,7,6][d],RG=[0,1.1,.7,.45][d];let T=90,tt=0;
 if(ps.length<2)for(let i=0;i<2;i++)E.push({name:'BOT',col:['#9aa7b5','#b59a9a'][i],bot:1,id:'b'+i});
 const spawn=i=>{const a=i/E.length*6.283-1.57;return{x:160+Math.cos(a)*135,y:100+Math.sin(a)*62}};
 E.forEach((e,i)=>{const s=spawn(i);e.g=Object.assign(e.g||{pts:0},{x:s.x,y:s.y,sx:s.x,sy:s.y,hp:3,dx:i%2?-1:1,dy:0,ammo:5,cd:0,dead:0,inv:1,wk:0,tm:0,mx:0,my:0})});
 for(let k=0;k<80&&walls.length<[0,4,7,10][d];k++){const w={x:rn(40,270)|0,y:rn(36,150)|0,w:(R()<.5?rn(14,36):10)|0,h:(R()<.5?10:rn(14,30))|0};
  if(E.some(e=>w.x-26<e.g.sx&&e.g.sx<w.x+w.w+26&&w.y-26<e.g.sy&&e.g.sy<w.y+w.h+26)||walls.some(o=>w.x-8<o.x+o.w&&o.x-8<w.x+w.w&&w.y-8<o.y+o.h&&o.y-8<w.y+w.h))continue;walls.push(w)}
 const blocked=(x,y)=>walls.some(w=>x+3>w.x&&x-3<w.x+w.w&&y+1>w.y&&y-1<w.y+w.h);
 const flakes=[];for(let i=0;i<50;i++)flakes.push({x:rn(0,W),y:rn(0,H),s:rn(10,40)});
 const dots=[];for(let i=0;i<70;i++)dots.push([rn(0,W)|0,rn(30,H)|0]);
 function toss(e,ax,ay){const g=e.g;if(g.dead||g.ammo<1||g.cd>0)return;const l=Math.hypot(ax,ay)||1;balls.push({x:g.x,y:g.y,vx:ax/l*SS,vy:ay/l*SS,l:1.4,o:e});g.ammo--;g.cd=.35;SP.sfx('jump')}
 const K=keys((p,k)=>{if(k=='A'&&p.g)toss(p,p.g.dx,p.g.dy)});
 SP.music('chill');SP.pad('pad');
 await SP.loop(dt=>{tt+=dt;T-=dt;pa.step(dt);
  E.forEach(e=>{const g=e.g;g.cd-=dt;g.inv-=dt;
   if(g.dead>0){g.dead-=dt;if(g.dead<=0){g.x=g.sx;g.y=g.sy;g.hp=3;g.ammo=5;g.inv=1.8;g.dead=0}return}
   let mx=0,my=0,bh=0;
   if(e.bot){g.tm-=dt;if(g.tm<=0){g.tm=rn(.5,1.2);g.mx=(R()*3|0)-1;g.my=(R()*3|0)-1;let b=null,bd=1e9;E.forEach(o=>{if(o!==e&&!o.g.dead){const q=Math.hypot(o.g.x-g.x,o.g.y-g.y);if(q<bd){bd=q;b=o}}});
     if(b&&bd<140){const a=Math.atan2(b.g.y-g.y,b.g.x-g.x)+rn(-1,1)*[0,.5,.3,.15][d];g.dx=Math.cos(a);g.dy=Math.sin(a);toss(e,g.dx,g.dy)}}mx=g.mx;my=g.my}
   else{const k=kk(K,e);mx=(k.R||0)-(k.L||0);my=(k.D||0)-(k.U||0);bh=k.B}
   if(mx&&my){mx*=.707;my*=.707}
   if(mx||my){if(!e.bot){const l=Math.hypot(mx,my);g.dx=mx/l;g.dy=my/l}const nx=g.x+mx*58*dt,ny=g.y+my*58*dt;if(!blocked(nx,g.y)&&nx>X0&&nx<X1)g.x=nx;if(!blocked(g.x,ny)&&ny>Y0+6&&ny<Y1)g.y=ny;g.wk+=dt}else g.wk=0;
   g.ammo=Math.min(5,g.ammo+RG*dt*(bh&&!mx&&!my?3.5:1))});
  for(let i=balls.length-1;i>=0;i--){const b=balls[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;let gone=b.l<=0||b.x<X0||b.x>X1||b.y<Y0||b.y>Y1;
   if(!gone&&walls.some(w=>b.x>w.x&&b.x<w.x+w.w&&b.y>w.y&&b.y<w.y+w.h)){gone=1;pa.add(b.x,b.y-6,'#fff',6,40)}
   if(!gone){const t=E.find(e=>e!==b.o&&!e.g.dead&&e.g.inv<=0&&Math.hypot(e.g.x-b.x,e.g.y-b.y)<HR);
    if(t){gone=1;t.g.hp--;t.g.inv=.4;pa.add(t.g.x,t.g.y-7,'#fff',12,60);SP.sfx('hit');if(!b.o.bot)pts(b.o,100);
     if(t.g.hp<=0){t.g.dead=2.5;pa.add(t.g.x,t.g.y-7,t.col,25,90);SP.sfx('bad');if(!b.o.bot)pts(b.o,100)}}}
   if(gone)balls.splice(i,1)}
  flakes.forEach(f=>{f.y+=f.s*dt;f.x+=Math.sin(tt+f.s)*8*dt;if(f.y>H){f.y=0;f.x=rn(0,W)}});
  /* dessin */
  c.fillStyle=lg(c,0,34,'#8fd0ff','#dff2ff');c.fillRect(0,0,W,34);
  for(let i=0;i<9;i++){const x=((i*44-tt*3)%396+396)%396-30;c.fillStyle='#2d6a4f';c.beginPath();c.moveTo(x,34);c.lineTo(x+14,12);c.lineTo(x+28,34);c.fill();c.fillStyle='#fff';c.fillRect(x+10,12,8,4)}
  c.fillStyle='#e9f3ff';c.fillRect(0,30,W,H-30);c.fillStyle='#cfe3f7';dots.forEach(q=>c.fillRect(q[0],q[1],3,1));
  c.strokeStyle='#9fc4e8';c.strokeRect(X0-3.5,Y0-3.5,X1-X0+7,Y1-Y0+7);
  const it=walls.map(w=>({y:w.y+w.h,f:()=>{c.fillStyle='#8ecbf5';c.fillRect(w.x,w.y+w.h-6,w.w,6);c.fillStyle='#f4fbff';c.fillRect(w.x,w.y-6,w.w,w.h);c.fillStyle='#b5e0ff';c.fillRect(w.x,w.y-6,w.w,1);c.fillRect(w.x,w.y+w.h-7,w.w,1)}}));
  E.forEach(e=>{const g=e.g;if(g.dead>0||(g.inv>0&&(tt*12|0)%2))return;it.push({y:g.y,f:()=>{guy(c,g.x,g.y,e.col,g.dx,{walk:g.wk,hat:'#fff'});for(let i=0;i<g.hp;i++){c.fillStyle='#ff4f7b';c.fillRect(g.x-6+i*4|0,g.y-21|0,3,3)}for(let i=0;i<Math.floor(g.ammo);i++){c.fillStyle='#fff';c.fillRect(g.x-6+i*3|0,g.y-25|0,2,2)}c.fillStyle='rgba(0,0,0,.35)';c.fillRect(g.x+g.dx*10-1|0,g.y+g.dy*10-2|0,3,2)}})});
  balls.forEach(b=>it.push({y:b.y,f:()=>{c.fillStyle='rgba(0,0,0,.2)';c.fillRect(b.x-2|0,b.y|0,4,2);c.fillStyle='#fff';c.fillRect(b.x-2|0,b.y-8|0,4,4);c.fillStyle='#cfe3f7';c.fillRect(b.x|0,b.y-6|0,2,2)}}));
  it.sort((a,b)=>a.y-b.y).forEach(o=>o.f());pa.draw(c);
  c.fillStyle='#fff';flakes.forEach(f=>c.fillRect(f.x|0,f.y|0,f.s>25?2:1,f.s>25?2:1));
  hud(c,ps,p=>p.g.pts);SP.text(c,''+Math.ceil(T),160,19,8,'#2a4a7a','center');
  return T<=0});
 if(!SP.alive)return;const best=Math.max.apply(null,ps.map(p=>p.g.pts));ps.forEach(p=>{if(p.g.pts==best&&best>0)pts(p,200)});
 const o=ps.slice().sort((a,b)=>b.g.pts-a.g.pts);await fin(c,'FIN DE LA BATAILLE',o.map((p,i)=>[p.col,(i+1)+'. '+p.name+'  '+p.g.pts]))}});

/* ================= 3. CHASSE AUX FANTOMES ================= */
SP.add({id:'ghost',icon:'👻',name:'Chasse aux fantômes',desc:'Lampe torche · attrape · fuis le géant',color:'#8a5cff',run:async()=>{
 const d=SP.diff,c=SP.canvas(W,H),ps=SP.players(),K=keys(),pa=Parts(),TW=21,TH=11,T=14,ox=13,oy=20,g=[];
 for(let y=0;y<TH;y++)g.push(Array(TW).fill(1));
 {const vis={'0,0':1},st=[[0,0]];g[1][1]=0;
  while(st.length){const cx=st[st.length-1][0],cy=st[st.length-1][1],nb=[[1,0],[-1,0],[0,1],[0,-1]].filter(o=>{const x=cx+o[0],y=cy+o[1];return x>=0&&y>=0&&x<10&&y<5&&!vis[x+','+y]});
   if(!nb.length){st.pop();continue}const o=nb[R()*nb.length|0];g[2*cy+1+o[1]][2*cx+1+o[0]]=0;g[2*(cy+o[1])+1][2*(cx+o[0])+1]=0;vis[(cx+o[0])+','+(cy+o[1])]=1;st.push([cx+o[0],cy+o[1]])}
  for(let i=0;i<16;i++){const x=1+R()*19|0,y=1+R()*9|0;if((x+y)%2==1)g[y][x]=0}}
 const free=(tx,ty)=>tx>=0&&ty>=0&&tx<TW&&ty<TH&&!g[ty][tx];
 const blk=(x,y,r)=>[[-r,-r],[r,-r],[-r,r],[r,r]].some(o=>!free(Math.floor((x+o[0])/T),Math.floor((y+o[1])/T)));
 const mz=document.createElement('canvas');mz.width=W;mz.height=H;const m=mz.getContext('2d');m.fillStyle='#0b0a1e';m.fillRect(0,0,W,H);
 for(let y=0;y<TH;y++)for(let x=0;x<TW;x++){const X=ox+x*T,Y=oy+y*T;if(g[y][x]){m.fillStyle='#3a3a7a';m.fillRect(X,Y,T,T);m.fillStyle='#4c4c96';m.fillRect(X,Y,T,2);m.fillStyle='#2a2a5a';m.fillRect(X,Y+T-2,T,2);m.fillRect(X+(y%2?3:8),Y+2,1,T-4)}else{m.fillStyle=(x+y)%2?'#1a1838':'#1d1b3d';m.fillRect(X,Y,T,T)}}
 const dk=document.createElement('canvas');dk.width=W;dk.height=H;const dx=dk.getContext('2d');
 const LR=[0,86,68,54][d],ST=[[1,1],[19,9],[19,1],[1,9],[9,5],[11,5],[5,3],[15,7]],ptr=(x,y)=>({x:(x+.5)*T,y:(y+.5)*T});
 ps.forEach((p,i)=>{const s=ptr(ST[i][0],ST[i][1]);p.g={pts:0,x:s.x,y:s.y,dx:1,dy:0,st:0,inv:0,wk:0}});
 const mk=(tx,ty,sp)=>{const s=ptr(tx,ty);return{x:s.x,y:s.y,tx:tx,ty:ty,nx:tx,ny:ty,px:-1,py:-1,sp:sp,t:0,ph:rn(0,6)}};
 const nbs=e=>{let l=[[1,0],[-1,0],[0,1],[0,-1]].map(o=>[e.tx+o[0],e.ty+o[1]]).filter(o=>free(o[0],o[1]));const f=l.filter(o=>!(o[0]==e.px&&o[1]==e.py));return f.length?f:l};
 function walk(e,dt,pick){let mv=e.sp*dt;while(mv>0){if(e.nx==e.tx&&e.ny==e.ty){const o=pick(e);e.nx=o[0];e.ny=o[1];if(e.nx==e.tx&&e.ny==e.ty)break}
  const p=ptr(e.nx,e.ny),ddx=p.x-e.x,ddy=p.y-e.y,dd=Math.hypot(ddx,ddy);if(dd<=mv){e.x=p.x;e.y=p.y;mv-=dd;e.px=e.tx;e.py=e.ty;e.tx=e.nx;e.ty=e.ny}else{e.x+=ddx/dd*mv;e.y+=ddy/dd*mv;mv=0}}}
 const rnd=e=>{const l=nbs(e);return l[R()*l.length|0]};
 const rtile=()=>[1+2*(R()*10|0),1+2*(R()*5|0)];
 const gh=[];for(let i=0;i<Math.min(9,4+ps.length);i++){const t=rtile();gh.push(mk(t[0],t[1],22+d*6))}
 const big=mk(9,5,[0,24,32,40][d]);big.t=0;let T0=100,tt=0,warn=0,shake=0;
 const chase=e=>{if(R()>[0,.5,.8,1][d])return rnd(e);let b=null,bd=1e9;ps.forEach(p=>{if(p.g.st<=0){const q=Math.hypot(p.g.x-e.x,p.g.y-e.y);if(q<bd){bd=q;b=p}}});if(!b)return rnd(e);
  const l=nbs(e);l.sort((a,c2)=>Math.hypot(ptr(a[0],a[1]).x-b.g.x,ptr(a[0],a[1]).y-b.g.y)-Math.hypot(ptr(c2[0],c2[1]).x-b.g.x,ptr(c2[0],c2[1]).y-b.g.y));return l[0]};
 const spr=(x,y,col,s,t)=>{c.save();c.translate(Math.round(x),Math.round(y+Math.sin(t*4)*1.5));c.scale(s,s);c.fillStyle=col;c.fillRect(-4,-9,9,7);c.fillRect(-3,-11,7,2);for(let i=0;i<3;i++)c.fillRect(-4+i*3+(t*6%2<1?0:1)-0,-2,3,2+(i%2));
  c.fillStyle='#fff';c.fillRect(-3,-8,3,3);c.fillRect(1,-8,3,3);c.fillStyle='#103';c.fillRect(-2,-7,2,2);c.fillRect(2,-7,2,2);c.restore()};
 SP.music('boss');SP.pad('pad');
 await SP.loop(dt=>{tt+=dt;T0-=dt;pa.step(dt);shake-=dt;
  ps.forEach(p=>{const q=p.g;q.st-=dt;q.inv-=dt;if(q.st>0)return;const k=kk(K,p);let mx=(k.R||0)-(k.L||0),my=(k.D||0)-(k.U||0);if(mx&&my){mx*=.707;my*=.707}
   if(mx||my){const l=Math.hypot(mx,my);q.dx=mx/l;q.dy=my/l;q.wk+=dt;const nx=q.x+mx*54*dt,ny=q.y+my*54*dt;if(!blk(nx,q.y,4))q.x=nx;if(!blk(q.x,ny,4))q.y=ny}else q.wk=0});
  gh.forEach(e=>{if(e.t>0){e.t-=dt;if(e.t<=0){let tr,k=0;do{tr=rtile();k++}while(k<20&&ps.some(p=>Math.hypot(p.g.x-ptr(tr[0],tr[1]).x,p.g.y-ptr(tr[0],tr[1]).y)<60));const s=ptr(tr[0],tr[1]);e.x=s.x;e.y=s.y;e.tx=e.nx=tr[0];e.ty=e.ny=tr[1]}return}
   walk(e,dt,rnd);ps.forEach(p=>{if(p.g.st<=0&&Math.hypot(p.g.x-e.x,p.g.y-e.y)<8){e.t=2.5;pts(p,100);SP.sfx('coin');pa.add(e.x+ox,e.y+oy-5,'#aff',16,70)}})});
  walk(big,dt,chase);let near=1e9;
  ps.forEach(p=>{const q=p.g,dd=Math.hypot(q.x-big.x,q.y-big.y);near=Math.min(near,dd);if(dd<10&&q.st<=0&&q.inv<=0){q.st=1.8;q.inv=3.8;pts(p,-50);SP.sfx('bad');shake=.3;pa.add(q.x+ox,q.y+oy-5,'#f44',20,80)}});
  warn-=dt;if(near<70&&warn<=0){SP.sfx('tick');warn=near<40?.25:.6}
  /* dessin */
  c.save();if(shake>0)c.translate(rn(-2,2)|0,rn(-2,2)|0);c.drawImage(mz,0,0);
  const it=[];gh.forEach(e=>{if(e.t<=0)it.push({y:e.y,f:()=>spr(e.x+ox,e.y+oy,'rgba(200,255,255,.9)',1,tt+e.ph)})});
  it.push({y:big.y,f:()=>spr(big.x+ox,big.y+oy,'#d8a0c8',1.9,tt)});
  ps.forEach(p=>{const q=p.g;if(q.inv>0&&(tt*14|0)%2)return;it.push({y:q.y,f:()=>guy(c,q.x+ox,q.y+oy+4,p.col,q.dx,{walk:q.wk,hat:q.st>0?'#f44':null})})});
  it.sort((a,b)=>a.y-b.y).forEach(o=>o.f());pa.draw(c);
  dx.globalCompositeOperation='source-over';dx.fillStyle='rgba(2,0,12,.95)';dx.fillRect(0,0,W,H);dx.globalCompositeOperation='destination-out';
  ps.forEach(p=>{const q=p.g,a=Math.atan2(q.dy,q.dx),r=LR*(1+.03*Math.sin(tt*40+q.x)),x=q.x+ox,y=q.y+oy-4;
   let gr=dx.createRadialGradient(x,y,2,x,y,r);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.7,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');
   dx.fillStyle=gr;dx.beginPath();dx.moveTo(x,y);dx.arc(x,y,r,a-.5,a+.5);dx.closePath();dx.fill();
   gr=dx.createRadialGradient(x,y,2,x,y,22);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');dx.fillStyle=gr;dx.beginPath();dx.arc(x,y,22,0,6.3);dx.fill()});
  dx.globalCompositeOperation='source-over';c.drawImage(dk,0,0);
  c.fillStyle='#ff2a2a';c.fillRect(big.x+ox-6|0,big.y+oy-16|0,4,3);c.fillRect(big.x+ox+3|0,big.y+oy-16|0,4,3);
  ps.forEach(p=>{c.fillStyle=p.col;c.fillRect(p.g.x+ox-1|0,p.g.y+oy-20|0,3,3)});
  c.restore();hud(c,ps,p=>p.g.pts);SP.text(c,''+Math.ceil(T0),160,19,8,'#8a8ad0','center');
  return T0<=0});
 if(!SP.alive)return;const best=Math.max.apply(null,ps.map(p=>p.g.pts));ps.forEach(p=>{if(p.g.pts==best&&best>0)pts(p,200)});
 await fin(c,'LES FANTÔMES SE SAUVENT',ps.slice().sort((a,b)=>b.g.pts-a.g.pts).map((p,i)=>[p.col,(i+1)+'. '+p.name+'  '+p.g.pts]))}});

/* ================= 4. TOUR INFINIE ================= */
SP.add({id:'tower',icon:'🏗️',name:'Tour infinie',desc:'A au bon moment · la plus haute tour gagne',color:'#ffb347',run:async()=>{
 const d=SP.diff,c=SP.canvas(W,H),ps=SP.players(),pa=Parts(),n=ps.length,cw=Math.min(100,(W-8)/n|0),ox=(W-cw*n)/2|0,BH=6,GD=172,bw0=cw*[0,.7,.6,.5][d],tol=[0,3.5,2.5,1.5][d];
 let T=150,tt=0;ps.forEach(p=>p.g={pts:0,h:0,alive:1,bl:[{x:(cw-bw0)/2,w:bw0}],x:0,dir:1,cam:0,fall:[],pf:0});
 const top=q=>q.bl[q.bl.length-1],bd=[];for(let i=0;i<16;i++)bd.push({x:i*24,w:12+R()*14|0,h:24+R()*50|0,l:i%2});
 const blkD=(x,y,w,col,k)=>{x=Math.round(x);w=Math.round(w);c.fillStyle=col;c.fillRect(x,y,w,BH-1);c.fillStyle='rgba(255,255,255,.4)';c.fillRect(x,y,w,1);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x,y+BH-2,w,1);if(k%2){c.fillStyle='rgba(255,255,255,.1)';c.fillRect(x,y+1,w,BH-3)}};
 keys((p,k)=>{const q=p.g;if(k!='A'||!q||!q.alive||T<=0)return;const t=top(q),dx=Math.abs(q.x-t.x),yy=GD-(q.bl.length+1)*BH,sx=ox+ps.indexOf(p)*cw+q.x+t.w/2,sy=yy+q.cam;let x=q.x,w=t.w;
  if(dx<=tol){x=t.x;q.pf++;pts(p,10+q.pf*5);SP.sfx('coin');pa.add(sx,sy,'#fff',14,70);pa.add(sx,sy,p.col,10,70)}
  else{const ov=w-dx;if(ov<2){q.alive=0;q.fall.push({x:q.x,y:yy,w:w,vy:0});SP.sfx('lose');pa.add(sx,sy,'#ff5470',25,90);return}
   q.fall.push({x:q.x<t.x?q.x:t.x+w,y:yy,w:dx,vy:0});x=Math.max(q.x,t.x);w=ov;q.pf=0;pts(p,10);SP.sfx('jump')}
  q.bl.push({x:x,w:w});q.h++;q.x=Math.min(q.x,cw-w)});
 SP.music('chill');SP.pad('big',{label:'POSER !'});
 await SP.loop(dt=>{tt+=dt;T-=dt;pa.step(dt);
  ps.forEach(p=>{const q=p.g,w=top(q).w;q.cam+=(Math.max(0,(q.bl.length+1)*BH-96)-q.cam)*Math.min(1,dt*5);
   q.fall.forEach(f=>{f.vy+=300*dt;f.y+=f.vy*dt});q.fall=q.fall.filter(f=>f.y+q.cam<200);
   if(!q.alive)return;q.x+=q.dir*cw*Math.min(3.4,(.7+.05*q.h))*[0,.75,1,1.35][d]*dt;if(q.x<0){q.x=0;q.dir=1}if(q.x>cw-w){q.x=cw-w;q.dir=-1}});
  c.fillStyle=lg(c,0,H,'#14123e','#7a3fa0');c.fillRect(0,0,W,H);c.fillStyle='#fff';for(let i=0;i<30;i++)c.fillRect((i*37)%W,(i*53)%90,1,1);c.fillStyle='#ffe9a8';c.beginPath();c.arc(40,40,10,0,6.3);c.fill();
  [0,1].forEach(l=>bd.forEach(b=>{if(b.l!=l)return;const x=((b.x-tt*(l?6:2.5))%384+384)%384-40;c.fillStyle=l?'#241c5c':'#33287a';c.fillRect(x,GD-b.h*(l?1.3:.9),b.w,200);if(l){c.fillStyle='#ffd166';for(let k=0;k<b.h/10;k++)c.fillRect(x+3+(k%2)*5,GD-b.h*1.3+4+k*9,2,2)}}));
  ps.forEach((p,i)=>{const q=p.g,cx=ox+i*cw;c.fillStyle='rgba(8,6,36,.6)';c.fillRect(cx,18,cw-2,H-18);c.save();c.beginPath();c.rect(cx,18,cw-2,H-18);c.clip();c.translate(cx,0);
   c.fillStyle='#4a3366';c.fillRect(0,GD+q.cam,cw,30);c.fillStyle='#6a4a8c';c.fillRect(0,GD+q.cam,cw,2);
   q.bl.forEach((b,k)=>{const y=GD-(k+1)*BH+q.cam;if(y>14&&y<H)blkD(b.x,y,b.w,p.col,k)});
   if(q.alive)blkD(q.x,GD-(q.bl.length+1)*BH+q.cam,top(q).w,p.col,q.bl.length);
   q.fall.forEach(f=>blkD(f.x,f.y+q.cam,f.w,'#8a8aa8',0));c.restore();
   SP.text(c,'x'+q.h,cx+(cw-2)/2,20,8,q.alive?p.col:'#777','center');if(!q.alive)SP.text(c,'FIN',cx+(cw-2)/2,100,8,'#ff5470','center')});
  pa.draw(c);hud(c,ps,p=>p.g.pts);SP.text(c,''+Math.ceil(T),W-4,19,8,'#ffd166','right');
  return T<=0||ps.every(p=>!p.g.alive)});
 if(!SP.alive)return;const o=ps.slice().sort((a,b)=>b.g.h-a.g.h||b.g.pts-a.g.pts);o.forEach(p=>{if(p.g.h==o[0].g.h&&p.g.h>0)pts(p,200)});
 await fin(c,'TOUR LA PLUS HAUTE',o.map((p,i)=>[p.col,(i+1)+'. '+p.name+'  '+p.g.h+' ETAGES']))}});

/* ================= 5. DUEL WESTERN ================= */
SP.add({id:'duel',icon:'🤠',name:'Duel Western',desc:'Attends « FEU ! » · tire le plus vite',color:'#ff9f43',run:async()=>{
 const d=SP.diff,c=SP.canvas(W,H),ps=SP.players(),pa=Parts(),n=ps.length,L=Math.max(1,4-d-(n>4?1:0)+(n<=3?1:0));
 const P=ps.slice();ps.forEach(p=>p.g={pts:0,lives:L,out:0,pr:0,early:0});
 if(n<2)P.push({id:'bot',name:'BANDIT',col:'#b8a58c',bot:1,g:{pts:0,lives:L+1,out:0,pr:0,early:0}});
 let ph=0,clk=0,sigAt=0,bird=-1,res=null,flash=0,shake=0,tt=0,rt=0;const alive=()=>P.filter(q=>!q.g.out);
 keys((p,k)=>{if(k!='A'||!p.g||p.g.out)return;if(ph==0){if(!p.g.early){p.g.early=1;SP.sfx('bad')}}else if(ph==1&&!p.g.pr&&!p.g.early){p.g.pr=Math.max(.001,clk-sigAt);SP.sfx('hit')}});
 const draw=()=>{c.save();if(shake>0){c.translate(rn(-2,2)|0,0);shake-=1/60}
  c.fillStyle=lg(c,0,112,'#2b1b4e','#ff8a4c');c.fillRect(0,0,W,112);
  c.fillStyle='rgba(255,236,170,.3)';c.beginPath();c.arc(230,84,36,0,6.3);c.fill();c.fillStyle='#ffd27a';c.beginPath();c.arc(230,84,24,0,6.3);c.fill();
  [[.6,'rgba(255,200,170,.35)',24],[1.4,'rgba(255,170,150,.3)',48]].forEach(l=>{for(let i=0;i<3;i++){const x=((i*140+tt*l[0]*8)%460)-60;c.fillStyle=l[1];c.fillRect(x,l[2],44,5);c.fillRect(x+8,l[2]-4,28,4)}});
  [['#6b2f5a',[[0,112],[40,80],[80,100],[130,70],[190,104],[250,84],[320,100],[320,112]]],['#42203f',[[0,112],[30,96],[70,106],[110,92],[170,110],[240,98],[290,108],[320,96],[320,112]]]].forEach(m=>{c.fillStyle=m[0];c.beginPath();m[1].forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.fill()});
  c.fillStyle=lg(c,112,180,'#c58a4a','#7a4a28');c.fillRect(0,112,W,68);c.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<14;i++)c.fillRect((i*47)%W,120+(i*13)%56,16,1);
  [26,296].forEach(x=>{c.fillStyle='#2f7a3a';c.fillRect(x,92,7,34);c.fillRect(x-7,100,4,14);c.fillRect(x-7,112,11,3);c.fillRect(x+10,96,4,12);c.fillRect(x+6,106,8,3);c.fillStyle='#46a050';c.fillRect(x+1,92,2,34)});
  const tw=((tt*38)%400)-40;c.strokeStyle='#8a5a2a';c.beginPath();c.arc(tw,168+Math.sin(tt*9)*2,5,0,6.3);c.stroke();c.beginPath();c.arc(tw,168+Math.sin(tt*9)*2,2,0,6.3);c.stroke();
  if(bird>=0){const y=36+Math.sin(bird/20)*4,f=(bird/9|0)%2;c.fillStyle='#111';c.fillRect(bird,y,6,2);c.fillRect(bird-4,y-(f?3:0),4,2);c.fillRect(bird+6,y-(f?3:0),4,2)}
  const m=P.length,sw=W/m;
  P.forEach((q,i)=>{const x=(i+.5)*sw,y=148,dir=x<160?1:-1;c.save();c.translate(x,y);
   if(q.g.out){c.rotate(1.57*-dir);c.scale(2,2);guy(c,0,0,q.col,dir,{hat:'#6b3b1c'})}else{c.scale(2,2);guy(c,0,0,q.col,dir,{hat:'#6b3b1c'})}c.restore();
   SP.text(c,q.name.slice(0,Math.max(2,sw/7|0)),x,152,7,q.col,'center');
   for(let k=0;k<q.g.lives;k++){c.fillStyle='#ff4f7b';c.fillRect(x-q.g.lives*3+k*6|0,164,4,4)}
   if(q.g.early&&ph<2)SP.text(c,'!',x,110,10,'#ff5470','center');
   if(res){SP.text(c,res.txt[i],x,172,6,res.win===q?'#ffd166':(q.g.out?'#ff5470':'#fff'),'center');if(res.win===q)SP.text(c,'GAGNE',x,106,7,'#ffd166','center')}});
  if(res&&res.win&&rt<.3){const wi=P.indexOf(res.win),lo=P.findIndex(q=>res.txt[P.indexOf(q)]&&q!==res.win&&(q.g.early||!q.g.pr||q.g.out)),tx=(lo<0?(wi?0:m-1):lo+.5)*sw;c.fillStyle='#fff7a0';c.fillRect(Math.min((wi+.5)*sw,tx),132,Math.abs(tx-(wi+.5)*sw),2);c.fillRect((wi+.5)*sw+(wi<m/2?10:-14),128,6,6)}
  if(ph==0)SP.text(c,res?'':'ATTENDS...',160,28,10,'#fff','center');
  if(ph==1){if(flash>0){c.fillStyle='rgba(255,255,255,.65)';c.fillRect(0,0,W,H)}SP.text(c,'FEU !',160+rn(-1,1),48,32,'#ff2d2d','center')}
  pa.draw(c);c.restore();hud(c,P.filter(q=>!q.bot),q=>q.g.pts)};
 SP.pad('big',{label:'FEU !'});
 while(SP.alive&&alive().length>1){
  const A=alive();A.forEach(q=>{q.g.pr=0;q.g.early=0});ph=0;clk=0;res=null;sigAt=rn(2.2,d==3?7:5.5);
  const fakes=[];for(let i=0;i<[0,0,1,2][d];i++)fakes.push(rn(.9,Math.max(1,sigAt-.8)));fakes.sort((a,b)=>a-b);
  const react=[0,.5,.38,.28][d]+rn(-.04,.1);SP.music(null);
  await SP.loop(dt=>{clk+=dt;tt+=dt;flash-=dt;
   if(ph==0){while(fakes.length&&clk>=fakes[0]){fakes.shift();bird=0;SP.sfx('tick')}if(clk>=sigAt){ph=1;flash=.15;SP.sfx('go');SP.sfx('power')}}
   else{A.forEach(q=>{if(q.bot&&!q.g.pr&&clk-sigAt>=react)q.g.pr=react});if(A.every(q=>q.g.pr||q.g.early)||clk-sigAt>1.7)return true}
   if(bird>=0){bird+=dt*220;if(bird>340)bird=-1}draw();return false});
  if(!SP.alive)return;bird=-1;
  const V=A.filter(q=>q.g.pr&&!q.g.early).sort((a,b)=>a.g.pr-b.g.pr);let lose=A.filter(q=>q.g.early||!q.g.pr);if(!lose.length&&V.length>1)lose=[V[V.length-1]];if(lose.length>=A.length)lose=[];
  const win=V[0]&&lose.indexOf(V[0])<0?V[0]:null;
  lose.forEach(q=>{q.g.lives--;if(q.g.lives<=0){q.g.out=1;if(!q.bot)SP.pad('wait',{text:'💀 Éliminé !<br>Regarde la fin'},q)}});
  if(win&&!win.bot)pts(win,100);
  res={win:win,txt:P.map(q=>A.indexOf(q)<0?'':q.g.early?'TRICHE !':!q.g.pr?'TROP LENT':Math.round(q.g.pr*1000)+' ms')};
  ph=2;rt=0;shake=.3;SP.sfx(win?'explode':'bad');if(lose.some(q=>!q.bot))SP.sfx('lose');
  if(win)pa.add((P.indexOf(win)+.5)*W/P.length,130,'#ffd166',20,80);
  SP.music('chill');await SP.loop(dt=>{rt+=dt;tt+=dt;pa.step(dt);draw();return rt>3.2});SP.music(null)}
 if(!SP.alive)return;const ch=alive()[0];if(ch&&!ch.bot)pts(ch,300);ph=3;res=null;
 await fin(c,ch&&ch.bot?'LE BANDIT GAGNE':'CHAMPION',(ch?[[ch.col,'★ '+ch.name+' ★']]:[]).concat(P.filter(q=>q!==ch&&!q.bot).sort((a,b)=>b.g.pts-a.g.pts).map(q=>[q.col,q.name+'  '+q.g.pts])))}});
})();
