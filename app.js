
const $=id=>document.getElementById(id), cv=$('cv'), g=cv.getContext('2d'), au=$('au');
let W=1920,H=1080;const FPS=30,RATE=48000,N=2048;
let buf=null,mono=null,bg=null,logo=null,pos={x:.9,y:.12},file=null,files=[],step='',name='video',busy=false,cancel=false,tapN=0,job=0;
const say=t=>$('msg').textContent=t;

function cues(dur){
  const rows=$('ly').value.split('\n').map(s=>s.trim()).filter(Boolean);
  const re=/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/;
  if(rows.some(r=>re.test(r))) return rows.map(r=>r.match(re)).filter(Boolean).map(m=>({t:+m[1]*60+ +m[2],s:m[3]})).sort((a,b)=>a.t-b.t);
  return rows.map((s,i)=>({t:i*dur/rows.length,s}));
}
// radix-2 FFT magnitude of the samples centred on time t
function spectrum(t){
  const re=new Float32Array(N),im=new Float32Array(N),o=Math.floor(t*RATE)-N/2;
  for(let i=0;i<N;i++){let j=0;for(let b=0;b<11;b++)j|=((i>>b)&1)<<(10-b);re[j]=(mono[o+i]||0)*(.5-.5*Math.cos(2*Math.PI*i/N));}
  for(let s=2;s<=N;s*=2){const a=-2*Math.PI/s;for(let k=0;k<s/2;k++){const c=Math.cos(a*k),d=Math.sin(a*k);for(let i=k;i<N;i+=s){const j=i+s/2,x=re[j]*c-im[j]*d,y=re[j]*d+im[j]*c;re[j]=re[i]-x;im[j]=im[i]-y;re[i]+=x;im[i]+=y;}}}
  const out=[];
  for(let i=0;i<48;i++){const lo=Math.floor(2*Math.pow(200,i/48)),hi=Math.max(lo+1,Math.floor(2*Math.pow(200,(i+1)/48)));let m=0;for(let k=lo;k<hi;k++)m=Math.max(m,Math.hypot(re[k],im[k]));out.push(Math.max(0,Math.min(1,(20*Math.log10(m/N*4+1e-6)+55)/50)));}
  return out;
}
const T=(x,y,size,font,fill,box='')=>({x,y,size,font,fill,box,align:'center',lh:1.5,ws:0,sh:16,so:2,shc:'#000000'});
const st={head:T(.7,.08,40,'Cairo','#111111','#ffffff'),title:T(.66,.4,84,'Amiri','#ffffff'),sub:T(.66,.72,64,'Aref Ruqaa','#e3cd4f'),ly:T(.5,.87,52,'Noto Naskh Arabic','#ffffff'),foot:T(.7,.95,30,'Inter','#dddddd')};
const ring={x:.26,y:.48};
const rnd=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v);};
function block(str,o,alpha=1){
  if(!str.trim())return;
  g.save();g.globalAlpha=alpha;g.font=`${o.wt||(o.font==='Inter'?400:700)} ${o.size}px "${o.font}"`;
  g.wordSpacing=o.ws+'px';g.textAlign=o.align;g.textBaseline='middle';
  g.direction=/[\u0600-\u06FF]/.test(str)?'rtl':'ltr';
  const rows=[],max=W*(W>H?.6:.88);
  for(const para of str.split('\n')){let line='';for(const w of para.split(' ')){const n=line?line+' '+w:w;if(line&&g.measureText(n).width>max){rows.push(line);line=w;}else line=n;}rows.push(line);}
  const step=o.size*o.lh,x=o.x*W;
  rows.forEach((r,i)=>{
    const y=o.y*H+(i-(rows.length-1)/2)*step,w=g.measureText(r).width,pad=o.size*.4;
    const left=o.align==='center'?x-w/2:o.align==='right'?x-w:x;
    if(o.box){g.shadowColor='transparent';g.fillStyle=o.box+(o.box==='#000000'?'bb':'');g.fillRect(left-pad,y-step/2,w+pad*2,step);}
    g.fillStyle=o.fill;g.shadowColor=o.box?'transparent':o.shc;g.shadowBlur=o.sh;g.shadowOffsetX=g.shadowOffsetY=o.so;
    g.fillText(r,x,y);
  });
  g.restore();
}
function wave(v){
  const kind=$('style').value,all=v.slice().reverse().concat(v),span=W*.62,x0=(W-span)/2,y=H*$('wy').value,step=span/all.length;
  g.fillStyle=g.strokeStyle=$('color').value;
  if(kind==='bars')all.forEach((a,k)=>{const h=4+a*170;g.fillRect(x0+k*step+step*.25,y-h/2,step*.5,h);});
  if(kind==='dots')all.forEach((a,k)=>{for(let j=0;j<=a*7;j++){g.beginPath();g.arc(x0+k*step,y-j*16,4,0,7);g.fill();}});
  if(kind==='line'||kind==='base'){const yy=kind==='base'?H-18:y,amp=kind==='base'?22:100;g.lineWidth=3;g.beginPath();g.moveTo(0,yy);all.forEach((a,k)=>g.lineTo((kind==='base'?0:x0)+k*(kind==='base'?W/all.length:step),yy+(k%2?1:-1)*a*amp));g.lineTo(W,yy);g.stroke();}
}
function circle(v){
  const R=+$('rr').value,sq=+$('rw').value,dir=+$('rd').value,all=v.concat(v.slice().reverse());
  g.save();g.translate((ring.x===.26&&!['head','title','sub','ly','foot'].some(i=>$(i).value.trim())?.5:ring.x)*W,ring.y*H);g.rotate($('rt').value*Math.PI/180);g.scale(sq,1);
  g.strokeStyle=$('color').value;g.lineWidth=3;g.beginPath();g.arc(0,0,R,0,7);g.stroke();
  for(let k=0;k<288;k++){const a=k/288*Math.PI*2,h=3+all[Math.floor(k/3)]*(.35+.65*rnd(k))*R*.38*dir;g.beginPath();g.moveTo(Math.cos(a)*R,Math.sin(a)*R);g.lineTo(Math.cos(a)*(R+h),Math.sin(a)*(R+h));g.stroke();}
  g.restore();
}
function overlay(t){
  const f=$('fx').value;g.save();g.fillStyle=g.strokeStyle='#fff';
  if(f==='stars'||f==='dust'){const dust=f==='dust';for(let i=0;i<(dust?70:160);i++){
    const x=(rnd(i)*W+t*(dust?8+rnd(i+1)*14:4+rnd(i+1)*8))%W,y=((rnd(i+2)*H-(dust?t*(10+rnd(i+3)*20):0))%H+H)%H;
    g.globalAlpha=(dust?.35:.8)*(.5+.5*Math.sin(t*(1+rnd(i+4))+i));g.fillStyle=dust?'#f1dc8a':'#fff';g.beginPath();g.arc(x,y,1+rnd(i+5)*(dust?3:1.6),0,7);g.fill();}}
  if(f==='birds')for(let i=0;i<7;i++){const x=(t*(70+i*6)+rnd(i)*600)%(W+300)-150,y=130+rnd(i+9)*260+Math.sin(t+i)*20,w=14+rnd(i+3)*14,flap=Math.sin(t*7+i*2)*w*.6;
    g.lineWidth=3;g.globalAlpha=.7;g.beginPath();g.moveTo(x-w,y-flap);g.quadraticCurveTo(x-w/2,y-w/2,x,y);g.quadraticCurveTo(x+w/2,y-w/2,x+w,y-flap);g.stroke();}
  if(f==='glow'){const r=g.createRadialGradient(W*ring.x,H*ring.y,0,W*ring.x,H*ring.y,600);r.addColorStop(0,`rgba(227,190,70,${.18+.12*Math.sin(t*1.5)})`);r.addColorStop(1,'rgba(227,190,70,0)');g.fillStyle=r;g.fillRect(0,0,W,H);}
  g.restore();
}
const card={x:.5,y:.85};
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function rr(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
function player(t){
  const w=Math.min(780,W*.88),h=180,x=card.x*W-w/2,y=card.y*H-h/2,dur=buf?buf.duration:0;
  g.save();rr(x,y,w,h,h/2);g.clip();g.filter='blur(24px)';g.drawImage(cv,0,0);g.filter='none';g.fillStyle='rgba(45,38,40,.5)';g.fillRect(x,y,w,h);g.restore();
  g.save();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=2;rr(x,y,w,h,h/2);g.stroke();
  const cx=x+90,cy=y+90,cover=logo||bg;
  g.save();g.translate(cx,cy);g.rotate(t*.8);g.beginPath();g.arc(0,0,70,0,7);g.clip();g.fillStyle='#c4473a';g.fillRect(-70,-70,140,140);
  if(cover){const k=Math.max(140/cover.width,140/cover.height);g.drawImage(cover,-cover.width*k/2,-cover.height*k/2,cover.width*k,cover.height*k);}
  g.fillStyle='#151010';g.beginPath();g.arc(0,0,12,0,7);g.fill();g.restore();
  const tx=x+185,tw=w-445;g.textAlign='left';g.textBaseline='middle';g.direction='rtl';
  const line=(s,yy,size,color)=>{g.fillStyle=color;g.font=`700 ${size}px Cairo`;g.fillText(s,tx,yy,tw);};
  line($('title').value.split('\n')[0],y+48,30,'#fff');line($('sub').value,y+86,23,'#cfc8c6');
  g.fillStyle='rgba(255,255,255,.25)';g.fillRect(tx,y+117,tw,5);g.fillStyle='#fff';g.fillRect(tx,y+117,tw*(dur?Math.min(1,t/dur):.3),5);
  g.direction='ltr';line(clock(t)+' / '+clock(dur),y+148,18,'#cfc8c6');
  const px=x+w-135;g.fillStyle='#fff';g.beginPath();g.arc(px,cy,40,0,7);g.fill();g.fillStyle='#222';g.fillRect(px-13,cy-17,9,34);g.fillRect(px+4,cy-17,9,34);
  g.fillStyle='#fff';for(const d of [-1,1]){const sx=px+d*75;g.beginPath();g.moveTo(sx-d*10,cy-13);g.lineTo(sx+d*9,cy);g.lineTo(sx-d*10,cy+13);g.fill();g.fillRect(sx+d*9-2,cy-13,4,26);}
  g.restore();
}
function qayna(t){
  const bh=Math.min(H,W*.5625),by=(H-bh)/2;
  const grad=(y0,y1,stops)=>{const r=g.createLinearGradient(0,y0,0,y1);stops.forEach(([p,c])=>r.addColorStop(p,c));g.fillStyle=r;g.fillRect(0,y0,W,y1-y0);};
  grad(0,H,[[0,'#000'],[.33,'#06251b'],[.67,'#06251b'],[1,'#000']]);
  grad(by,by+bh,[[0,'#0a4636'],[1,'#080a09']]);
  const side=bh*.505,sx=(W-side)/2,sy=by+bh*.135;
  if(logo){const k=Math.min(side/logo.width,side/logo.height),w=logo.width*k,h=logo.height*k;g.drawImage(logo,(W-w)/2,sy+(side-h)/2,w,h);}
  else{g.save();g.fillStyle='#10b491';g.fillRect(sx,sy,side,side);g.fillStyle='#000';g.font=`700 ${side*.24}px Cairo,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText('قـيْنَة',W/2,sy+side/2);g.restore();}
  const n=Math.round(W/16),step=W/n,cy=by+bh*.8;g.fillStyle='#fff';
  for(let i=0;i<n;i++){
    let a=.12+.08*Math.sin(i*.35+t*3);
    if(mono&&buf){const c=Math.floor((t+(i-n/2)*.025)*buf.sampleRate);let sum=0;for(let j=c;j<c+400;j+=4)sum+=(mono[j]||0)**2;a=Math.sqrt(sum/100);}
    const h=6+Math.min(1,a*3.5)*bh*.09;g.beginPath();g.roundRect(i*step+step*.2,cy-h/2,step*.55,h,step*.3);g.fill();
  }
}
function draw(t,at=t){
  if($('tpl').value==='qayna'){
    qayna(t);
    block($('title').value,{...st.title,y:Math.min(st.title.y,.12)});
    const q=cues(buf?buf.duration:60);let i=-1;while(i+1<q.length&&q[i+1].t<=t)i++;
    if(i>=0)block(q[i].s,{...st.ly,y:H>W*.6?Math.max(st.ly.y,.76):.93},1);
    return;
  }
  const glass=$('tpl').value==='glass',m0=Math.min(W,H)*.045;
  g.fillStyle='#000';g.fillRect(0,0,W,H);
  const m=$('motion').value,c=(1-Math.cos(at*Math.PI/20))/2;
  const z=m==='in'?1+.1*c:m==='out'?1.1-.1*c:m==='pan'?1.12:1,dx=m==='pan'?Math.sin(at*Math.PI/20)*W*.05:0;
  const v=mono?spectrum(t):Array.from({length:48},(_,k)=>.3+.25*Math.sin(k*.7+at*2));
  if(glass){
    if(bg){g.save();g.filter='blur(30px) brightness(.6)';const k=Math.max(W/bg.width,H/bg.height)*1.15;g.drawImage(bg,(W-bg.width*k)/2,(H-bg.height*k)/2,bg.width*k,bg.height*k);g.restore();}
    else{g.fillStyle='#4a5148';g.fillRect(0,0,W,H);}
    g.save();rr(m0,m0,W-2*m0,H-2*m0,36);g.clip();
  }
  g.save();g.translate(W/2+dx,H/2);g.scale(z,z);g.translate(-W/2,-H/2);
  if(bg){const k=Math.max(W/bg.width,H/bg.height);g.drawImage(bg,(W-bg.width*k)/2,(H-bg.height*k)/2,bg.width*k,bg.height*k);}
  else{const r=g.createRadialGradient(W*.55,H*.45,0,W*.55,H*.45,W*.7);r.addColorStop(0,'#3a3a3a');r.addColorStop(1,'#050505');g.fillStyle=r;g.fillRect(0,0,W,H);}
  g.fillStyle=`rgba(0,0,0,${$('dim').value})`;g.fillRect(0,0,W,H);
  if($('style').value==='ring')circle(v);
  g.restore();
  overlay(at);
  if(glass){g.restore();g.strokeStyle='rgba(235,235,230,.6)';g.lineWidth=12;rr(m0,m0,W-2*m0,H-2*m0,36);g.stroke();}
  wave(v);
  for(const k of glass?['title']:['head','title','sub','foot'])block($(k).value,st[k]);
  if(glass)player(t);
  const q=cues(buf?buf.duration:60);let i=-1;while(i+1<q.length&&q[i+1].t<=t)i++;
  if(i>=0)block(q[i].s,glass?{...st.ly,y:Math.min(st.ly.y,card.y-170/H)}:st.ly,buf?Math.max(0,Math.min(1,(t-q[i].t)/.35)):1);
  if(logo&&!glass){const w=W*$('ls').value,h=w*logo.height/logo.width;g.drawImage(logo,pos.x*W-w/2,pos.y*H-h/2,w,h);}
}
(function loop(now=0){if(!busy)draw(au.currentTime||0,au.paused?now/1000:au.currentTime);requestAnimationFrame(loop);})();

const sizes={wide:[1920,1080],tall:[1080,1920],post:[1080,1350],square:[1080,1080]},names=['head','title','sub','ly','foot'];
const preset=(ys,logoY,ringY,wy)=>({t:names.map((k,i)=>({x:.5,y:ys[i],align:'center'})),logo:{x:.86,y:logoY},ring:{x:.5,y:ringY},wy});
const layouts={tall:preset([.1,.23,.7,.78,.86],.04,.47,.63),post:preset([.07,.19,.76,.85,.95],.07,.48,.68),square:preset([.07,.2,.76,.85,.95],.08,.49,.67)};
let fmt='wide';
$('fmt').onchange=()=>{
  layouts[fmt]={t:names.map(k=>({x:st[k].x,y:st[k].y,align:st[k].align,size:st[k].size})),ls:$('ls').value,rr:$('rr').value,logo:{...pos},ring:{...ring},wy:$('wy').value};
  fmt=$('fmt').value;const l=layouts[fmt];
  [W,H]=sizes[fmt];cv.width=W;cv.height=H;
  names.forEach((k,i)=>Object.assign(st[k],l.t[i]));Object.assign(pos,l.logo);Object.assign(ring,l.ring);$('wy').value=l.wy;if(l.ls){$('ls').value=l.ls;$('rr').value=l.rr;}show();mark();
};
let classic=null;
$('tpl').onchange=()=>{
  const ids=['style','motion','fx','dim'];
  if($('tpl').value==='glass'){
    classic={title:{...st.title},v:ids.map(i=>$(i).value)};
    Object.assign(st.title,{font:'Lalezar',size:140,fill:'#f3e6c8',x:.5,y:.2,align:'center',box:''});
    ['none','in','dust','0'].forEach((v,i)=>$(ids[i]).value=v);loadFont('Lalezar');
  }else if(classic){Object.assign(st.title,classic.title);ids.forEach((id,i)=>$(id).value=classic.v[i]);}
  show();
};
const keys=['font','align','fill','size','lh','ws','sh','so','shc','box'];
const cur=()=>st[$('target').value];
const loadFont=f=>document.fonts.load(`700 40px "${f}"`,'عربي abc').catch(()=>{});
const quick={lfont:'font',lsize:'size',lwt:'wt',lfill:'fill'};
st.ly.wt='400';$('lfont').innerHTML=$('font').innerHTML;
function syncSub(){for(const [id,k] of Object.entries(quick))$(id).value=st.ly[k];}
for(const [id,k] of Object.entries(quick))$(id).addEventListener('input',()=>{st.ly[k]=k==='size'?+$(id).value:$(id).value;if(k==='font')loadFont(st.ly.font);show();});
function show(){syncSub();const o=cur();$('ts').hidden=!o;if(o){keys.forEach(k=>$(k).value=o[k]);$('place').value='';}}
$('target').onchange=show;show();
keys.forEach(k=>$(k).addEventListener('input',()=>{const o=cur();if(!o)return;const v=$(k).value;o[k]=['size','lh','ws','sh','so'].includes(k)?+v:v;if(k==='font')loadFont(v);syncSub();}));
$('place').onchange=()=>{const o=cur(),p=$('place').value;if(o&&p){o.align=p;o.x={left:.05,center:.5,right:.95}[p];$('align').value=p;}};
Object.values(st).forEach(o=>loadFont(o.font));
$('ff').onchange=async e=>{const f=e.target.files[0],o=cur();if(!f||!o)return;try{const n='Custom '+f.name.replace(/[^\w ]/g,' '),face=new FontFace(n,await f.arrayBuffer());await face.load();document.fonts.add(face);$('font').add(new Option(n,n));$('lfont').add(new Option(n,n));$('font').value=o.font=n;syncSub();stale();}catch{say('تعذّرت قراءة الخط. استخدم ملف TTF أو OTF.');}};

const image=async f=>f?createImageBitmap(f):null;
function stale(){file=null;}
function clearFiles(){files=[];$('dl').hidden=true;}
document.querySelectorAll('input,textarea,select').forEach(e=>e.addEventListener('input',stale));
for(const [id,set] of [['bg',b=>bg=b],['lg',b=>logo=b]]) $(id).onchange=async e=>{try{set(await image(e.target.files[0]));}catch{say('تعذّرت قراءة الصورة. جرّب JPG أو PNG.');}};
$('mp3').onchange=async e=>{
  const f=e.target.files[0],mine=++job;if(!f)return;
  buf=mono=null;clearFiles();$('go').disabled=true;say('جارٍ قراءة الصوت…');
  try{
    const b=await new OfflineAudioContext(2,1,RATE).decodeAudioData(await f.arrayBuffer());
    if(mine!==job)return;
    buf=b;const l=b.getChannelData(0),r=b.getChannelData(b.numberOfChannels>1?1:0);
    mono=l.map((s,i)=>(s+r[i])/2);
    URL.revokeObjectURL(au.src);au.src=URL.createObjectURL(f);name=f.name.replace(/\.\w+$/,'');tapN=0;
    $('go').disabled=false;say('جاهز. شغّل الصوت للمعاينة ثم اضغط «إنشاء الفيديو».');
  }catch{say('تعذّر فتح الملف. جرّب ملف MP3 آخر.');}
};
$('tap').onclick=()=>{
  const rows=$('ly').value.split('\n').filter(s=>s.trim());
  if(!buf||!rows.length){say('أضف ملف MP3 ونص الترجمة أولًا.');return;}
  if(tapN>=rows.length)tapN=0;
  const t=au.currentTime,m=Math.floor(t/60),s=(t%60).toFixed(2).padStart(5,'0');
  rows[tapN]=`[${String(m).padStart(2,'0')}:${s}] ${rows[tapN].replace(/^\[[\d:.]+\]\s*/,'')}`;
  // untimed rows wait at the end of the song until tapped
  for(let i=tapN+1;i<rows.length;i++)rows[i]=`[99:00] ${rows[i].replace(/^\[[\d:.]+\]\s*/,'')}`;
  $('ly').value=rows.join('\n');tapN++;stale();say(`تم توقيت السطر ${tapN} من ${rows.length}.`);
};
let drag=false;
const move=e=>{const r=cv.getBoundingClientRect(),k=$('target').value,o=k==='logo'?pos:k==='ring'?ring:k==='card'?card:st[k];o.x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));o.y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));$('place').value='';stale();};
cv.onpointerdown=e=>{if(!busy){drag=true;cv.setPointerCapture(e.pointerId);move(e);}};
cv.onpointermove=e=>{if(drag)move(e);};cv.onpointerup=cv.onpointercancel=()=>drag=false;

const controls=()=>document.querySelectorAll('input,textarea,select,#tap,#go,#back,#tabs button');
async function render(){
  if(!window.VideoEncoder||!window.AudioEncoder||!window.Mp4Muxer){say('هذا المتصفح لا يدعم إنشاء MP4. افتح الصفحة في إصدار حديث من Chrome أو Edge على الحاسوب.');return;}
  const v={codec:'avc1.640028',width:W,height:H,bitrate:4e6,framerate:FPS};
  const a={codec:'mp4a.40.2',sampleRate:RATE,numberOfChannels:2,bitrate:192000};
  let kind='aac';
  if(!(await VideoEncoder.isConfigSupported(v)).supported){say('هذا الجهاز لا يستطيع ترميز فيديو بدقة 1080p. جرّب Chrome على الحاسوب.');return;}
  if(!(await AudioEncoder.isConfigSupported(a)).supported){a.codec='opus';kind='opus';if(!(await AudioEncoder.isConfigSupported(a)).supported){say('هذا المتصفح لا يستطيع ترميز الصوت. جرّب Chrome على الحاسوب.');return;}}
  busy=true;cancel=false;au.pause();stale();controls().forEach(e=>e.disabled=true);$('pg').hidden=$('stop').hidden=false;
  let ve,ae,err,nv=0,ta=0,last=Date.now();
  try{
    await Promise.all(Object.values(st).map(o=>loadFont(o.font)));
    const mux=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width:W,height:H,frameRate:FPS},audio:{codec:kind,sampleRate:RATE,numberOfChannels:2},fastStart:false,firstTimestampBehavior:'offset'});
    ve=new VideoEncoder({output:(c,m)=>{mux.addVideoChunk(c,m);nv++;last=Date.now();},error:e=>err=e});ve.configure(v);
    ae=new AudioEncoder({output:(c,m)=>{mux.addAudioChunk(c,m);ta=Math.max(ta,c.timestamp+(c.duration||0));last=Date.now();},error:e=>err=e});ae.configure(a);
    const L=buf.getChannelData(0),R=buf.getChannelData(buf.numberOfChannels>1?1:0);
    for(let o=0;o<buf.length;o+=4800){
      const n=Math.min(4800,buf.length-o),d=new Float32Array(n*2);d.set(L.subarray(o,o+n));d.set(R.subarray(o,o+n),n);
      const x=new AudioData({format:'f32-planar',sampleRate:RATE,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(o/RATE*1e6),data:d});ae.encode(x);x.close();
    }
    const total=Math.ceil(buf.duration*FPS);
    for(let i=0;i<total&&!cancel;i++){
      if(err)throw err;
      draw(i/FPS);
      const f=new VideoFrame(cv,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});ve.encode(f,{keyFrame:i%60===0});f.close();
      while(ve.encodeQueueSize>6&&!err)await new Promise(r=>ve.addEventListener('dequeue',r,{once:true}));
      if(i%15===0){$('pg').value=i/total;say(step+`جارٍ الإنشاء ${Math.round(i/total*100)}%. أبقِ الصفحة مفتوحة.`);await new Promise(r=>setTimeout(r));}
    }
    if(cancel){say('أُلغي الإنشاء.');}
    else{$('pg').value=1;say('اكتملت الإطارات 100%. جارٍ تجهيز ملف MP4، انتظر ظهور زر التنزيل…');await new Promise(r=>setTimeout(r));let done=false;last=Date.now();
      Promise.all([ve.flush(),ae.flush()]).then(()=>done=true,e=>err=e);
      const has=slack=>nv>=total-slack*FPS&&ta>=(buf.duration-slack-.1)*1e6;
      while(!done&&!err){
        await new Promise(r=>setTimeout(r,500));
        if(cancel)throw new Error('أُلغي');
        const idle=Date.now()-last;
        if(has(0)&&idle>3000)break;
        if(idle>20000){if(has(1))break;throw new Error(`توقف المرمّز: فيديو ${nv}/${total}، صوت ${Math.round(ta/1e6)}/${Math.round(buf.duration)} ثانية`);}
      }
      if(err)throw err;
      for(const c of [ve,ae])if(c.state!=='closed')c.close();
      mux.finalize();file=new Blob([mux.target.buffer],{type:'video/mp4'});say(`الفيديو جاهز (${(file.size/1048576).toFixed(1)} ميجابايت).`+(kind==='opus'?' الصوت بصيغة Opus وقد لا تشغّله بعض المشغلات.':''));}
  }catch(e){say('تعذّر إنشاء الفيديو. جرّب مقطعًا أقصر أو Chrome على الحاسوب. ('+e.message+')');}
  for(const c of [ve,ae])if(c&&c.state!=='closed')c.close();
  busy=false;controls().forEach(e=>e.disabled=false);$('pg').hidden=$('stop').hidden=true;
  return !!file;
}
const labels={wide:'16:9',tall:'9:16',post:'4:5',square:'1:1'};
let review=[];
const setFmt=f=>{$('fmt').value=f;$('fmt').onchange();};
function mark(){for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.f===fmt);}
function setReview(list){
  review=list;$('review').hidden=$('back').hidden=!list.length;
  $('go').textContent=list.length?`إنشاء وتنزيل الكل (${list.length})`:'إنشاء الفيديو';
  $('tabs').replaceChildren(...list.map(f=>{const b=document.createElement('button');b.dataset.f=f;b.textContent=labels[f];b.onclick=()=>setFmt(f);return b;}));
  mark();
}
async function make(list){
  const start=fmt,done=[];clearFiles();
  let lock;try{lock=await navigator.wakeLock?.request('screen');}catch{}
  for(const [i,f] of list.entries()){
    if(f!==fmt)setFmt(f);
    step=list.length>1?`الفيديو ${i+1} من ${list.length} (${labels[f]}). `:'';
    if(!await render())break;
    done.push({data:file,tag:labels[f].replace(':','x')});
    files=done;$('dl').hidden=false;$('dl').textContent=done.length>1?`تنزيل الكل (${done.length})`:'تنزيل MP4';
    if(list.length>1)await download([done.at(-1)]);
  }
  lock?.release().catch(()=>{});
  if(start!==fmt)setFmt(start);
  files=done;$('dl').hidden=!done.length;
  $('dl').textContent=done.length>1?`تنزيل الكل (${done.length})`:'تنزيل MP4';
  if(done.length===list.length&&list.length>1){say('كل الفيديوهات جاهزة. إن لم يكتمل التنزيل اسمح بتنزيل عدة ملفات أو اضغط «تنزيل الكل».');}
  step='';
}
$('go').onclick=()=>{
  if(review.length)return make(review);
  au.pause();
  $('opts').replaceChildren(...[...$('fmt').options].filter(o=>o.value!==fmt).map(o=>{const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.value=o.value;l.append(c,o.text);return l;}));
  $('ask').showModal();
};
$('yes').onclick=()=>{
  const extra=[...$('opts').querySelectorAll(':checked')].map(c=>c.value);
  if(!extra.length)return;
  $('ask').close();stale();setReview([fmt,...extra]);setFmt(extra[0]);say('راجع كل مقاس من الأزرار أعلاه.');
};
$('no').onclick=()=>{$('ask').close();make([fmt]);};
$('close').onclick=()=>$('ask').close();
$('back').onclick=()=>setReview([]);
$('stop').onclick=()=>cancel=true;
const dlp=window.claude?.use?window.claude.use('downloads').catch(()=>null):Promise.resolve(null);
async function download(list=files){
  const base=name.replace(/[^\p{L}\p{N}_\- ]/gu,'').trim()||'video';
  try{
    const d=await dlp;
    for(const {data,tag} of list){
      const filename=`${base}-${tag}.mp4`;
      if(d)await d.save({filename,data});
      else{const l=document.createElement('a');l.href=URL.createObjectURL(data);l.download=filename;l.click();await new Promise(r=>setTimeout(r,800));}
    }
  }catch{say('لم يكتمل التنزيل. اضغط زر التنزيل للمحاولة مجددًا.');}
}
$('dl').onclick=()=>download();


{const all=[...document.querySelectorAll('details[name=set]')],row=document.createElement('div');row.id='cards';
const cards=all.map(d=>{const b=document.createElement('button');b.type='button';b.textContent=d.querySelector('summary').textContent;
b.onclick=()=>{const on=!d.open;all.forEach(x=>x.open=false);d.open=on;cards.forEach((c,i)=>c.setAttribute('aria-expanded',all[i].open));};
b.setAttribute('aria-expanded',false);row.append(b);return b;});
all[0].before(row);
const g=document.getElementById('backdrop').getContext('2d');
setInterval(()=>g.drawImage(document.getElementById('cv'),0,0,96,96),500);}


// default logo: logo.png beside index.html
fetch('logo.png').then(r=>r.ok?r.blob():Promise.reject()).then(createImageBitmap).then(b=>{logo??=b;}).catch(()=>{});
// template cards
{const sel=document.getElementById('tpl'),box=document.getElementById('tpls');
const cards=[...sel.options].map(o=>{const b=document.createElement('button');b.type='button';b.textContent=o.text;
b.onclick=()=>{if(busy)return;sel.value=o.value;sel.onchange();stale();cards.forEach(c=>c.setAttribute('aria-pressed',c===b));};
b.setAttribute('aria-pressed',o.value===sel.value);box.append(b);return b;});}
