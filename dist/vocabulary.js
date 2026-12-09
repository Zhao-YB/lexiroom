import {EXTRA_SCENES,EXTRA_OBJECTS} from './scene-catalog.js';
export const CATALOG_VERSION = 3;
export const SCENES = {
  living: { name: '朋友的客厅', en: 'The living room', eyebrow: 'WORDS FROM EVERYDAY MOMENTS', title: ['把一句对白，', '变成眼前的画面。'], description: '啃一口饼干，摆正挂画，看看夸张的舞步。' },
  laundry: { name: '自助洗衣房', en: 'The laundry room', eyebrow: 'A FRESH START', title: ['把洗衣服，', '变成一次英语练习。'], description: '找到洗衣液，倒入洗衣机，启动一轮洗涤。' },
  garden: { name: '花园婚礼', en: 'The wedding garden', eyebrow: 'A MOMENT TO REMEMBER', title: ['沿着花径，', '走到婚礼的圣坛。'], description: '把 altar 和婚礼仪式的位置、画面联系起来。' },
  ...EXTRA_SCENES,
};
export const OBJECTS = {...EXTRA_OBJECTS,...Object.fromEntries([
  ['sofa','沙发'],['cushion','抱枕'],['table','茶几'],['mug','咖啡杯'],['book','书'],['lamp','落地灯'],['plant','绿植'],['window','窗户'],['curtain','窗帘'],['chair','扶手椅'],['rug','地毯'],['shelf','书架'],['vase','花瓶'],['picture','挂歪的画'],['door','门'],['clock','时钟'],['tray','托盘'],['cookie','小口啃饼干'],['dancer','夸张的舞步'],
].map(([id,label])=>[id,{label,scene:'living'}]).concat([
  ['detergent',{label:'洗衣液',scene:'laundry'}],['washer',{label:'滚筒洗衣机',scene:'laundry'}],['basket',{label:'洗衣篮',scene:'laundry'}],
  ['altar',{label:'婚礼圣坛',scene:'garden'}],['bouquet',{label:'花束',scene:'garden'}],['aisle',{label:'婚礼花径',scene:'garden'}],['bench',{label:'宾客长椅',scene:'garden'}],
]))};
const original = [
 ['sofa','sofa','沙发','n.','/ˈsəʊfə/','Sit on the sofa and relax.','坐在沙发上，放松一下。'],
 ['sofa','sit','坐；坐下','v.','/sɪt/','Please sit down.','请坐下。'],
 ['cushion','cushion','抱枕；软垫','n.','/ˈkʊʃən/','This cushion is soft.','这个抱枕很柔软。'],
 ['table','coffee table','茶几','n.','/ˈkɒfi ˌteɪbəl/','The book is on the coffee table.','书在茶几上。'],
 ['mug','mug','马克杯；带柄杯','n.','/mʌɡ/','There is coffee in my mug.','我的杯子里有咖啡。'],
 ['mug','drink','喝；饮用','v.','/drɪŋk/','I drink coffee every morning.','我每天早上喝咖啡。'],
 ['book','book','书；书籍','n.','/bʊk/','This is my favorite book.','这是我最喜欢的书。'],
 ['book','read','阅读','v.','/riːd/','I like to read in the afternoon.','我喜欢在下午阅读。'],
 ['lamp','lamp','灯；台灯','n.','/læmp/','The lamp is next to the sofa.','灯在沙发旁边。'],
 ['lamp','turn on','打开（电器）','phrase','','Turn on the lamp, please.','请把灯打开。'],
 ['plant','plant','植物','n.','/plɑːnt/','This plant needs some water.','这株植物需要一些水。'],
 ['plant','water','给……浇水','v.','/ˈwɔːtə/','Remember to water the plant.','记得给植物浇水。'],
 ['window','window','窗户','n.','/ˈwɪndəʊ/','Sunlight comes through the window.','阳光透过窗户照进来。'],
 ['curtain','curtain','窗帘','n.','/ˈkɜːtən/','The curtains are made of linen.','这些窗帘是亚麻做的。'],
 ['chair','armchair','扶手椅','n.','/ˈɑːmtʃeə/','She is sitting in the armchair.','她正坐在扶手椅上。'],
 ['rug','rug','小地毯','n.','/rʌɡ/','The rug makes the room feel cozy.','地毯让房间显得舒适。'],
 ['shelf','bookshelf','书架','n.','/ˈbʊkʃelf/','Put the books on the bookshelf.','把书放在书架上。'],
 ['vase','vase','花瓶','n.','/vɑːz/','Put some flowers in the vase.','往花瓶里放一些花。'],
 ['picture','picture','图画；照片','n.','/ˈpɪktʃə/','There is a picture on the wall.','墙上有一幅画。'],
 ['door','door','门','n.','/dɔː/','Someone is at the door.','有人在门口。'],
 ['door','open','打开','v.','/ˈəʊpən/','Open the door, please.','请打开门。'],
 ['clock','clock','时钟','n.','/klɒk/','The clock is on the wall.','时钟在墙上。'],
 ['tray','tray','托盘','n.','/treɪ/','Carry the cups on a tray.','用托盘端杯子。'],
].map((a,i)=>({id:'seed-'+i,object:a[0],en:a[1],zh:a[2],pos:a[3],ipa:a[4],example:a[5],translation:a[6],introduced:1}));
const friends = [
  {id:'friends-altar',object:'altar',en:'altar',zh:'圣坛；祭坛',pos:'n.',ipa:'/ˈɔːltə/',example:'They stand together at the altar.',translation:'他们一起站在婚礼圣坛前。',context:'花园婚礼：花径尽头、仪式举行的地方就是 altar。',note:'leave someone at the altar 指在婚礼时抛下对方、临阵悔婚。不要与 alter（改变）混淆。',sourceExample:'Well, at least she had the chance to leave a man at the altar.',sourceTranslation:'好吧，至少她曾有机会在婚礼上抛下一个男人。'},
  {id:'friends-madcap',object:'dancer',en:'madcap',zh:'古怪疯狂的；胡闹的',pos:'adj.',ipa:'/ˈmædkæp/',example:'He does a madcap dance in the living room.',translation:'他在客厅里跳起一段胡闹的舞。',context:'朋友聚会：看这个人突然蹦跳、挥动手臂，记住一段 madcap dance。',note:'常形容滑稽、疯狂、冲动的行为或点子，不只是“狂热”。',sourceExample:'All right, you madcap gal!',sourceTranslation:'好吧，你这个疯丫头！'},
  {id:'friends-nibbley',object:'cookie',en:'nibbley',zh:'小口啃咬般的（剧中口语表达）',pos:'adj.',ipa:'',example:'She makes a nibbley noise as she eats.',translation:'她吃东西时发出小口啃咬般的声音。',context:'午后茶点：让饼干出现一个小缺口，联想轻轻啃食的样子。',note:'保留截图里的 nibbley。这里把它作为对白中的口语化构词学习；常用动词是 nibble（小口啃咬），可切换到旁边的词条一起记。',sourceExample:'That cute nibbley noise she makes when she eats.',sourceTranslation:'她吃东西时发出的那种可爱的小口啃咬声。'},
  {id:'friends-detergent',object:'detergent',en:'detergent',zh:'洗涤剂；洗衣液',pos:'n.',ipa:'/dɪˈtɜːdʒənt/',example:'Pour some detergent into the washing machine.',translation:'往洗衣机里倒一些洗涤剂。',context:'自助洗衣房：找到洗衣机旁的瓶子，再体验倒入洗衣液的动作。',note:'laundry detergent 指洗衣用的洗涤剂；detergent 不限于液体，也可以是洗衣粉等形式。',sourceExample:'Oh, hey. You must need detergent.',sourceTranslation:'哦，嘿，你肯定需要洗涤剂。'},
  {id:'friends-crooked',object:'picture',en:'crooked',zh:'歪斜的；不直的',pos:'adj.',ipa:'/ˈkrʊkɪd/',example:'The picture on the wall is crooked.',translation:'墙上的画挂歪了。',context:'客厅挂画：先观察画框的倾斜，再把它摆正，比较 crooked 和 straight。',note:'a crooked smile 是“歪歪的笑容”。形容词的 -ed 在这里单独发一个音节。',sourceExample:'Know what was great? The way his smile was kind of crooked.',sourceTranslation:'知道什么最棒吗？他笑起来有点歪歪的样子。'},
].map(w=>({...w,source:'《老友记》第一季 · 用户截图',featured:true,introduced:2}));
export const SEED_WORDS = [...original,...friends,{id:'friends-nibble',object:'cookie',en:'nibble',zh:'小口啃咬；一点点吃',pos:'v.',ipa:'/ˈnɪbəl/',example:'She nibbles on a biscuit.',translation:'她小口啃着一块饼干。',context:'每次只咬一小口，用小缺口记住 nibble。',note:'常见搭配：nibble on / at something。',introduced:2}];
export function validWords(data) {
  return Array.isArray(data)&&data.length<=2000&&data.every(w=>w&&typeof w.id==='string'&&w.id.length<=100&&Object.hasOwn(OBJECTS,w.object)&&['en','zh'].every(k=>typeof w[k]==='string'&&w[k].trim()&&w[k].length<=200)&&['pos','ipa','example','translation','context','note','source','sourceExample','sourceTranslation'].every(k=>w[k]===undefined||typeof w[k]==='string'&&w[k].length<=1000))&&new Set(data.map(w=>w.id)).size===data.length;
}
export function loadVocabulary(saved) {
  if(!saved||!validWords(saved.words))return {words:SEED_WORDS.map(w=>({...w})),learned:[],catalogVersion:CATALOG_VERSION};
  const words=saved.words.map(w=>({...w}));const previous=Number.isInteger(saved.catalogVersion)?saved.catalogVersion:1;
  for(const addition of SEED_WORDS){if(addition.introduced>previous&&!words.some(w=>w.id===addition.id||w.object===addition.object&&w.en.toLowerCase()===addition.en.toLowerCase()&&(!addition.sense||w.sense===addition.sense||w.zh===addition.zh)))words.push({...addition});}
  return {words,learned:(Array.isArray(saved.learned)?saved.learned:[]).filter(id=>words.some(w=>w.id===id)),catalogVersion:CATALOG_VERSION};
}
