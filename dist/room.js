import * as THREE from './vendor/three.module.js';
import {OBJECTS,SCENES} from './vocabulary.js';
import {populateStudyScenes} from './study-scenes.js';
import {dancerPose,describeWordInteraction} from './word-interactions.js';

export function createRoom(container, callbacks={}) {
 const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
 container.append(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color('#e8ece5');scene.fog=new THREE.Fog('#e8ece5',24,47);
 const camera=new THREE.PerspectiveCamera(43,innerWidth/innerHeight,.08,100);
 const target=new THREE.Vector3(0,1,-.9);let yaw=.51,pitch=.34,distance=13.9;
 const objects={},animations=[],worlds=Object.fromEntries(Object.keys(SCENES).map(id=>[id,new THREE.Group()]));
 for(const root of Object.values(worlds))scene.add(root);
 const previewLayer=new THREE.Group();scene.add(previewLayer);let previewCard=null;
 const world=worlds.living;let activeScene='living',washUntil=0;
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
 function group(parent=world){const g=new THREE.Group();parent.add(g);return g;}
 function mesh(geo,m,parent,x=0,y=0,z=0){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 function box(w,h,d,m,parent,x=0,y=0,z=0){return mesh(new THREE.BoxGeometry(w,h,d),m,parent,x,y,z);}
 const roundedCache=new Map();function round(w,h,d,r,m,parent,x=0,y=0,z=0){const key=[w,h,d,r].join(',');let geo=roundedCache.get(key);if(!geo){const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);geo=new THREE.ExtrudeGeometry(s,{depth:Math.max(.01,d-r*2),bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:r*.6,bevelThickness:r,curveSegments:5});geo.translate(0,0,-d/2+r);roundedCache.set(key,geo);}return mesh(geo,m,parent,x,y,z);}
 function cyl(rt,rb,h,m,parent,x=0,y=0,z=0,segments=48){return mesh(new THREE.CylinderGeometry(rt,rb,h,segments),m,parent,x,y,z);}
 function sphere(sx,sy,sz,m,parent,x,y,z){const o=mesh(new THREE.SphereGeometry(1,24,16),m,parent,x,y,z);o.scale.set(sx,sy,sz);return o;}
 function register(id,g,label,point){g.userData.objectId=id;objects[id]={group:g,label,scene:OBJECTS[id].scene,point:new THREE.Vector3(...point)};return g;}
 function rod(from,to,r,m,parent){const a=new THREE.Vector3(...from),b=new THREE.Vector3(...to),v=b.clone().sub(a);const o=cyl(r,r,v.length(),m,parent);o.position.copy(a.add(b).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;}
 // A laid timber floor, plaster walls, and skirting create a continuous room.
 box(10,.17,9.5,walnut,world,0,-.08,.1);
 for(let row=0;row<23;row++){let z=-4.5+row*.416;for(let col=0;col<5;col++){let x=-5+col*2+(row%2?1:0);if(x+2>5)x=3;const plank=box(1.987,.045,.405,oak,world,x+1,.025,z+.2);plank.material=oak.clone();plank.material.color.setHSL(.095,.24,.59+rnd()*.045);}}
 box(10,5.3,.2,plaster,world,0,2.6,-4.6);box(.2,5.3,9.5,plaster,world,-5.1,2.6,.05);
 box(10,.15,.08,mat('#d9d4c3'),world,0,.12,-4.45);box(.08,.15,9.3,mat('#d9d4c3'),world,-4.95,.12,0);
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
 const picture=group();picture.position.set(-4.93,3.44,-.3);picture.rotation.x=.19;box(.065,1.3,1.06,walnut,picture);box(.07,1.17,.94,mat('#e9e1c8'),picture,.01,0,0);sphere(.017,.31,.25,mat('#9eac88'),picture,.055,-.08,-.08);sphere(.017,.23,.2,mat('#b5976c'),picture,.06,.2,.12);register('picture',picture,'挂歪的画',[-4.7,3.5,-.32]);
 // Door opens around its hinge instead of sliding.
 const doorway=group();doorway.position.set(-3.65,0,-4.36);box(1.27,2.65,.055,mat('#b8b3a1'),doorway,0,1.39,0);for(const x of [-.69,.69])box(.11,2.8,.18,mat('#d1c9b8'),doorway,x,1.4,.02);box(1.49,.11,.18,mat('#d1c9b8'),doorway,0,2.81,.02);const doorPivot=group(doorway);doorPivot.position.set(-.62,.07,.1);box(1.24,2.62,.095,mat('#a7ad98'),doorPivot,.62,1.31,0);for(const y of [.82,1.97]){box(.94,.91,.02,mat('#9aa48c'),doorPivot,.62,y,.06);box(.83,.8,.025,mat('#aab19c'),doorPivot,.62,y,.075);}cyl(.055,.055,.05,brass,doorPivot,1.09,1.22,.105).rotation.x=Math.PI/2;box(.16,.025,.04,brass,doorPivot,1.04,1.22,.155);register('door',doorway,'门',[-3.55,1.8,-4.02]);
 // A small wall clock gives the room another contextual word.
 const clock=group();clock.position.set(-1.64,3.37,-4.39);const rim=cyl(.28,.28,.055,walnut,clock);rim.rotation.x=Math.PI/2;const dial=cyl(.247,.247,.058,ceramic,clock,0,0,.012);dial.rotation.x=Math.PI/2;box(.012,.15,.01,black,clock,0,.065,.05);const hand=box(.1,.012,.012,black,clock,.044,-.008,.055);hand.rotation.z=-.3;register('clock',clock,'时钟',[-1.64,3.38,-4.12]);
 // A biscuit and an exaggerated dance make actions and adjectives visible.
 const cookie=group();cookie.position.set(.32,.975,.47);const cookieMat=mat('#c58d50',.88);const wholeCookie=cyl(.20,.20,.065,cookieMat,cookie);const bittenCookie=mesh(new THREE.CylinderGeometry(.20,.20,.065,40,1,false,.45,5.35),cookieMat,cookie);bittenCookie.visible=false;
 for(let i=0;i<8;i++){const angle=i*2.4,r=.06+rnd()*.08;sphere(.018,.008,.018,mat('#604331'),cookie,Math.cos(angle)*r,.037,Math.sin(angle)*r);}
 register('cookie',cookie,'小口啃饼干',[.32,1.18,.47]);
 const dancer=group();dancer.position.set(2.16,0,-1.67);const skin=mat('#c49472'),shirt=mat('#d6b578',.95),pants=mat('#69766c');
 sphere(.15,.18,.15,skin,dancer,0,1.43,0);sphere(.157,.075,.155,mat('#493c30'),dancer,0,1.56,-.02);round(.35,.44,.23,.07,shirt,dancer,0,1.05,0);
 for(const x of [-.055,.055])sphere(.012,.014,.008,black,dancer,x,1.45,.143);
 rod([-.09,.85,0],[-.15,.2,.04],.065,pants,dancer);round(.17,.08,.3,.03,black,dancer,-.15,.12,.1);const rightFoot=group(dancer);rightFoot.position.set(.09,.85,0);rod([0,0,0],[.13,-.65,-.05],.065,pants,rightFoot);round(.17,.08,.3,.03,black,rightFoot,.13,-.73,0);
 const leftArm=group(dancer),rightArm=group(dancer);leftArm.position.set(-.2,1.22,0);rightArm.position.set(.2,1.22,0);rod([0,0,0],[-.17,-.36,.06],.048,shirt,leftArm);sphere(.055,.065,.05,skin,leftArm,-.17,-.38,.06);rod([0,0,0],[.20,-.30,.03],.048,shirt,rightArm);sphere(.055,.065,.05,skin,rightArm,.2,-.32,.03);register('dancer',dancer,'夸张的舞步',[2.16,1.8,-1.67]);
 function sign(text,w,h,parent,x,y,z,color='#536b63') {const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#f3f1e8';ctx.fillRect(0,0,512,256);ctx.fillStyle=color;ctx.font='600 47px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const lines=text.split('\n');lines.forEach((line,i)=>ctx.fillText(line,256,128+(i-(lines.length-1)/2)*62));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}),parent,x,y,z);}
 // Laundromat: tiled walls, counters, a detergent bottle and a turning drum.
 const laundry=worlds.laundry,tile=mat('#dce1d6'),machineWhite=mat('#e8e9e2',.43),steel=mat('#81918d',.28,{metalness:.8});
 box(8,.16,8,tile,laundry,0,-.07,0);box(8,4.8,.16,mat('#c2cdbd'),laundry,0,2.4,-4);box(.16,4.8,8,plaster,laundry,-4,2.4,0);
 for(let x=-3.75;x<4;x+=.5)for(let z=-3.75;z<4;z+=.5)box(.484,.013,.484,mat((Math.round((x+z)*2)%2)?'#d2d8cb':'#e5e8dc'),laundry,x,.018,z);
 for(let y=.6;y<2.4;y+=.4)box(7.9,.012,.025,mat('#b4c3ae'),laundry,0,y,-3.89);
 sign('THE LAUNDRY ROOM\nWASH · RINSE · SPIN',3,.9,laundry,.2,3.55,-3.88);
 box(2.15,1.05,.08,mat('#dce9e5'),laundry,-2.5,3.4,-3.86);for(const x of [-3.6,-1.4])box(.055,1.12,.12,ceramic,laundry,x,3.4,-3.78);box(2.24,.05,.12,ceramic,laundry,-2.5,3.4,-3.78);
 const washer=group(laundry);washer.position.set(-.7,0,-1.04);round(2.2,1.93,1.7,.09,machineWhite,washer,0,1.05,0);box(2.25,.12,1.8,oak,washer,0,2.09,0);round(.64,.18,.08,.025,mat('#aebcaf'),washer,-.54,1.76,.88);sign('40°  COTTON',.62,.15,washer,.37,1.79,.90);
 const washerRim=cyl(.65,.65,.10,steel,washer,0,.94,.88);washerRim.rotation.x=Math.PI/2;const darkDrum=cyl(.56,.56,.1,mat('#344542'),washer,0,.94,.95);darkDrum.rotation.x=Math.PI/2;
 const laundryDrum=group(washer);laundryDrum.position.set(0,.94,1.03);for(let i=0;i<6;i++){const a=i*Math.PI/3;sphere(.16,.10,.055,mat(['#a5b7a2','#d2b9a1','#cdd6dc'][i%3]),laundryDrum,Math.cos(a)*.3,Math.sin(a)*.3,0);}const glass=mesh(new THREE.CircleGeometry(.53,48),mat('#aac5c4',.12,{transparent:true,opacity:.25}),washer,0,.94,1.08);glass.castShadow=false;register('washer',washer,'滚筒洗衣机',[-.7,1.22,.12]);
 const counter=group(laundry);round(2,1.95,1.7,.08,machineWhite,counter,1.56,1.04,-1.04);box(2.08,.12,1.8,oak,counter,1.56,2.09,-1.04);for(const x of [.92,1.54,2.16])box(.035,1.5,.035,mat('#d0d6c9'),counter,x,1.05,-.17);
 const detergent=group(laundry);detergent.position.set(1.75,2.18,-.89);round(.53,.66,.33,.09,mat('#72948b',.4),detergent,0,.35,0);cyl(.12,.12,.16,mat('#72948b'),detergent,-.10,.75,0);cyl(.13,.13,.09,mat('#d3b87c'),detergent,-.10,.87,0);sign('LAUNDRY\nDETERGENT',.42,.29,detergent,0,.39,.21);register('detergent',detergent,'洗衣液',[1.75,3.15,-.65]);
 const basket=group(laundry);basket.position.set(-2.6,0,1.05);const wicker=mat('#b49c72');for(let i=0;i<8;i++){const ring=mesh(new THREE.TorusGeometry(.5+i*.008,.017,6,40),wicker,basket,0,.12+i*.095,0);ring.rotation.x=Math.PI/2;}for(let i=0;i<20;i++){const a=i*Math.PI/10;rod([Math.cos(a)*.49,.1,Math.sin(a)*.49],[Math.cos(a)*.56,.8,Math.sin(a)*.56],.012,wicker,basket);}sphere(.43,.14,.4,mat('#9cad9d'),basket,0,.64,0);sphere(.35,.13,.3,cushion,basket,.06,.78,.02);register('basket',basket,'洗衣篮',[-2.6,1.05,1.05]);
 const pouring=group(laundry);pouring.visible=false;for(let i=0;i<8;i++)sphere(.018,.055,.018,mat('#a5cecc',.2),pouring,-1.13,2.25-i*.045,.18);
 // Outdoor ceremony: an aisle, guest benches and a flower-framed altar.
 const gardenWorld=worlds.garden;box(10,.15,10,mat('#99ab7a',1,{bumpMap:fabric,bumpScale:.06}),gardenWorld,0,-.06,0);
 const aisle=group(gardenWorld);box(1.75,.03,7.6,mat('#d9cdb2',.95),aisle,0,.045,.15);for(let z=-3.5;z<4;z+=.63)box(1.72,.015,.012,mat('#c6b99e'),aisle,0,.067,z);register('aisle',aisle,'婚礼花径',[0,.1,2.3]);
 for(let i=0;i<23;i++){const x=-4.8+i*.43;box(.15,1.15,.12,mat('#b1a58b'),gardenWorld,x,.61,-4.6);}for(const y of [.35,.94])box(9.9,.09,.08,mat('#b1a58b'),gardenWorld,0,y,-4.56);
 function flower(parent,x,y,z,scale=1){rod([x,0,z],[x,y,z],.013,mat('#677b49'),parent);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;sphere(.075*scale,.055*scale,.055*scale,mat(i%2?'#e3c9b1':'#eee4d1'),parent,x+Math.cos(a)*.06*scale,y+Math.sin(a)*.05*scale,z);}sphere(.035*scale,.035*scale,.035*scale,mat('#cbb77c'),parent,x,y,z+.03);}
 const arch=group(gardenWorld);for(const x of [-1.5,1.5]){box(.19,3.4,.20,mat('#e0d7c4'),arch,x,1.72,-2.9);box(.46,.13,.47,ceramic,arch,x,.1,-2.9);}const archTop=mesh(new THREE.TorusGeometry(1.5,.10,10,64,Math.PI),mat('#e0d7c4'),arch,0,3.4,-2.9);for(let i=0;i<24;i++){const a=i/23*Math.PI;const x=Math.cos(a)*1.5,y=3.4+Math.sin(a)*1.5;sphere(.17,.13,.12,leafMats[i%4],arch,x,y,-2.9);if(i%2===0)sphere(.10,.10,.10,mat('#eadbc7'),arch,x,y+.04,-2.77);}
 const altar=group(gardenWorld);altar.position.set(0,0,-2.55);round(1.9,.14,.95,.04,ceramic,altar,0,1.11,0);for(const x of [-.68,.68])box(.13,1,.7,mat('#ddd5c6'),altar,x,.58,0);const cloth=box(1.94,.025,1.02,mat('#efe9dc'),altar,0,1.2,.01);box(1.94,.42,.025,mat('#efe9dc'),altar,0,1,.51);box(.37,.05,.5,mat('#8b8068'),altar,0,1.25,.1);for(const x of [-.71,.71]){cyl(.035,.035,.25,ceramic,altar,x,1.37,0);sphere(.024,.05,.024,mat('#ecd595',.4,{emissive:'#e0a64a',emissiveIntensity:.5}),altar,x,1.54,0);}register('altar',altar,'婚礼圣坛',[0,1.8,-2.45]);
 const bouquet=group(gardenWorld);bouquet.position.set(1.95,0,-2.4);cyl(.24,.17,.6,ceramic,bouquet,0,.39,0);for(let i=0;i<12;i++){const a=i*2.4,r=.1+(i%3)*.06;flower(bouquet,Math.cos(a)*r,.9+rnd()*.22,Math.sin(a)*r,1.15);}register('bouquet',bouquet,'花束',[1.95,1.35,-2.4]);
 const benches=group(gardenWorld);for(const x of [-2.55,2.55])for(const z of [.5,2.05]){box(1.9,.11,.68,oak,benches,x,.57,z);box(1.9,.46,.09,oak,benches,x,.99,z-.3);for(const dx of [-.7,.7])box(.10,.51,.55,walnut,benches,x+dx,.29,z);}register('bench',benches,'宾客长椅',[2.55,1.1,2.05]);
 for(const side of [-1,1])for(let i=0;i<7;i++){const x=side*(3.8+rnd()*.5),z=-3.5+i*1.1;sphere(.43,.7,.44,leafMats[i%4],gardenWorld,x,.5,z);if(i%2===0)flower(gardenWorld,x,.95,z,1.3);}
 populateStudyScenes({worlds,group,box,cyl,sphere,round,rod,mat,oak,walnut,ceramic,plaster,sign,register});
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(-3,-3);let hovered=null,drag=null,dragging=false,frame=0,labelsVisible=true,paused=false,lastTime=performance.now();const keys=new Set();
 const el=renderer.domElement;
 function idOf(o){while(o){if(o.userData.objectId)return o.userData.objectId;o=o.parent;}return null;}
 function hit(x,y){pointer.set(x/innerWidth*2-1,-y/innerHeight*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(worlds[activeScene].children,true);for(const h of hits){let o=h.object,visible=true;while(o){if(!o.visible)visible=false;o=o.parent;}if(!visible||h.object.material?.transparent&&h.object.material.opacity<.9)continue;return idOf(h.object);}return null;}
 function setHover(id,e){if(id!==hovered){hovered=id;el.style.cursor=id?'pointer':'grab';callbacks.hover?.(id,e);}else if(id)callbacks.move?.(e);}
 el.style.cursor='grab';el.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw,pitch};dragging=false;el.setPointerCapture(e.pointerId);});
 el.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5){dragging=true;yaw=drag.yaw-dx*.004;pitch=THREE.MathUtils.clamp(drag.pitch+dy*.003,.06,.95);setHover(null,e);}}else setHover(hit(e.clientX,e.clientY),e);});
 el.addEventListener('pointerup',e=>{if(drag&&!dragging){callbacks.select?.(hit(e.clientX,e.clientY));}drag=null;dragging=false;});el.addEventListener('pointercancel',()=>{drag=null;dragging=false;});el.addEventListener('pointerleave',e=>setHover(null,e));
 el.addEventListener('wheel',e=>{e.preventDefault();distance=THREE.MathUtils.clamp(distance+e.deltaY*.008,3,19);},{passive:false});
 addEventListener('keydown',e=>{if(/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)||document.querySelector('dialog[open]'))return;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){keys.add(e.code);e.preventDefault();}});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
 function clearPreview(){for(const animation of animations)animation.update(1);animations.length=0;washUntil=0;previewCard=null;for(const item of [...previewLayer.children]){item.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();});previewLayer.remove(item);}}
 function reset(){clearPreview();target.set(0,1,activeScene==='living'?-.9:0);yaw=activeScene==='garden'?.25:.51;pitch=.34;distance=(activeScene==='laundry'?11.5:14)+(innerWidth<650?3:0);}
 function setScene(id){if(!worlds[id])return;activeScene=id;for(const[key,g]of Object.entries(worlds))g.visible=key===id;keys.clear();clearPreview();detergent.position.set(1.75,2.18,-.89);detergent.rotation.set(0,0,0);pouring.visible=false;dancer.position.y=0;dancer.rotation.set(0,0,0);leftArm.rotation.z=rightArm.rotation.z=0;mug.position.y=.96;mug.rotation.z=0;cookie.position.y=.975;cookie.rotation.z=0;washUntil=0;hovered=null;callbacks.hover?.(null);scene.background.set(id==='garden'?'#e4ebdf':'#e8ece5');reset();}
 function focus(id){const o=objects[id];if(!o)return;if(activeScene!==o.scene)setScene(o.scene);target.copy(o.point);target.y=Math.max(.9,target.y);if(id==='detergent')target.y=2.2;distance=id==='picture'?6:7;pitch=.23;yaw=id==='picture'?.9:.45;if(innerWidth<650)target.addScaledVector(new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),.9);}
 function objectAction(id){
  if(id==='picture'){const from=picture.rotation.x,to=Math.abs(from)>.05?0:.19;animations.push({start:performance.now(),duration:700,update:t=>picture.rotation.x=THREE.MathUtils.lerp(from,to,t)});return to?'crooked · 画又挂歪了':'straight · 画已经摆正';}
  if(id==='cookie'){const bitten=!bittenCookie.visible;wholeCookie.visible=!bitten;bittenCookie.visible=bitten;animations.push({start:performance.now(),duration:1100,update:t=>{cookie.position.y=.975+Math.sin(t*Math.PI)*.35;cookie.rotation.z=Math.sin(t*Math.PI)*.15;}});return 'nibble · 小口啃饼干';}
  if(id==='detergent'){animations.push({start:performance.now(),duration:2800,update:t=>{const k=Math.sin(t*Math.PI);detergent.position.set(1.75-2.75*k,2.18+.35*k,-.89+1.12*k);detergent.rotation.z=.95*k;pouring.visible=t>.32&&t<.68;if(t===1)pouring.visible=false;}});washUntil=performance.now()+7000;return 'pour detergent · 倒入洗衣液';}
  if(id==='washer'){washUntil=performance.now()+7000;return 'wash · 洗衣机开始转动';}
  if(id==='altar'){target.set(0,1.15,-2.25);distance=5.2;yaw=.02;pitch=.17;return 'at the altar · 站在婚礼圣坛前';}
  if(id==='lamp'){const on=lampLight.intensity===0;lampLight.intensity=on?7:0;shade.emissiveIntensity=on?1.1:.16;return on?'turn on · 打开灯':'turn off · 关灯';}if(id==='door'){const from=doorPivot.rotation.y,next=from>0?0:1.12;animations.push({start:performance.now(),duration:700,update:t=>{doorPivot.rotation.y=THREE.MathUtils.lerp(from,next,t);}});return next?'open · 打开门':'close · 关门';}if(id==='mug'){animations.push({start:performance.now(),duration:1500,update:t=>{mug.position.y=.96+Math.sin(t*Math.PI)*.65;mug.rotation.z=-Math.sin(t*Math.PI)*.2;}});return 'drink · 喝';}if(id==='book'){const from=cover.rotation.z,to=from<-.2?0:-2.3;animations.push({start:performance.now(),duration:650,update:t=>cover.rotation.z=THREE.MathUtils.lerp(from,to,t)});return to?'read · 翻开书阅读':'close · 合上书';}return '';}
 function gesture(effect){
  target.y=1;distance=innerWidth<650?5.9:4.7;
  const bits=[];const paper=effect==='papers'||effect==='mess', air=effect==='nose'||effect==='mouth', impact=effect==='impact', obstacle=effect==='sidestep';
  if(paper||air||impact||obstacle)for(let i=0;i<(paper?8:air?3:1);i++){
   const material=new THREE.MeshBasicMaterial({color:paper?['#b76f4f','#e8ca7c','#73947f'][i%3]:'#a56239',transparent:!paper});
   const geo=paper?new THREE.BoxGeometry(.14,.018,.10):obstacle?new THREE.BoxGeometry(.27,.25,.27):new THREE.TorusGeometry(.13,.016,8,24);
   const prop=new THREE.Mesh(geo,material);previewLayer.add(prop);bits.push(prop);
  }
  animations.push({start:performance.now(),duration:effect==='dance'?3200:2300,update:t=>{
   const pose=dancerPose(effect,t);dancer.position.set(2.16+pose.slide,pose.jump-pose.crouch,-1.67+pose.depth);dancer.rotation.set(0,pose.turn,pose.lean);leftArm.rotation.z=pose.left;rightArm.rotation.z=pose.right;rightFoot.rotation.x=pose.foot;
   bits.forEach((prop,i)=>{
    const q=Math.max(0,(t-.28-i*.024)/.42);prop.visible=t<1&&(obstacle||t>(impact?.53:.28));
    if(paper){const spread=Math.min(1,q);prop.position.set(2.38+Math.cos(i*2.4)*spread*(effect==='mess'?.53:1.0),Math.max(.075,1.15+.6*spread-1.85*spread*spread),-1.48+Math.sin(i*2.4)*spread*.65);prop.rotation.set(spread*i,0,i*.35+spread*2);}
    else if(obstacle)prop.position.set(2.18,.13,-1.22);
    else if(impact){prop.position.set(2.38,.055,-1.60);prop.rotation.x=Math.PI/2;prop.scale.setScalar(1+5*Math.max(0,t-.53));prop.material.opacity=Math.max(0,1-(t-.53)*3.8);}
    else {prop.position.set(2.16,(effect==='nose'?1.47:1.38)-pose.crouch,-1.50+q*.31);prop.scale.setScalar(.24+q*(effect==='nose'?.6:1.1));prop.material.opacity=Math.max(0,.8-q*.55);}
   });
  }});
 }
 function action(word){
  if(!word||!objects[word.object])return '';
  clearPreview();focus(word.object);const interaction=describeWordInteraction(word);
  if(interaction.kind==='gesture'){gesture(interaction.effect);return word.en+' · '+interaction.label;}
  if(interaction.kind==='action')return objectAction(word.object);
  const bounds=new THREE.Box3().setFromObject(objects[word.object].group);const point=bounds.getCenter(new THREE.Vector3());
  if(interaction.point){const size=bounds.getSize(new THREE.Vector3());point.set(...interaction.point.map((v,i)=>bounds.min.getComponent(i)+size.getComponent(i)*v));target.copy(point);target.y=Math.max(.45,target.y);distance=innerWidth<650?5.3:4.1;}
  const ring=new THREE.Mesh(new THREE.TorusGeometry(interaction.point ? .12 : .26,.018,8,36),new THREE.MeshBasicMaterial({color:'#a36237',transparent:true}));previewLayer.add(ring);ring.position.copy(point);ring.position.z+=.13;
  const title=String(word.en).slice(0,38),caption=String(interaction.kind==='card'?word.zh:interaction.label).slice(0,24);
  previewCard=sign(title+'\n'+caption,1.7,.59,previewLayer,point.x,point.y+.57,point.z+.34);previewCard.castShadow=false;previewCard.receiveShadow=false;
  animations.push({start:performance.now(),duration:1300,update:t=>{ring.scale.setScalar(1+.25*Math.sin(t*Math.PI*4));ring.material.opacity=.82;}});
  return word.en+' · '+interaction.label;
 }
 function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-lastTime)/1000,.04);lastTime=now;if(document.hidden)return;paused=!!document.querySelector('dialog[open]');if(paused)keys.clear();const fw=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),side=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));if(keys.has('KeyW')||keys.has('ArrowUp'))target.addScaledVector(fw,dt*2.3);if(keys.has('KeyS')||keys.has('ArrowDown'))target.addScaledVector(fw,-dt*2.3);if(keys.has('KeyA')||keys.has('ArrowLeft'))target.addScaledVector(side,-dt*2.3);if(keys.has('KeyD')||keys.has('ArrowRight'))target.addScaledVector(side,dt*2.3);target.x=THREE.MathUtils.clamp(target.x,-4,4);target.z=THREE.MathUtils.clamp(target.z,-3.5,4);camera.position.set(target.x+Math.sin(yaw)*distance*Math.cos(pitch),target.y+Math.sin(pitch)*distance,target.z+Math.cos(yaw)*distance*Math.cos(pitch));camera.lookAt(target);if(previewCard)previewCard.quaternion.copy(camera.quaternion);
  for(let i=animations.length-1;i>=0;i--){const a=animations[i],t=Math.min((now-a.start)/a.duration,1);a.update(t*t*(3-2*t));if(t===1)animations.splice(i,1);}
  if(now<washUntil)laundryDrum.rotation.z+=dt*3.5;
  renderer.render(scene,camera);if(frame++%3===0){const projected={};for(const [id,o]of Object.entries(objects)){const p=o.point.clone().project(camera);projected[id]={x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2,visible:o.scene===activeScene&&p.z>-1&&p.z<1&&Math.abs(p.x)<.95&&Math.abs(p.y)<.9};}callbacks.frame?.(projected,labelsVisible);}
 }
 addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));});setScene('living');requestAnimationFrame(animate);
 return {objects,focus,reset,action,clearPreview,setScene,toggleLabels:()=>labelsVisible=!labelsVisible,renderer,scene,camera};
}
