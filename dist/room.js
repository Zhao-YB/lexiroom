import * as THREE from './vendor/three.module.js';

export function createRoom(container, callbacks={}) {
 const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
 container.append(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color('#e8ece5');scene.fog=new THREE.Fog('#e8ece5',24,47);
 const camera=new THREE.PerspectiveCamera(43,innerWidth/innerHeight,.08,100);
 const target=new THREE.Vector3(0,1,-.9);let yaw=.51,pitch=.34,distance=13.9;
 const objects={},pickables=[],animations=[];
 let seed=44;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 function texture(type){const c=document.createElement('canvas');c.width=c.height=512;const cx=c.getContext('2d');
  if(type==='wood'){cx.fillStyle='#af8051';cx.fillRect(0,0,512,512);for(let i=0;i<2700;i++){const y=rnd()*512;cx.strokeStyle=`rgba(${rnd()>.5?'66,37,15':'245,204,148'},${rnd()*.16})`;cx.lineWidth=rnd()*1.5;cx.beginPath();cx.moveTo(0,y);cx.bezierCurveTo(140,y+rnd()*14,350,y-rnd()*12,512,y+rnd()*6);cx.stroke();}}
  else if(type==='rug'){cx.fillStyle='#d1c7a9';cx.fillRect(0,0,512,512);for(let i=0;i<10000;i++){cx.fillStyle=`rgba(${rnd()>.5?'255,252,226':'91,81,57'},${rnd()*.17})`;cx.fillRect(rnd()*512,rnd()*512,1,2);}cx.strokeStyle='#9f947b';cx.lineWidth=2;for(let j=0;j<4;j++)cx.strokeRect(16+j*6,16+j*6,480-j*12,480-j*12);}
  else{cx.fillStyle='#b0b0b0';cx.fillRect(0,0,512,512);for(let i=0;i<35000;i++){cx.fillStyle=rnd()>.5?'#bcbcbc':'#a1a1a1';cx.fillRect(rnd()*512,rnd()*512,1,1);}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
 }
 const woodTex=texture('wood'),fabric=texture('fabric');fabric.repeat.set(4,4);
 const mat=(color,roughness=.8,extra={})=>new THREE.MeshStandardMaterial({color,roughness,...extra});
 const oak=mat('#c8a47a',.65,{map:woodTex}),walnut=mat('#785138',.58,{map:woodTex});
 const plaster=mat('#ece9dd',.95,{bumpMap:fabric,bumpScale:.025}),green=mat('#71826a',.97,{bumpMap:fabric,bumpScale:.035});
 const cushion=mat('#ded3b5',1,{bumpMap:fabric,bumpScale:.035}),ceramic=mat('#e7dfcc',.32),brass=mat('#aa8750',.32,{metalness:.72}),black=mat('#383d34',.42,{metalness:.5});
 const ground=mat('#e4e4d6');const groundMesh=new THREE.Mesh(new THREE.PlaneGeometry(200,200),ground);groundMesh.rotation.x=-Math.PI/2;groundMesh.position.y=-.16;groundMesh.receiveShadow=true;scene.add(groundMesh);
 const hemi=new THREE.HemisphereLight('#e3f0ff','#a5a080',2.6);scene.add(hemi);
 const sun=new THREE.DirectionalLight('#fff1d4',4.5);sun.position.set(3.2,7,-2.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-10;sun.shadow.camera.right=10;sun.shadow.camera.top=10;sun.shadow.camera.bottom=-10;sun.shadow.normalBias=.035;sun.shadow.bias=-.0004;sun.shadow.radius=4;scene.add(sun);
 const fill=new THREE.DirectionalLight('#fff9ee',1.4);fill.position.set(2,4,7);scene.add(fill);
 function group(parent=scene){const g=new THREE.Group();parent.add(g);return g;}
 function mesh(geo,m,parent,x=0,y=0,z=0){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 function box(w,h,d,m,parent,x=0,y=0,z=0){return mesh(new THREE.BoxGeometry(w,h,d),m,parent,x,y,z);}
 const roundedCache=new Map();function round(w,h,d,r,m,parent,x=0,y=0,z=0){const key=[w,h,d,r].join(',');let geo=roundedCache.get(key);if(!geo){const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);geo=new THREE.ExtrudeGeometry(s,{depth:Math.max(.01,d-r*2),bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:r*.6,bevelThickness:r,curveSegments:5});geo.translate(0,0,-d/2+r);roundedCache.set(key,geo);}return mesh(geo,m,parent,x,y,z);}
 function cyl(rt,rb,h,m,parent,x=0,y=0,z=0,segments=48){return mesh(new THREE.CylinderGeometry(rt,rb,h,segments),m,parent,x,y,z);}
 function sphere(sx,sy,sz,m,parent,x,y,z){const o=mesh(new THREE.SphereGeometry(1,24,16),m,parent,x,y,z);o.scale.set(sx,sy,sz);return o;}
 function register(id,g,label,point){g.userData.objectId=id;objects[id]={group:g,label,point:new THREE.Vector3(...point)};g.traverse(o=>{if(o.isMesh)pickables.push(o);});return g;}
 function rod(from,to,r,m,parent){const a=new THREE.Vector3(...from),b=new THREE.Vector3(...to),v=b.clone().sub(a);const o=cyl(r,r,v.length(),m,parent);o.position.copy(a.add(b).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;}
 // A laid timber floor, plaster walls, and skirting create a continuous room.
 box(10,.17,9.5,walnut,scene,0,-.08,.1);
 for(let row=0;row<23;row++){let z=-4.5+row*.416;for(let col=0;col<5;col++){let x=-5+col*2+(row%2?1:0);if(x+2>5)x=3;const plank=box(1.987,.045,.405,oak,scene,x+1,.025,z+.2);plank.material=oak.clone();plank.material.color.setHSL(.095,.24,.59+rnd()*.045);}}
 box(10,5.3,.2,plaster,scene,0,2.6,-4.6);box(.2,5.3,9.5,plaster,scene,-5.1,2.6,.05);
 box(10,.15,.08,mat('#d9d4c3'),scene,0,.12,-4.45);box(.08,.15,9.3,mat('#d9d4c3'),scene,-4.95,.12,0);
 // Deep arched window, with a softly painted garden beyond the glass.
 const garden=document.createElement('canvas');garden.width=512;garden.height=768;const gc=garden.getContext('2d');const sky=gc.createLinearGradient(0,0,0,768);sky.addColorStop(0,'#c5d8d8');sky.addColorStop(.5,'#e9eddb');sky.addColorStop(1,'#9eae83');gc.fillStyle=sky;gc.fillRect(0,0,512,768);for(let i=0;i<90;i++){gc.fillStyle=['#758a64','#a3b78a','#c3cf9c','#8da578'][i%4];gc.globalAlpha=.23;gc.beginPath();gc.ellipse(rnd()*650-70,400+rnd()*430,30+rnd()*100,40+rnd()*130,0,0,Math.PI*2);gc.fill();}gc.globalAlpha=1;
 const gardenTex=new THREE.CanvasTexture(garden);gardenTex.colorSpace=THREE.SRGBColorSpace;
 function archShape(w,bottom,spring){const s=new THREE.Shape();s.moveTo(-w/2,bottom);s.lineTo(w/2,bottom);s.lineTo(w/2,spring);s.absarc(0,spring,w/2,0,Math.PI,false);s.lineTo(-w/2,bottom);return s;}
 const win=group();win.position.set(1.4,0,-4.43);const archGeo=new THREE.ShapeGeometry(archShape(3.3,1.15,3.15),48);const pos=archGeo.attributes.position;const uvs=[];for(let i=0;i<pos.count;i++)uvs.push((pos.getX(i)+1.65)/3.3,(pos.getY(i)-1.15)/3.65);archGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));mesh(archGeo,new THREE.MeshBasicMaterial({map:gardenTex}),win);
 const windowFrame=archShape(3.55,1.04,3.15);windowFrame.holes.push(archShape(3.24,1.2,3.15));mesh(new THREE.ExtrudeGeometry(windowFrame,{depth:.12,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2,steps:1,curveSegments:40}),mat('#d9cfb8'),win,0,0,.05);
 box(.055,3.52,.08,mat('#f0e8d5'),win,0,2.92,.15);box(3.28,.06,.08,mat('#f0e8d5'),win,0,2.85,.15);box(3.75,.13,.46,mat('#d8cab1'),win,0,1.12,.15);register('window',win,'窗户',[1.4,3.4,-4.05]);
 // Linen curtains have shallow folds and an irregular lower edge.
 const curtain=group();const linen=new THREE.MeshStandardMaterial({color:'#f1eddf',roughness:1,side:THREE.DoubleSide,transparent:true,opacity:.84});for(const x of [-.56,3.36]){const geo=new THREE.PlaneGeometry(.75,4,24,32);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const px=p.getX(i),py=p.getY(i);p.setZ(i,Math.cos(px*30)*.095+Math.sin(py*1.4)*.06);p.setY(i,py+Math.cos(px*30)*.025);}geo.computeVertexNormals();mesh(geo,linen,curtain,x,2.7,-4.14);}rod([-.97,4.83,-4.18],[3.78,4.83,-4.18],.026,brass,curtain);register('curtain',curtain,'窗帘',[-.6,3.3,-3.95]);
 // Upholstered sofa: rounded cushions, piped edges, sloping pillows, tapered legs.
 const sofa=group();sofa.position.set(-.9,0,-2.72);for(const x of [-1.78,1.78])for(const z of [-.65,.65])cyl(.055,.038,.3,walnut,sofa,x,.21,z);
 round(4.15,.45,1.65,.12,green,sofa,0,.48,0);round(4.1,1.04,.32,.12,green,sofa,0,1.2,-.71);
 for(const x of [-1.97,1.97])round(.29,.83,1.68,.12,green,sofa,x,.94,0);
 for(const x of [-1.24,0,1.24]){round(1.23,.23,1.38,.09,green,sofa,x,.8,.03);const b=round(1.22,.68,.31,.1,green,sofa,x,1.25,-.52);b.rotation.x=-.12;}
 register('sofa',sofa,'沙发',[-1.05,1.65,-2.2]);
 const pillows=group(sofa);const p1=round(.65,.65,.22,.13,cushion,pillows,-1.35,1.1,-.26);p1.rotation.z=.22;p1.rotation.x=-.12;const p2=round(.61,.58,.24,.12,mat('#b2936e',1,{bumpMap:fabric,bumpScale:.04}),pillows,1.35,1.08,-.27);p2.rotation.z=-.18;register('cushion',pillows,'抱枕',[-2.24,1.2,-2.7]);
 // Rug and round walnut coffee table.
 const rug=group();box(5.4,.045,4,mat('#e0d5b7',1,{map:texture('rug'),bumpMap:fabric,bumpScale:.01}),rug,0,.065,.25);for(let i=0;i<55;i++)for(const s of [-1,1])box(.015,.008,.15,mat('#d9ceb1'),rug,-2.64+i*.098,.072,.25+s*2.045);register('rug',rug,'地毯',[1.85,.1,1.9]);
 const table=group();table.position.set(0,0,-.05);cyl(1.13,1.13,.13,walnut,table,0,.82,0);cyl(1.11,1.11,.035,oak,table,0,.895,0);for(let i=0;i<3;i++){const a=i*Math.PI*2/3;rod([Math.cos(a)*.65,.76,Math.sin(a)*.65],[Math.cos(a)*.83,.12,Math.sin(a)*.83],.06,walnut,table);}register('table',table,'茶几',[.02,.9,.79]);
 const tray=group();cyl(.37,.37,.035,mat('#c6b493'),tray,.44,.94,-.17);register('tray',tray,'托盘',[.55,.98,-.05]);
 const mug=group();mug.position.set(.43,.96,-.22);const mugMat=mat('#b17851',.35);const profile=[[0,0],[.105,0],[.125,.025],[.14,.22],[.13,.235],[.115,.235],[.113,.04],[0,.04]].map(p=>new THREE.Vector2(...p));mesh(new THREE.LatheGeometry(profile,40),mugMat,mug);const handle=mesh(new THREE.TorusGeometry(.075,.021,10,28),mugMat,mug,.151,.128,0);handle.rotation.y=Math.PI/2;cyl(.109,.109,.005,mat('#33271b',.16),mug,0,.204,0);register('mug',mug,'咖啡杯',[.43,1.32,-.22]);
 const book=group();book.position.set(-.39,.95,.13);book.rotation.y=-.25;round(.58,.038,.78,.01,mat('#52675b'),book,0,0,0);box(.53,.075,.73,mat('#e8e1c9'),book,0,.05,0);const cover=group(book);cover.position.set(-.28,.105,0);box(.58,.025,.78,mat('#52675b'),cover,.28,0,0);box(.28,.003,.02,brass,cover,.28,.017,-.08);register('book',book,'书',[-.45,1.11,.2]);
 // A lounge chair with a curved shell and exposed wooden frame.
 const chair=group();chair.position.set(3.13,0,.54);chair.rotation.y=-.47;for(const x of [-.53,.53])for(const z of [-.52,.52])rod([x,.65,z],[x*1.18,.1,z*1.2],.045,walnut,chair);
 round(1.35,.3,1.32,.14,cushion,chair,0,.74,0);const chairback=round(1.38,1,.26,.16,cushion,chair,0,1.23,-.58);chairback.rotation.x=-.16;for(const x of [-.72,.72]){rod([x,.72,-.47],[x,1.1,-.47],.035,walnut,chair);rod([x,.72,.45],[x,1.05,.45],.035,walnut,chair);round(.12,.12,1.21,.04,walnut,chair,x,1.11,-.02);}register('chair',chair,'扶手椅',[3.18,1.4,.75]);
 // Floor lamp with a warm practical light.
 const lamp=group();lamp.position.set(-3.53,0,-2.65);cyl(.3,.34,.055,brass,lamp,0,.08,0);cyl(.022,.022,2.25,brass,lamp,0,1.2,0);const shade=mat('#e5d5ac',.9,{side:THREE.DoubleSide,emissive:'#e5ba66',emissiveIntensity:.16});cyl(.32,.58,.66,shade,lamp,0,2.55,0);cyl(.54,.54,.012,mat('#f2d69c',.8),lamp,0,2.22,0);const lampLight=new THREE.PointLight('#ffcb78',0,5,2);lampLight.position.set(0,2.23,0);lamp.add(lampLight);register('lamp',lamp,'落地灯',[-3.53,2.65,-2.65]);
 // Indoor ficus, each leaf individually oriented toward the light.
 const plant=group();plant.position.set(3.82,0,-3.12);cyl(.33,.26,.58,mat('#c0a98b',.8),plant,0,.37,0);cyl(.3,.3,.02,mat('#514735'),plant,0,.665,0);rod([0,.6,0],[.08,2.72,0],.035,walnut,plant);
 const leafMats=['#506d42','#728954','#87995d','#5d7c48'].map(c=>mat(c,.75));for(let i=0;i<28;i++){const a=i*2.399,level=.95+i*.057,radius=.38+Math.sin(i*.7)*.16;const end=[Math.cos(a)*radius,level+.22,Math.sin(a)*radius];rod([.04,level,0],end,.01,walnut,plant);const leaf=sphere(.135,.30,.035,leafMats[i%4],plant,...end);leaf.rotation.set(.5+Math.sin(a)*.7,a,.9*Math.cos(a));}register('plant',plant,'绿植',[3.84,2.7,-3.12]);
 // Sideboard, books, ceramics, and framed print on the left wall.
 const shelf=group();shelf.position.set(-4.57,0,-.48);for(const y of [.25,.95,1.65,2.35])box(.69,.06,2.4,walnut,shelf,0,y,0);for(const z of [-1.16,1.16])box(.055,2.35,.055,black,shelf,.27,1.22,z);box(.045,2.35,2.4,mat('#c3b295'),shelf,-.34,1.22,0);
 const bookColors=['#8d7158','#b9b08d','#748273','#d4c6a2','#5d6e6b'];for(let i=0;i<10;i++){const h=.32+rnd()*.18;box(.37,h,.1,mat(bookColors[i%5]),shelf,.06,1+h/2,-.9+i*.125);}for(let i=0;i<4;i++)box(.39,.065,.54,mat(bookColors[i]),shelf,.06,.32+i*.075,.6);register('shelf',shelf,'书架',[-4.3,1.95,-.46]);
 const vase=group();vase.position.set(-4.48,2.39,-.16);mesh(new THREE.LatheGeometry([[0,0],[.14,0],[.23,.19],[.2,.32],[.08,.43],[.08,.58],[.065,.6],[.055,.57],[.06,.45],[.16,.3],[.18,.18],[.1,.04],[0,.04]].map(p=>new THREE.Vector2(...p)),40),ceramic,vase);for(let i=0;i<5;i++){const x=(i-2)*.085;rod([0,.45,0],[x,.92+rnd()*.25,.06],.006,mat('#9b8d55'),vase);sphere(.045,.18,.025,mat('#bcac79'),vase,x,1.02+rnd()*.14,.06);}register('vase',vase,'花瓶',[-4.45,3.3,-.16]);
 const picture=group();picture.position.set(-4.93,3.44,-.3);box(.065,1.3,1.06,walnut,picture);box(.07,1.17,.94,mat('#e9e1c8'),picture,.01,0,0);sphere(.017,.31,.25,mat('#9eac88'),picture,.055,-.08,-.08);sphere(.017,.23,.2,mat('#b5976c'),picture,.06,.2,.12);register('picture',picture,'装饰画',[-4.7,3.5,-.32]);
 // Door opens around its hinge instead of sliding.
 const doorway=group();doorway.position.set(-3.65,0,-4.36);box(1.27,2.65,.055,mat('#b8b3a1'),doorway,0,1.39,0);for(const x of [-.69,.69])box(.11,2.8,.18,mat('#d1c9b8'),doorway,x,1.4,.02);box(1.49,.11,.18,mat('#d1c9b8'),doorway,0,2.81,.02);const doorPivot=group(doorway);doorPivot.position.set(-.62,.07,.1);box(1.24,2.62,.095,mat('#a7ad98'),doorPivot,.62,1.31,0);for(const y of [.82,1.97]){box(.94,.91,.02,mat('#9aa48c'),doorPivot,.62,y,.06);box(.83,.8,.025,mat('#aab19c'),doorPivot,.62,y,.075);}cyl(.055,.055,.05,brass,doorPivot,1.09,1.22,.105).rotation.x=Math.PI/2;box(.16,.025,.04,brass,doorPivot,1.04,1.22,.155);register('door',doorway,'门',[-3.55,1.8,-4.02]);
 // A small wall clock gives the room another contextual word.
 const clock=group();clock.position.set(-1.64,3.37,-4.39);const rim=cyl(.28,.28,.055,walnut,clock);rim.rotation.x=Math.PI/2;const dial=cyl(.247,.247,.058,ceramic,clock,0,0,.012);dial.rotation.x=Math.PI/2;box(.012,.15,.01,black,clock,0,.065,.05);const hand=box(.1,.012,.012,black,clock,.044,-.008,.055);hand.rotation.z=-.3;register('clock',clock,'时钟',[-1.64,3.38,-4.12]);
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(-3,-3);let hovered=null,drag=null,dragging=false,frame=0,labelsVisible=true,paused=false,lastTime=performance.now();const keys=new Set();
 const el=renderer.domElement;
 function idOf(o){while(o){if(o.userData.objectId)return o.userData.objectId;o=o.parent;}return null;}
 function hit(x,y){pointer.set(x/innerWidth*2-1,-y/innerHeight*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(scene.children,true);for(const h of hits){if(h.object.material?.transparent&&h.object.material.opacity<.9)continue;return idOf(h.object);}return null;}
 function setHover(id,e){if(id!==hovered){hovered=id;el.style.cursor=id?'pointer':'grab';callbacks.hover?.(id,e);}else if(id)callbacks.move?.(e);}
 el.style.cursor='grab';el.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw,pitch};dragging=false;el.setPointerCapture(e.pointerId);});
 el.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5){dragging=true;yaw=drag.yaw-dx*.004;pitch=THREE.MathUtils.clamp(drag.pitch+dy*.003,.06,.95);setHover(null,e);}}else setHover(hit(e.clientX,e.clientY),e);});
 el.addEventListener('pointerup',e=>{if(drag&&!dragging){callbacks.select?.(hit(e.clientX,e.clientY));}drag=null;dragging=false;});el.addEventListener('pointercancel',()=>{drag=null;dragging=false;});el.addEventListener('pointerleave',e=>setHover(null,e));
 el.addEventListener('wheel',e=>{e.preventDefault();distance=THREE.MathUtils.clamp(distance+e.deltaY*.008,3,19);},{passive:false});
 addEventListener('keydown',e=>{if(/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)||document.querySelector('dialog[open]'))return;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){keys.add(e.code);e.preventDefault();}});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
 function reset(){target.set(0,1,-.9);yaw=.51;pitch=.34;distance=innerWidth<650?17:13.9;}
 function focus(id){const o=objects[id];if(!o)return;target.copy(o.point);target.y=Math.max(.9,target.y);distance=7;pitch=.23;yaw=.45;}
 function action(id){if(id==='lamp'){const on=lampLight.intensity===0;lampLight.intensity=on?7:0;shade.emissiveIntensity=on?1.1:.16;return on?'turn on · 打开灯':'turn off · 关灯';}if(id==='door'){const next=doorPivot.rotation.y>0?0:1.12;animations.push({start:performance.now(),duration:700,update:t=>{doorPivot.rotation.y=THREE.MathUtils.lerp(doorPivot.userData.start,next,t);}});doorPivot.userData.start=doorPivot.rotation.y;return next?'open · 打开门':'close · 关门';}if(id==='mug'){animations.push({start:performance.now(),duration:1500,update:t=>{mug.position.y=.96+Math.sin(t*Math.PI)*.65;mug.rotation.z=-Math.sin(t*Math.PI)*.2;}});return 'drink · 喝';}if(id==='book'){const from=cover.rotation.z,to=from<-.2?0:-2.3;animations.push({start:performance.now(),duration:650,update:t=>cover.rotation.z=THREE.MathUtils.lerp(from,to,t)});return to?'read · 翻开书阅读':'close · 合上书';}return '';}
 function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-lastTime)/1000,.04);lastTime=now;if(document.hidden)return;paused=!!document.querySelector('dialog[open]');if(paused)keys.clear();const fw=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),side=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));if(keys.has('KeyW')||keys.has('ArrowUp'))target.addScaledVector(fw,dt*2.3);if(keys.has('KeyS')||keys.has('ArrowDown'))target.addScaledVector(fw,-dt*2.3);if(keys.has('KeyA')||keys.has('ArrowLeft'))target.addScaledVector(side,-dt*2.3);if(keys.has('KeyD')||keys.has('ArrowRight'))target.addScaledVector(side,dt*2.3);target.x=THREE.MathUtils.clamp(target.x,-4,4);target.z=THREE.MathUtils.clamp(target.z,-3.5,4);camera.position.set(target.x+Math.sin(yaw)*distance*Math.cos(pitch),target.y+Math.sin(pitch)*distance,target.z+Math.cos(yaw)*distance*Math.cos(pitch));camera.lookAt(target);
  for(let i=animations.length-1;i>=0;i--){const a=animations[i],t=Math.min((now-a.start)/a.duration,1);a.update(t*t*(3-2*t));if(t===1)animations.splice(i,1);}
  renderer.render(scene,camera);if(frame++%3===0){const projected={};for(const [id,o]of Object.entries(objects)){const p=o.point.clone().project(camera);projected[id]={x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2,visible:p.z>-1&&p.z<1&&Math.abs(p.x)<.95&&Math.abs(p.y)<.9};}callbacks.frame?.(projected,labelsVisible);}
 }
 addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));});reset();requestAnimationFrame(animate);
 return {objects,focus,reset,action,toggleLabels:()=>labelsVisible=!labelsVisible,renderer,scene,camera};
}
