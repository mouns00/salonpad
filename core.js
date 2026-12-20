/* SalonPad core. Compatible vieux Chrome (TV LG webOS) : pas de ?. ni ??, pas de roundRect.
API pour les jeux (fichiers games/*.js) :
  SP.add({id,icon,name,desc,color,run:async()=>{...}})   enregistre un jeu
  SP.players()            joueurs [{id,name,col,score,...}]
  SP.pad(mode,opts,p)     manette du tel (tous ou p) : 'pad' (croix + A/B ; 'pad4' = croix + A B C D, D arrive comme 'E1'/'E0' ; opts.labels {A:'FRAPPE',...}, appui/relâche : 'U1','U0','D1','D0','L1','L0','R1','R0','A1','A0','B1','B0')
                          'choice' {labels:[..]} (envoie l'index 0..n-1) ; 'big' {label} (envoie 'A1'/'A0') ; 'wait' {text}
  SP.input(fn(p,v))       reçoit les entrées
  SP.score(p,n)           ajoute des points (affichés sur le tel)
  SP.sfx(nom)             tick go ok bad jump hit coin win lose select power explode
  SP.music(nom|null)      menu action quiz boss chill
  SP.diff                 difficulté 1,2,3
  SP.alive                false si on revient au menu : les jeux doivent s'arrêter
  SP.sleep(ms)  SP.loop(fn(dt)->true pour finir) (promesse)  SP.every(ms,fn) (auto-nettoyé)
  SP.screen(html)         contenu HTML plein écran ; SP.canvas(w=320,h=180) -> ctx pixel art mis à l'échelle
  SP.text(ctx,s,x,y,size=8,col='#fff',align='left')   texte pixel
  SP.questions(type,n)    type 'quiz' | 'vf' : questions aléatoires selon SP.diff, sans répétition
*/
var SP=(function(){
const BROKER='wss://broker.emqx.io:8084/mqtt',ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'}]};
const COL=['#ff4f7b','#4dd4ff','#ffd166','#5cf28a','#c77dff','#ff9f43','#f8f8f8','#00e0c6'];
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[<>&"]/g,'').slice(0,12);
const room=new URLSearchParams(location.search).get('room');
function mq(sub,onMsg,onOk){const m=mqtt.connect(BROKER,{reconnectPeriod:2000});m.on('connect',()=>m.subscribe(sub,onOk));m.on('message',(t,b)=>{try{onMsg(JSON.parse(b))}catch(e){}});return (t,o)=>m.publish(t,JSON.stringify(o))}
const gather=pc=>new Promise(r=>{if(pc.iceGatheringState=='complete')return r();pc.onicegatheringstatechange=()=>pc.iceGatheringState=='complete'&&r();setTimeout(r,2000)});

/* ---------- AUDIO (chiptune) ---------- */
let AC,noise,mus=null,musT=null;
function audio(){if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();noise=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}AC.resume()}
function tone(f,d,ty,v,t,f2){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),s=t||AC.currentTime;o.type=ty||'square';o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(v||.08,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g).connect(AC.destination);o.start(s);o.stop(s+d+.02)}
function hiss(d,v,t,hp){if(!AC)return;const n=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter(),s=t||AC.currentTime;n.buffer=noise;f.type='highpass';f.frequency.value=hp||1000;g.gain.setValueAtTime(v||.1,s);g.gain.exponentialRampToValueAtTime(.001,s+d);n.connect(f).connect(g).connect(AC.destination);n.start(s);n.stop(s+d)}
const SFX={tick:()=>tone(880,.06),go:()=>tone(440,.35,'square',.1,0,1760),select:()=>tone(1200,.05,'square',.06),
 ok:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.12,'square',.07,AC.currentTime+i*.06)),bad:()=>tone(300,.4,'sawtooth',.08,0,60),
 jump:()=>tone(300,.18,'square',.06,0,900),hit:()=>{hiss(.12,.25,0,300);tone(160,.1,'square',.1,0,50)},coin:()=>{tone(988,.08,'square',.06);tone(1319,.25,'square',.06,AC.currentTime+.08)},
 win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,.18,'square',.08,AC.currentTime+i*.11)),lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,.25,'triangle',.1,AC.currentTime+i*.18)),
 power:()=>tone(200,.5,'sawtooth',.06,0,2000),explode:()=>{hiss(.6,.35,0,100);tone(100,.5,'square',.1,0,30)}};
const N=n=>{if(n=='-'||n=='.')return 0;const m=n.match(/([A-G])(#?)(\d)/),i='C D EF G A B'.indexOf(m[1])+(m[2]?1:0);return 440*Math.pow(2,(i-9)/12+(m[3]-4))};
const TR={ // pistes : lead | basse | batterie (k=grosse caisse s=caisse claire h=charley)
 menu:[132,'E5 - G5 - C6 - B5 A5 G5 - E5 - D5 E5 F5 - D5 - C5 - E5 G5 A5 - G5 - E5 C5 D5 - - - - - - -','C3 - C3 - G2 - G2 - A2 - A2 - F2 - F2 - C3 - C3 - G2 - G2 - F2 - G2 - C3 - G2 -','k - h - s - h - k - h - s - h h k - k h s - h - k - h - s - h s'],
 action:[150,'A4 A4 C5 A4 D5 - C5 A4 G4 - E4 G4 A4 - - - A4 A4 C5 A4 E5 - D5 C5 D5 - C5 - A4 - E5 -','A2 - A2 A3 A2 - A2 A3 G2 - G2 G3 G2 - G2 G3 F2 - F2 F3 F2 - F2 F3 E2 - E2 E3 E2 - E3 -','k - h - s - h k k - h - s - h h k - h - s - h k k - h k s h s s'],
 quiz:[120,'C5 - E5 - G5 - E5 - F5 - A5 - G5 - - - E5 - G5 - C6 - A5 - G5 - F5 - E5 - D5 -','C3 - - - G2 - - - F2 - - - G2 - - - A2 - - - E2 - - - F2 - - - G2 - - -','k - h - s - h - k - h - s - h - k - h - s - h - k - h - s - h h'],
 boss:[170,'E5 - D#5 E5 - B4 - E5 F5 - E5 D5 - C5 - B4 E5 - D#5 E5 - B4 - E5 G5 - F5 E5 D5 - E5 -','E2 E2 E3 E2 E2 E3 E2 E3 F2 F2 F3 F2 F2 F3 F2 F3 E2 E2 E3 E2 E2 E3 E2 E3 D2 D2 D3 D2 B1 B2 B1 B2','k h s h k k s h k h s h k k s s k h s h k k s h k h s h k s s s'],
 chill:[100,'G4 - B4 - D5 - B4 - A4 - C5 - E5 - C5 - B4 - D5 - G5 - D5 - C5 - A4 - B4 - - -','G2 - - - - - - - A2 - - - - - - - E2 - - - - - - - D2 - - - - - - -','k - - - h - - - s - - - h - - - k - - - h - - - s - - - h - h -']};
function music(name){clearInterval(musT);mus=null;if(!name||!AC||!TR[name])return;const t=TR[name],st=60/t[0]/4,ch=[t[1],t[2],t[3]].map(s=>s.split(' '));let i=0,next=AC.currentTime+.05;mus=name;
 musT=setInterval(()=>{while(next<AC.currentTime+.15){const k=i%32,l=ch[0][k],b=ch[1][k],d=ch[2][k];
  if(N(l))tone(N(l),st*1.8,'square',.035,next);if(N(b))tone(N(b),st*1.9,'triangle',.09,next);
  if(d=='k')tone(150,.12,'sine',.25,next,40);if(d=='s')hiss(.1,.08,next,1500);if(d=='h')hiss(.03,.03,next,7000);next+=st;i++}},25)}

/* ---------- ETAT ---------- */
const P={},games=[];let onIn=null,inGame=false,host=null,sel=0,id,pubTV,timers=[];
const S={diff:2,alive:false,add:g=>games.push(g),players:()=>Object.keys(P).map(k=>P[k]).filter(p=>p.on),
 sleep:ms=>new Promise(r=>setTimeout(r,ms)),sfx:n=>{if(AC&&SFX[n])SFX[n]()},music,
 input:fn=>onIn=fn,every:(ms,fn)=>{const t=setInterval(()=>S.alive?fn():clearInterval(t),ms);timers.push(t);return t},
 loop:fn=>new Promise(res=>{let last=performance.now();(function f(n){if(!S.alive)return res();const dt=Math.min(.05,(n-last)/1000);last=n;if(fn(dt))return res();requestAnimationFrame(f)})(last)}),
 screen:h=>{$('#g').innerHTML=h;return $('#g')},
 canvas:(w,h)=>{w=w||320;h=h||180;const g=S.screen('<canvas id=cv width='+w+' height='+h+'></canvas>'),c=$('#cv'),sc=Math.min(innerWidth/w,innerHeight/h);c.style.width=(w*sc|0)+'px';c.style.height=(h*sc|0)+'px';const x=c.getContext('2d');x.imageSmoothingEnabled=false;return x},
 text:(c,s,x,y,z,col,al)=>{c.font=(z||8)+'px "Press Start 2P",monospace';c.textAlign=al||'left';c.textBaseline='top';c.fillStyle='#000';c.fillText(s,x+1,y+1);c.fillStyle=col||'#fff';c.fillText(s,x,y)},
 score:(p,n)=>{p.score=Math.max(0,p.score+n);push(p)},
 pad:(mode,o,p)=>(p?[p]:S.players()).forEach(q=>{q.mode=[mode,o||{}];q.c.send({t:'ui',m:mode,o:o||{},s:q.score,r:rank(q),col:q.col,host:q==host})}),
 questions:(type,n)=>{const all=(window.QDB&&QDB[type])||[];let pool=all.filter(q=>(q[type=='quiz'?3:2]||1)==S.diff&&!used.has(q));if(pool.length<n){pool=all.filter(q=>!used.has(q));if(pool.length<n){used.clear();pool=all.slice()}}
  pool.sort(()=>Math.random()-.5);return pool.slice(0,n).map(q=>{used.add(q);if(type=='vf')return{q:q[0],a:['Vrai','Faux'],g:q[1]?0:1};const o=q[1].map((x,i)=>[x,i]).sort(()=>Math.random()-.5);return{q:q[0],a:o.map(x=>x[0]),g:o.findIndex(x=>x[1]==q[2]),cat:q[4]}})}};
const used=new Set();
const rank=p=>S.players().sort((a,b)=>b.score-a.score).indexOf(p)+1;
let pushT;function push(p){clearTimeout(pushT);pushT=setTimeout(()=>S.players().forEach(q=>q.c.send({t:'sc',s:q.score,r:rank(q)})),150)}
const board=()=>'<div class=board>'+S.players().sort((a,b)=>b.score-a.score).map((p,i)=>'<div><b>'+(i?i+1:'👑')+'</b><i style="background:'+p.col+'"></i>'+p.name+'<span>'+p.score+'</span></div>').join('')+'</div>';

/* ---------- TV ---------- */
function tv(){
 id='sp'+Math.random().toString(36).slice(2,8);
 document.body.innerHTML='<div id=g></div><div id=bar></div>';
 pubTV=mq('salonpad/'+id+'/tv',onMsg,menu);
 addEventListener('keydown',e=>{const k=e.keyCode;if(k==27||k==8||k==461){e.preventDefault();toMenu()}else if(!inGame)nav({37:'L1',38:'U1',39:'R1',40:'D1',13:'A1'}[k])});
 addEventListener('click',audio,{once:true});
}
function onMsg(d){const k=d.f;let p=P[k];
 if(d.t=='join'){if(!p){p=P[k]={id:k,name:esc(d.name),score:0,col:COL[Object.keys(P).length%8],on:1,c:{send:m=>p.dc&&p.dc.readyState=='open'?p.dc.send(JSON.stringify(m)):pubTV('salonpad/'+id+'/'+k,m)}};if(!host)host=p;S.sfx('coin')}p.on=1;
  if(inGame){S.pad('wait',{text:'Partie en cours…<br>Tu joues au prochain jeu !'},p)}else menu()}
 if(!p)return;
 if(d.t=='sig'){const pc=new RTCPeerConnection(ICE);pc.ondatachannel=e=>{p.dc=e.channel;p.dc.onmessage=m=>{try{onMsg(Object.assign(JSON.parse(m.data),{f:k}))}catch(x){}}};
  pc.setRemoteDescription(d.sdp).then(()=>pc.createAnswer()).then(a=>pc.setLocalDescription(a)).then(()=>gather(pc)).then(()=>pubTV('salonpad/'+id+'/'+k,{t:'sig',sdp:pc.localDescription})).catch(()=>{})}
 if(d.t=='menu')toMenu();
 if(d.t=='in'){audio();if(!inGame){if(p==host)nav(d.v)}else if(onIn&&S.alive)onIn(p,d.v)}
}
function nav(v){if(!v||v[1]=='0')return;audio();const n=games.length,c=7;
 if(v=='L1')sel=(sel+n-1)%n;if(v=='R1')sel=(sel+1)%n;if(v=='U1')sel=(sel-c+n)%n;if(v=='D1')sel=(sel+c)%n;
 if(v=='B1'){S.diff=S.diff%3+1;S.sfx('power')}else S.sfx('select');
 if(v=='A1')return play(sel);menu(true)}
function menu(keep){inGame=false;S.alive=false;onIn=null;if(AC&&mus!='menu')music('menu');
 const url=location.href.split('?')[0]+'?room='+id,D=['','FACILE','NORMAL','DIFFICILE'];
 S.screen('<div class=title>SALON<span>PAD</span></div><div class=menu><div class=grid>'+games.map((g,i)=>'<div class="card'+(i==sel?' sel':'')+'" style="--c:'+g.color+'" onclick="SP._play('+i+')"><b>'+g.icon+'</b>'+g.name+'<small>'+g.desc+'</small></div>').join('')+'</div>'+
  '<div class=side><div class=qr><img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=8&data='+encodeURIComponent(url)+'"></div><p>SCANNE POUR JOUER</p><div class=diff onclick="SP._diff()">◀ '+D[S.diff]+' ▶</div>'+(S.players().length?board():'<p class=blink>EN ATTENTE DES JOUEURS…</p>')+'</div></div>'+
  '<div class=help>'+(host?'🎮 '+host.name+' : CROIX = CHOISIR · A = JOUER · B = DIFFICULTÉ':'Télécommande : flèches + OK')+'</div>');
 const s=$('.sel');if(s&&s.scrollIntoView)s.scrollIntoView({block:'nearest'});
 if(!keep)S.players().forEach(p=>p==host?S.pad('pad',{menu:1},p):S.pad('wait',{text:'🎮 '+host.name+' choisit le jeu…'},p))}
function toMenu(){if(!inGame)return;timers.forEach(clearInterval);timers=[];music(null);S.sfx('select');menu()}
async function play(i){audio();if(!S.players().length){alert('Scanne le QR code pour rejoindre !');return}
 const g=games[i];inGame=true;S.alive=true;onIn=null;music(null);
 S.pad('wait',{text:g.icon+' '+g.name+'<br>Prépare-toi !'});
 for(let s=3;s>0;s--){if(!S.alive)return;S.screen('<div class=intro><b>'+g.icon+'</b><h1>'+g.name+'</h1><p>'+g.desc+'</p><div class=cd>'+s+'</div></div>');S.sfx('tick');await S.sleep(800)}
 S.sfx('go');try{await g.run()}catch(e){console.log(e)}
 if(!S.alive)return;timers.forEach(clearInterval);timers=[];onIn=null;music(null);S.sfx('win');inGame=false;
 S.screen('<div class=intro><h1>🏆 CLASSEMENT</h1>'+board()+'<p class=blink>⌂ MENU SUR LE TÉLÉPHONE</p></div>');
 S.players().forEach(p=>p.c.send({t:'ui',m:'wait',o:{text:(rank(p)==1?'🏆 1er !':rank(p)+'e')+'<br>'+p.score+' pts',board:1},s:p.score,r:rank(p),col:p.col,host:p==host}));
 inGame=true}
S._play=play;S._diff=()=>nav('B1');

/* ---------- TELEPHONE (manette) ---------- */
function phone(){
 const ui=h=>$('#ui').innerHTML=h;
 document.body.className='phone';document.body.innerHTML='<div id=top></div><div id=ui></div>';
 ui('<div class=title>SALON<span>PAD</span></div><input id=n placeholder="TON PRÉNOM" maxlength=12 value="'+(localStorage.spn||'')+'"><br><button class=btn id=j>REJOINDRE</button>');
 $('#j').onclick=()=>{
  const name=$('#n').value.trim()||'Joueur';try{localStorage.spn=name}catch(e){}
  const me=localStorage.spid||(localStorage.spid=Math.random().toString(36).slice(2,9)),TV='salonpad/'+room+'/tv';
  let pub,dc=null,ok=false,st={s:0,r:1,col:'#fff',host:0};
  const send=m=>{m.f=me;dc&&dc.readyState=='open'?dc.send(JSON.stringify(m)):pub(TV,m)};
  const go=v=>{send({t:'in',v});if(navigator.vibrate&&v[1]!='0')navigator.vibrate(15)};
  const top=()=>$('#top').innerHTML='<i style="background:'+st.col+'"></i>'+esc(name)+'<span>'+st.s+' PTS · '+st.r+(st.r==1?'ER':'E')+'</span>'+(st.host?'<button id=mn>⌂ MENU</button>':'');
  const fail=t=>ui('<h2>😕 '+t+'</h2><p>Recharge la page sur la TV puis rescanne.</p><button class=btn onclick=location.reload()>RÉESSAYER</button>');
  ui('<h2 class=blink>CONNEXION…</h2>');setTimeout(()=>ok||fail('La TV ne répond pas'),12000);
  function hold(b,v){const dn=e=>{e.preventDefault();b.classList.add('on');go(v+'1')},up=e=>{e.preventDefault();if(b.classList.contains('on')){b.classList.remove('on');go(v+'0')}};
   b.addEventListener('touchstart',dn,{passive:false});b.addEventListener('touchend',up,{passive:false});b.addEventListener('touchcancel',up);b.addEventListener('mousedown',dn);b.addEventListener('mouseup',up)}
  function h(d){if(!ok){ok=true}
   if(d.t=='sig'&&pc)pc.setRemoteDescription(d.sdp).catch(()=>{});
   if(d.t=='sc'){st.s=d.s;st.r=d.r;top()}
   if(d.t!='ui')return;st={s:d.s,r:d.r,col:d.col,host:d.host};top();document.body.style.setProperty('--me',d.col);
   const mb=$('#mn');if(mb)mb.onclick=()=>send({t:'menu'});
   const o=d.o;
   if(d.m=='wait')ui('<h2>'+(o.text||'Regarde la TV 📺')+'</h2>');
   if(d.m=='pad'||d.m=='pad4'){const lb=o.labels||{},B=(k,c)=>'<button data-k='+k+' class=b'+c+'>'+(k=='E'?'D':k)+'<small>'+(lb[k]||'')+'</small></button>';
    ui('<div class=gp><div class=dpad><button data-k=U>▲</button><button data-k=L>◀</button><span></span><button data-k=R>▶</button><button data-k=D>▼</button></div>'+(d.m=='pad4'?'<div class=ab4>'+B('C','c')+B('E','e')+B('A','a')+B('B','b')+'</div>':'<div class=ab>'+B('B','b')+B('A','a')+'</div>')+'</div>'+(o.menu?'<p class=hint>CROIX : CHOISIR · A : JOUER · B : DIFFICULTÉ</p>':''))}
   if(d.m=='big')ui('<button class=huge data-k=A>'+(o.label||'A')+'</button>');
   if(d.m=='choice'){const L=o.labels||[];ui('<div class=ch'+(L.length>2?' four':'')+'>'+L.map((l,i)=>'<button class=c'+i+' data-c='+i+'>'+'▲◆●■'[i]+' '+l+'</button>').join('')+'</div>');
    document.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('touchstart',e=>{e.preventDefault();go(+b.dataset.c);ui('<h2>RÉPONSE ENVOYÉE ✅</h2>')},{passive:false})||b.addEventListener('click',()=>{go(+b.dataset.c);ui('<h2>RÉPONSE ENVOYÉE ✅</h2>')}))}
   document.querySelectorAll('[data-k]').forEach(b=>hold(b,b.dataset.k))}
  let pc=null;
  pub=mq('salonpad/'+room+'/'+me,h,()=>{send({t:'join',name});
   try{pc=new RTCPeerConnection(ICE);const c=pc.createDataChannel('g');c.onopen=()=>dc=c;c.onmessage=m=>{try{h(JSON.parse(m.data))}catch(e){}};
    pc.createOffer().then(o=>pc.setLocalDescription(o)).then(()=>gather(pc)).then(()=>send({t:'sig',sdp:pc.localDescription})).catch(()=>{})}catch(e){}});
 };
}
S.start=()=>room?phone():tv();
return S})();
