{
const T=THREE,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,$$=s=>[...document.querySelectorAll(s)];
const BG=0xf7f8fd,cv=document.getElementById('chip');
const R=new T.WebGLRenderer({canvas:cv,antialias:true});
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.LinearToneMapping;R.toneMappingExposure=1;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const S=new T.Scene();S.background=new T.Color(BG);S.fog=new T.Fog(BG,10,21);
const cam=new T.PerspectiveCamera(32,1,.1,60);

/* studio softboxes, used only for reflections */
{const e=new T.Scene();e.background=new T.Color(.62,.63,.7);
 const box=(w,h,x,y,z,v)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:v.length?new T.Color(...v):new T.Color(v,v,v*1.04),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 box(9,3,0,9,-7,5);box(4,9,-10,5,2,[3.4,1,4.2]);box(3,8,10,5,-1,[.5,3.2,5]);box(12,3,0,2,11,.12);box(3,6,8,3,8,.2);
 S.environment=new T.PMREMGenerator(R).fromScene(e,.03).texture}
const key=new T.DirectionalLight(0xffffff,.72);key.position.set(-5,9,-3);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;key.shadow.bias=-.0006;
Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,far:24});S.add(key);

/* seeded random keeps the board identical on every visit */
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const std=(color,metalness,roughness,x)=>new T.MeshStandardMaterial({color,metalness,roughness,...x});
const lin=h=>new T.Color(h).convertSRGBToLinear();
const slab=(w,h,r,b,mat)=>{const s=new T.Shape(),a=w/2-b;s.absarc(a-r,-a+r,r,-Math.PI/2,0);s.absarc(a-r,a-r,r,0,Math.PI/2);s.absarc(-a+r,a-r,r,Math.PI/2,Math.PI);s.absarc(-a+r,-a+r,r,Math.PI,Math.PI*1.5);
 const g=new T.ExtrudeGeometry(s,{depth:h-2*b,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:10});g.rotateX(-Math.PI/2);g.translate(0,b,0);
 const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m};
const canvas=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.anisotropy=R.capabilities.getMaxAnisotropy();return t};
const decal=(w,mat,y)=>{const m=new T.Mesh(new T.PlaneGeometry(w,w),mat);m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;return m};

/* crisp copper traces: flat ribbons carrying distance along the wire */
function ribbons(lines,w,plain){const P=[],D=[],I=[];
 lines.forEach((l,n)=>{let d=0;ph=(n*.618)%1,kk=n/lines.length*4|0;
  for(let i=1;i<l.length;i++){const[a,b]=l[i-1],[c,e]=l[i],L=Math.hypot(c-a,e-b)||1e-6,nx=-(e-b)/L*w,nz=(c-a)/L*w,k=P.length/3;
   P.push(a+nx,0,b+nz,a-nx,0,b-nz,c+nx,0,e+nz,c-nx,0,e-nz);D.push(d,ph,kk,d,ph,kk,d+L,ph,kk,d+L,ph,kk);I.push(k,k+2,k+1,k+1,k+2,k+3);d+=L;
   if(!plain&&i<l.length-1){const q=P.length/3;P.push(c,0,e);D.push(d,ph,kk);for(let j=0;j<=10;j++){const t=j/10*Math.PI*2;P.push(c+Math.cos(t)*w,0,e+Math.sin(t)*w);D.push(d,ph,kk);if(j)I.push(q,q+j+1,q+j)}}}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('dist',new T.Float32BufferAttribute(D,3));g.setIndex(I);
 g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));return g}
const turn=(l,k)=>l.map(([x,z])=>[[x,z],[-z,x],[-x,-z],[z,-x]][k]);

/* board */
const board=new T.Group();S.add(board);
{const m=new T.Mesh(new T.PlaneGeometry(60,60),std(new T.Color(.9,.905,.95),0,.8,{envMapIntensity:.42}));m.rotation.x=-Math.PI/2;m.receiveShadow=true;board.add(m)}
const wires=[],ends=[];
for(let k=0;k<4;k++)for(let i=-4;i<=4;i++){
 const x=i*.4,a=2.6+(4-Math.abs(i))*.34,side=Math.sign(i)||1,sh=Math.abs(i)*(.34+.08*(k%2)),stop=rnd()<.45,z=stop?a+sh+.5+rnd()*2.2:17;
 const l=[[x,2.1],[x,a],[x+side*sh,a+sh],[x+side*sh,z]];wires.push(turn(l,k));if(stop)ends.push(turn([l[3]],k)[0])}
const copper=std(lin(0x9fd8ff),.2,.45,{side:T.DoubleSide,envMapIntensity:.42});
const wg=ribbons(wires,.016),tint=[0x6a55ff,0x2f7bff,0x12b5c9,0xd048c0].map(lin);
{const d=wg.attributes.dist,c=[];for(let i=0;i<d.count;i++){const q=tint[d.getZ(i)];c.push(q.r,q.g,q.b)}wg.setAttribute('color',new T.Float32BufferAttribute(c,3))}
const wm=new T.Mesh(wg,std(0xffffff,0,.6,{side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.8,envMapIntensity:.4}));wm.position.y=.006;wm.receiveShadow=true;board.add(wm);
{const v=new T.InstancedMesh(new T.RingGeometry(.035,.085,24).rotateX(-Math.PI/2),copper,ends.length),o=new T.Object3D();ends.forEach(([x,z],i)=>{o.position.set(x,.008,z);o.updateMatrix();v.setMatrixAt(i,o.matrix)});v.frustumCulled=false;board.add(v)}
const pulse=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},g:{value:1},w:{value:99}},
 vertexShader:'attribute vec3 dist;varying vec3 v;void main(){v=dist;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float t,g,w;varying vec3 v;void main(){vec3 c=v.z<.5?vec3(.30,.12,.95):v.z<1.5?vec3(.05,.30,.95):v.z<2.5?vec3(0.,.62,.72):vec3(.80,.10,.68);float q=mod(t*2.4+v.y*26.-v.x,26.);float a=exp(-q*1.5)*smoothstep(0.,.05,q);a=min(1.,a*g)+exp(-abs(v.x-w)*2.2);a*=1.-smoothstep(7.,12.,v.x);gl_FragColor=vec4(c,min(1.,a));}'});
{const p=new T.Mesh(wg,pulse);p.position.y=.012;board.add(p)}
/* small parts: two-tone ceramic capacitors */
function caps(list,parent,s=1){const o=new T.Object3D(),mk=(g,m)=>{const q=new T.InstancedMesh(g,m,list.length);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;list.forEach(([x,z,r],i)=>{o.position.set(x,.05*s,z);o.rotation.y=r;o.scale.setScalar(s);o.updateMatrix();q.setMatrixAt(i,o.matrix)});parent.add(q)};
 mk(new T.BoxGeometry(.13,.1,.12),std(lin(0xff6a4d),.05,.5,{envMapIntensity:.4}));mk(new T.BoxGeometry(.24,.09,.115),std(0x9fa3a8,1,.32,{envMapIntensity:.6}))}

/* processor: package, die, lid */
const pack=new T.Group(),die=new T.Group(),lid=new T.Group();S.add(pack,die,lid);
pack.add(slab(4.3,.14,.08,.015,std(lin(0x16208f),.1,.42,{envMapIntensity:.5})));
{const l=[];for(let k=0;k<4;k++)for(let i=-4;i<=4;i++){const x=i*.17,s=Math.sign(i)||1,q=Math.abs(i)*.23,a=1.04+(4-Math.abs(i))*.05;l.push(turn([[x,.9],[x,a],[x+s*q,a+q],[x+s*q,2.04]],k))}
 const m=new T.Mesh(ribbons(l,.009),copper);m.position.y=.143;pack.add(m);
 const c=[];for(let k=0;k<4;k++)for(const x of[-.62,.62]){const[p]=turn([[x,1.32]],k);c.push([...p,k%2?0:Math.PI/2])}
 const g=new T.Group();g.position.y=.14;caps(c,g,.72);pack.add(g)}
/* silicon: three large blocks stand for the projects */
const blocks=[[.05,.05,.9,.5],[.05,.585,.4,.365],[.48,.585,.25,.365]];
const dieTex=canvas(2048,(c,n)=>{c.fillStyle='#140d47';c.fillRect(0,0,n,n);
 const fill=(x,y,w,h,hue,d)=>{c.fillStyle=hue;c.fillRect(x,y,w,h);for(let i=0;i<d;i++){const horizontal=rnd()<.5,L=.05+rnd()*.3,a=x+rnd()*w,b=y+rnd()*h;c.fillStyle=`rgba(${rnd()<.6?'225,232,240':'8,10,14'},${.05+rnd()*.13})`;horizontal?c.fillRect(a,b,Math.min(w*L,x+w-a),2+rnd()*4):c.fillRect(a,b,2+rnd()*4,Math.min(h*L,y+h-b))}
  c.strokeStyle='rgba(235,240,245,.35)';c.lineWidth=2;c.strokeRect(x,y,w,h)};
  c.fillStyle='#ff6a4d';c.fillRect(.76*n,.585*n,.19*n,.365*n);
 for(let i=0;i<56;i++){c.fillStyle='#8f86ff';for(const[x,y]of[[i,0],[i,1],[0,i],[1,i]]){const u=x>1||y<2&&x===i?0:0;}
  const p=(i+.6)/57*n;c.fillRect(p,12,16,30);c.fillRect(p,n-42,16,30);c.fillRect(12,p,30,16);c.fillRect(n-42,p,30,16)}});
dieTex.encoding=T.sRGBEncoding;
die.add(slab(1.62,.08,.02,.008,std(lin(0x120b45),.5,.25,{envMapIntensity:.4})));
die.add(decal(1.56,new T.MeshPhysicalMaterial({map:dieTex,metalness:.75,roughness:.32,clearcoat:.8,clearcoatRoughness:.12,envMapIntensity:.4}),.082));
const duck=decal(.27,std(0xffffff,0,.8,{transparent:true,map:canvas(512,(c,n)=>{c.setTransform(4.6,0,0,4.6,26,72);c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#ffffff';c.fillStyle='#ffffff';
  c.stroke(new Path2D('M12 44h32V26l10-12h16l10 10v8h14l-6 10H78v18L66 72H28L12 56z'));c.stroke(new Path2D('M30 50h22l-8 10H34'));c.fillRect(63,23,7,7)})}),.09);
duck.position.x=.355*1.56;duck.position.z=.2675*1.56;duck.castShadow=false;die.add(duck);
const tabs=$$('[role=tab]'),panels=$$('[role=tabpanel]'),hue=['#2450f0','#c42bb0','#0aa3b0'],labels=[['Photonics research'],['Guardian','Angel'],['Stub']];
const face=i=>canvas(1024,(c,n)=>{const[,,w,h]=blocks[i],asp=h/w;c.scale(1,1/asp);const H=n*asp;c.fillStyle=hue[i];c.fillRect(0,0,n,H);
 const nx=[9,4,3][i],ny=[5,4,4][i];for(let a=0;a<nx;a++)for(let b=0;b<ny;b++){const X=a*n/nx+7,Y=b*H/ny+7,W=n/nx-14,K=H/ny-14;c.fillStyle='rgba(255,255,255,.09)';c.fillRect(X,Y,W,K);
  for(let j=0;j<9;j++){c.fillStyle=`rgba(255,255,255,${.06+rnd()*.12})`;const y=Y+rnd()*K;c.fillRect(X+rnd()*W*.4,y,W*(.2+rnd()*.4),3)}}
 const words=labels[i],f=[82,186,300][i];c.font=`500 ${f}px Geist,"Segoe UI",sans-serif`;c.fillStyle='#fff';words.forEach((q,j)=>c.fillText(q,[40,60,80][i],H-[42,64,90][i]-(words.length-1-j)*f*1.02))});
const tiles=blocks.map(([x,y,w,h],i)=>{const q=1.56,side=std(lin(hue[i]),.1,.4,{envMapIntensity:.5}),top=new T.MeshStandardMaterial({roughness:.6,metalness:0,envMapIntensity:.32});
 const m=new T.Mesh(new T.BoxGeometry(w*q,.07,h*q),[side,side,top,side,side,side]);m.position.set((x+w/2-.5)*q,.1,(y+h/2-.5)*q);m.castShadow=m.receiveShadow=true;m.userData.k='p'+i;die.add(m);return{m,top,v:0}});
function paint(){tiles.forEach((t,i)=>{t.top.map?.dispose();t.top.map=face(i);t.top.map.encoding=T.sRGBEncoding;t.top.needsUpdate=true})}
paint();document.fonts?.load('500 100px Geist').then(paint).catch(()=>{});
/* photonics block: one waveguide feeds three microrings, each catching its own colour of light */
const light=[[-.4,.15,0xffb35c],[.02,.17,0x7dffe6],[.45,.19,0xff9be8]].map(([x,rad,col],n)=>{
 const z=-.31,l=[[-.7,z],[x,z]];for(let j=1;j<=48;j++){const a=j/48*Math.PI*2;l.push([x+Math.sin(a)*rad,z+rad-Math.cos(a)*rad])}l.push([.7,z]);
 const g=ribbons([l],.010,1),guide=new T.Mesh(g,new T.MeshBasicMaterial({color:0xb3bdff,side:T.DoubleSide}));guide.position.y=.038+n*.0004;
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},o:{value:n*.9},g:{value:.6},c:{value:new T.Color(col)}},vertexShader:pulse.vertexShader,
  fragmentShader:'uniform float t,o,g;uniform vec3 c;varying vec3 v;void main(){float q=mod(t*1.1+o-v.x,2.7);float a=exp(-q*3.4)*smoothstep(0.,.03,q);gl_FragColor=vec4(mix(c,vec3(1.),a*a*.6),min(1.,a*g*1.6));}'});
 const beam=new T.Mesh(ribbons([l],.02,1),m);beam.position.y=.041+n*.0004;tiles[0].m.add(guide,beam);guide.raycast=beam.raycast=()=>{};return m});
/* lid: brushed nickel with the name engraved */
const brush=canvas(1024,(c,n)=>{c.fillStyle='#808080';c.fillRect(0,0,n,n);for(let i=0;i<9000;i++){const v=90+rnd()*90|0;c.fillStyle=`rgba(${v},${v},${v},.35)`;c.fillRect(rnd()*n-200,rnd()*n,200+rnd()*500,1)}});
brush.wrapS=brush.wrapT=T.RepeatWrapping;brush.repeat.set(.3,.3);
const nickel=std(0xffffff,1,.42,{vertexColors:true,envMapIntensity:1,roughnessMap:brush,bumpMap:brush,bumpScale:.0015});
/* anodised titanium: colour runs corner to corner */
const anod=m=>{const p=m.geometry.attributes.position,a=lin(0x18b4f5),b=lin(0x7a35f0),q=new T.Color(),c=[];for(let i=0;i<p.count;i++){q.copy(a).lerp(b,Math.min(1,Math.max(0,.5+(p.getX(i)-p.getZ(i)*.9)/5.4)));c.push(q.r,q.g,q.b)}m.geometry.setAttribute('color',new T.Float32BufferAttribute(c,3));return m};
lid.add(anod(slab(3.5,.12,.16,.025,nickel)));{const t=anod(slab(2.95,.2,.14,.03,nickel));t.position.y=.1;lid.add(t)}
let etch;const lines=['Computer engineer','Contains ideas','No user-serviceable parts','Faster than a meeting','Duck inside'];let line=0;
function engrave(){const t=canvas(2048,(c,n)=>{const w=(s,x,y,f,ls)=>{c.font=f+' Fraunces,Georgia,serif';if('letterSpacing'in c)c.letterSpacing=ls||'0px';c.fillStyle='rgba(10,10,70,.35)';c.fillText(s,x,y+3);c.fillStyle='#fff';c.fillText(s,x,y)};
  w('Mahita',190,560,'500 390px','-10px');w('Bontu',190,880,'500 390px','-10px');
  w(lines[line],204,1070,'400 118px');
  c.strokeStyle='rgba(255,255,255,.92)';c.lineWidth=7;const g=1500,h=1500,s=300;c.strokeRect(g,h,s,s);c.strokeRect(g+90,h+90,s-180,s-180);for(let i=0;i<5;i++){const p=40+i*55;for(const[a,b,d,e]of[[g+p,h-50,0,50],[g+p,h+s,0,50],[g-50,h+p,50,0],[g+s,h+p,50,0]]){c.beginPath();c.moveTo(a,b);c.lineTo(a+d,b+e);c.stroke()}}
  c.beginPath();c.moveTo(130,1920);c.lineTo(230,1920);c.lineTo(130,1820);c.closePath();c.fillStyle='rgba(255,255,255,.92)';c.fill()});
 t.encoding=T.sRGBEncoding;if(etch){etch.material.map.dispose();etch.material.map=t;etch.material.needsUpdate=true}else{etch=decal(2.8,std(0xffffff,0,.7,{envMapIntensity:.6,map:t,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}),.303);lid.add(etch)}}
engrave();document.fonts?.load('500 100px Fraunces').then(()=>document.fonts.load('400 118px Fraunces')).then(engrave).catch(()=>{});
{const c=[];for(let k=0;k<4;k++)for(let i=0;i<6;i++){const[p]=turn([[2.75+(i%2)*.34,2.75+(i>>1)*.26]],k);if(p[0]>0&&p[1]<0)c.push([...p,k%2?Math.PI/2:0])}caps(c,board,1)}

/* one pose per section: camera, look-at, lid xyz + tilt, die lift, package lift, signal strength */
const poses=[
 [[4.7,6.1,9.4],[0,.1,0],[0,0,0,0],0,0,1],
 [[3.1,6.2,8],[0,.6,0],[0,.95,0,-.1],0,0,1],
 [[.85,4.9,3.4],[0,.3,-.16],[.6,10,-1.5,.2],.12,0,1],
 [[1.2,6.3,4.3],[0,.2,0],[.6,10,-1.5,.2],.12,0,1],
 [[7.8,5.3,9.4],[0,1.15,0],[0,1.95,0,0],.72,.3,1],
 [[-4.2,4.6,9.6],[0,.15,0],[0,0,0,0],0,0,2.2]].map(p=>p.flat());
const secs=$$('section'),links=$$('nav div a');let cur=poses[0].slice(),mx=0,my=0,px=0,py=0,W=0,H=0,hot=-1;
const mix=(a,b,k)=>a+(b-a)*k;
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}});
let sel=-1,here=0,lock=-1;
for(const w of['wheel','touchmove','keydown'])addEventListener(w,()=>lock=-1,{passive:true});
function choose(i){if(i===sel)return;sel=i;tabs.forEach((t,j)=>{t.setAttribute('aria-selected',j===i);t.tabIndex=j===i?0:-1;panels[j].classList.toggle('on',j===i)})}
/* tabs, chip blocks and scrolling all meet at one scroll position */
const go=i=>{lock=i;scrollTo({top:secs[3].offsetTop+(i*.7+.12)*innerHeight,behavior:calm?'auto':'smooth'})};
tabs.forEach((t,i)=>{t.onclick=()=>go(i);t.onpointerenter=()=>hot=i+1;t.onpointerleave=()=>hot=-1;
 t.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();const j=(i+d+2)%2;tabs[j].focus({preventScroll:true});go(j)}}});
function size(){W=cv.clientWidth;H=cv.clientHeight;R.setPixelRatio(Math.min(1.75,devicePixelRatio));R.setSize(W,H,false);cam.aspect=W/H;
 const small=W<=760;cam.fov=small?52:32;cam.setViewOffset(W,H,small?0:-W*.2,small?H*.265:0,W,H)}
new ResizeObserver(size).observe(cv);size();
const stick=()=>secs.forEach(s=>{const d=s.firstElementChild;d.style.top=Math.min(0,innerHeight-d.offsetHeight)+'px'});
{const o=new ResizeObserver(stick);secs.forEach(s=>o.observe(s.firstElementChild));addEventListener('resize',stick)}
const shade=$$('.shade')[0];let shadeY=innerHeight/2;
function aim(){const y=scrollY;let i=0;while(i<5&&y>=secs[i+1].offsetTop)i++;
 let f=0;if(i<5){const a=secs[i].offsetTop,b=secs[i+1].offsetTop;f=Math.min(1,Math.max(0,(y-b+1.17*innerHeight)/(1.08*innerHeight)));f=f*f*(3-2*f)}
 if(W<=760){const up=j=>j===2||j===3?.036:0;cam.setViewOffset(W,H,0,H*(.265+mix(up(i),up(Math.min(5,i+1)),f)),W,H)}
 const n=i+(f>.5?1:0);here=n;
 if(W<=760){const s=secs[n].firstElementChild.firstElementChild.getBoundingClientRect().top;shadeY+=(s-shadeY)*(calm||Math.abs(s-shadeY)<innerHeight*.2?1:.16);shade.style.setProperty('--s',shadeY+'px');
  secs.forEach((e,j)=>{const d=e.firstElementChild,q=d.getBoundingClientRect().bottom/innerHeight;d.style.opacity=j<5?Math.min(1,Math.max(0,(q-.5)/.4)):1})}else secs.forEach(e=>e.firstElementChild.style.opacity='');const at=Math.min(1,Math.max(0,Math.floor((y-secs[3].offsetTop+.25*innerHeight)/(.7*innerHeight))));if(at===lock)lock=-1;choose(lock<0?at:lock);
 document.documentElement.style.setProperty('--accent',n===3?tabs[sel].style.getPropertyValue('--c'):n===2?'#1d4fe0':'#5a2be0');links.forEach((l,j)=>l.classList.toggle('on',j===n-1));
 return poses[i].map((v,j)=>i<5?mix(v,poses[i+1][j],f):v)}
let last=0,first=true,ty0=0,tv=0,wave=99,dy=0,dv=0;
const ray=new T.Raycaster(),pt=new T.Vector2();
const pick=e=>{if(e.target.closest('a,img,h1,h2,h3,p,ul,dl'))return'';pt.set(e.clientX/W*2-1,1-e.clientY/H*2);ray.setFromCamera(pt,cam);const h=ray.intersectObjects([lid,die,pack],true)[0];if(!h)return'';let o=h.object;if(o===duck)return'duck';if(o.userData.k)return o.userData.k;while(o.parent&&o!==lid)o=o.parent;return o===lid?'lid':''};
addEventListener('click',e=>{const k=pick(e);if(k[0]==='p'){const i=+k[1];i?go(i-1):scrollTo({top:secs[2].offsetTop+.1*innerHeight,behavior:calm?'auto':'smooth'});if(!calm)wave=0}if(k==='lid'){line=(line+1)%lines.length;engrave();if(!calm){tv=-1.5;wave=0}}if(k==='duck'&&!calm&&dy<.02){dv=2.4;wave=0}});
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const k=pick(e);document.body.style.cursor=k?'pointer':'';if(!e.target.closest('[role=tab]'))hot=k[0]==='p'?+k[1]:-1});
function frame(now){const dt=Math.min(.12,(now-last)/1000);last=now;const goal=aim(),k=calm||first?1:1-Math.exp(-dt*5);first=false;
 cur=cur.map((v,i)=>mix(v,goal[i],k));px=mix(px,calm?0:mx,k*.5);py=mix(py,calm?0:my,k*.5);
 const[cx,cy,cz,tx,ty,tz,lx,ly,lz,lr,dl,pl,g]=cur,drift=calm?0:Math.sin(now/5200)*.22;
 cam.position.set(cx+px*1.1+drift,cy-py*.7,cz);cam.lookAt(tx,ty,tz);
 tv+=(-ty0*260-tv*13)*Math.min(dt,.03);ty0=Math.max(-.07,ty0+tv*Math.min(dt,.03));wave=Math.min(99,wave+dt*7);
 dv-=9*dt;dy=Math.max(0,dy+dv*dt);if(dy===0)dv=0;duck.position.y=.09+dy;duck.rotation.z=dy*1.6;
 pack.position.y=.03+pl;die.position.y=.17+pl+dl;lid.position.set(lx,.255+ly+ty0,lz);lid.rotation.x=lr;
 tiles.forEach((q,i)=>{const on=here===2&&i===0||here===3&&sel===i-1?1:0;q.v=mix(q.v,Math.max(on,hot===i?.55:0),calm?1:1-Math.exp(-dt*8));q.m.position.y=.1+q.v*(i?.075:.15);q.top.emissive.setScalar(i?q.v*.1:q.v*.03)});
 light.forEach(m=>{m.uniforms.t.value=calm?2:now/1000;m.uniforms.g.value=.55+tiles[0].v*.6});
 pulse.uniforms.w.value=wave;pulse.uniforms.t.value=calm?0:now/1000;pulse.uniforms.g.value=calm?0:g;
 R.render(S,cam);requestAnimationFrame(frame)}
requestAnimationFrame(frame);
}
