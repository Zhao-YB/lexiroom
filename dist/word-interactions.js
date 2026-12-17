import {OBJECTS,SEED_WORDS} from './vocabulary.js';

// Rules describe reusable scene interactions. No imported wordbook data is bundled.
const objectNames = new Set(SEED_WORDS.filter(word=>word.pos==='n.').map(word=>word.object+':'+word.en.toLowerCase()));
const gestures = [
 ['madcap', '夸张舞步', /胡闹的|古怪疯狂/, 'dance'],
 ['stomp', '抬脚重落', /跺脚|重踩/, 'impact'],
 ['clench', '握紧双拳', /紧握|握拳|咬紧/, 'grip'],
 ['strew', '把纸片撒开', /撒满|散播|撒开/, 'papers'],
 ['reckless', '冲得太快，险些失去平衡', /鲁莽|冒失/, 'stumble'],
 ['haphazard', '把东西随意放乱', /随意|杂乱|无章/, 'mess'],
 ['rambunctious', '兴奋地连续蹦跳', /喧闹|吵闹/, 'bounce'],
 ['maneuver', '侧身绕开障碍', /机动|巧妙移动|动作/, 'sidestep'],
 ['snort', '从鼻子短促喷气', /喷鼻|鼻息/, 'nose'],
 ['belch', '打嗝，嘴边冒出一圈气', /打嗝|嗳气/, 'mouth'],
 ['kook', '做个古怪的姿势', /怪人|怪咖/, 'odd'],
 ['brutal', '用突然、笨重的动作提示「粗暴」', /粗暴|残酷/, 'abrupt'],
];
const actions = {
 'lamp:turn on':'开关灯','mug:drink':'举杯喝水','book:read':'翻开书阅读',
 'door:open':'推开门','picture:crooked':'对比歪斜与摆正','cookie:nibble':'啃一小口饼干',
 'detergent:detergent':'倒入洗衣液',
 'washer:wash':'启动洗衣机','washer:washing machine':'观察滚筒转动',
};
const details = {
 'altar:altar':['婚礼圣坛',[.5,.58,.5]],
 'living-glass:coaster':['杯底下的杯垫',[.5,.08,.5]],
 'living-glass:condensation':['冰杯外壁的冷凝水珠',[.86,.65,.52]],
 'living-glass:flaw':['检查杯子的边缘',[.5,.96,.5]],
 'living-spout:spout':['茶壶伸出的壶嘴',[.94,.78,.5]],
 'city-atrium:atrium':['开阔的中庭空间',[.5,.79,.5]],
 'city-atrium:vestibule':['较小的入口门厅',[.44,.44,.69]],
 'kitchen-pan:scrub':['锅旁的擦洗刷',[.44,.50,.72]],
 'kitchen-pan:apron':['灶台后挂着的围裙',[.25,.87,.23]],
 'clinic-model:elbows':['人体模型的肘部',[.35,.57,.5]],
 'clinic-model:intestine':['模型腹部的肠道',[.48,.48,.59]],
 'museum-ice:frost':['冰面上结霜的表层',[.6,.85,.59]],
};
export function describeWordInteraction(word) {
 const en=String(word.en||'').trim().toLowerCase(), key=word.object+':'+en;
 if(word.object==='dancer'){
  const gesture=gestures.find(([root])=>[root,root+'s',root+'ed',root+'ing',root.replace(/e$/,'')+'ing'].includes(en))||gestures.find(([, ,pattern])=>pattern.test(word.zh||''));
  if(gesture)return {kind:'gesture',effect:gesture[3],label:gesture[1]};
 }
 if(actions[key])return {kind:'action',label:actions[key]};
 if(key==='cookie:nibbley')return {kind:'detail',label:'茶点里的饼干',point:[.54,.95,.5]};
 if(details[key])return {kind:'detail',label:details[key][0],point:details[key][1]};
 if(objectNames.has(key))return {kind:'object',label:OBJECTS[word.object].label};
 return {kind:'context'};
}

export function dancerPose(effect,t) {
 const a=t*Math.PI*2, e=Math.sin(Math.PI*t), beat=(center,width)=>Math.max(0,1-Math.abs(t-center)/width);
 const pose={jump:0,slide:0,depth:0,lean:0,turn:0,left:0,right:0,foot:0,crouch:0};
 switch(effect){
  case 'dance': return {...pose,jump:Math.abs(Math.sin(a*5))*.30*e,lean:Math.sin(a*5)*.22*e,turn:Math.sin(a*2.5)*.55*e,left:-Math.sin(a*5)*1.7*e,right:Math.cos(a*5)*1.55*e};
  case 'impact': return {...pose,foot:1.12*beat(.34,.28),crouch:.09*beat(.65,.16),left:-.35*e,right:.35*e};
  case 'grip': return {...pose,left:1.2*e,right:-1.25*e,lean:-.09*e,crouch:.035*e};
  case 'papers': return {...pose,lean:.3*e,right:1.9*beat(.4,.38),turn:-.42*e};
  case 'mess': return {...pose,lean:-.23*Math.sin(a*2)*e,left:1.1*beat(.25,.2),right:-1.35*beat(.6,.21)};
  case 'stumble': return {...pose,depth:.7*beat(.5,.45),lean:.49*beat(.53,.28),foot:.58*e,left:-1.45*e,right:1.48*e};
  case 'bounce': return {...pose,jump:.26*Math.abs(Math.sin(a*3))*e,left:-2*e,right:2*e};
  case 'sidestep': return {...pose,slide:.62*e,turn:-.57*e,foot:.60*Math.abs(Math.sin(a*2))*e,right:.42*e};
  case 'nose': return {...pose,crouch:.085*beat(.55,.2),turn:.24*e,lean:.14*beat(.49,.28)};
  case 'mouth': return {...pose,crouch:.07*e,lean:-.22*beat(.49,.23),right:-.92*e};
  case 'odd': return {...pose,turn:.68*e,lean:-.28*e,left:-2.05*e,right:-.35*e,foot:.55*e};
  case 'abrupt': return {...pose,crouch:.16*beat(.58,.29),lean:.35*beat(.55,.27),left:-.82*beat(.56,.21),right:.89*beat(.56,.21)};
  default: return pose;
 }
}
