// Local classification only: no network calls, embedded personal word list or telemetry.
const rules=[
 [/中庭|门厅|公寓|复式|资格|抢劫|侵犯|厄运|偏执|即将发生/,'city-atrium','城市入口、公告和人物反应帮助建立情境。'],
 [/法庭/,'city-court','法庭公告与原句互相参照。'],[/搭便车|转向|避开/,'city-road','道路、行人和方向提示词义。'],
 [/洗涤|洗衣/,'detergent','洗衣机旁的洗涤剂。'],[/布料|织物|蓬松|毛茸茸|长袍|睡衣|发圈|腰围|睡眠/,'basket','洗衣篮和衣物，联系材质、穿着与睡衣聚会。'],
 [/擦洗|围裙|瓷砖|锅|刷子/,'kitchen-pan','厨房里的锅具、刷子和围裙。'],[/肉酱|锡箔|元音|吞咽|吞下|食物|汤|餐|汤匙/,'kitchen-food','餐台、食物与汤碗，结合原句理解动作或比喻。'],
 [/肠|肘|镊子|倾斜/,'clinic-model','人体教学模型和器具，供语言记忆使用。'],[/昏迷|伤口|恶心|凹陷|困境/,'clinic-bed','诊室的病床和急救箱，结合原句理解状态。'],
 [/松鼠|驼鹿|郊狼|兽群|驼峰/,'museum-animals','动物模型与兽群展示。'],[/冰川|霜/,'museum-ice','冰川模型与结霜表面。'],[/弹药|粉笔|全能/,'museum-story','展品与故事板，仅作语言记忆提示。'],
 [/试镜|情节|脚本|情景|等级|难以企及|糟糕|绝望/,'theater-stage','剧场试镜与人物表演；抽象词仍以原句含义为准。'],[/引座|老练|复杂|魅力/,'theater-usher','引座员与灯光台，区分人物特征和系统特征。'],
 [/情人节|充气|光芒|气场|衡量|大概/,'garden-gifts','卡片、气球与灯光作记忆提示；比喻义须结合原句。'],
 [/吸尘/,'living-vacuum','客厅整理时使用的吸尘器。'],[/软垫凳/,'living-ottoman','沙发旁没有靠背的软垫凳。'],[/杯垫|冷凝|缺陷/,'living-glass','冰水杯、杯垫及表面的水珠。'],[/壶嘴/,'living-spout','茶壶倒水时经过的壶嘴。'],[/破烂|可爱|怪异/,'living-doll','旧布娃娃的外观与人物感受。'],
 [/缓冲|拍松|使蓬松|琐事操心/,'cushion','整理抱枕，理解动作与比喻。'],[/鲁莽|随意|撒满|散播|喧闹|跺脚|紧握|怪人|动作|喷鼻|打嗝|粗暴/,'dancer','朋友的动作与反应；夸张舞步只是记忆入口。'],
];
export function placePersonalWord(row){const text=row.zh||'';const match=rules.find(([pattern])=>pattern.test(text));return match?{object:match[1],context:match[2]}:{object:'sofa',context:'沙发上的朋友谈心。结合原句理解人物关系、感受与抽象表达。'};}
function hash(text){let value=2166136261;for(const char of text)value=Math.imul(value^char.charCodeAt(0),16777619);return(value>>>0).toString(16);}
export function preparePersonalWords(rows,existing=[]){const result=[];const seen=new Set();for(const row of rows){const en=String(row.en||'').trim(),zh=String(row.zh||'').trim();if(!en||!zh)continue;const key=en.toLowerCase(),meaning=key+'\0'+zh;if(seen.has(meaning))continue;seen.add(meaning);const curated=existing.find(w=>w.id.startsWith('friends-')&&w.en.toLowerCase()===key);if(curated){result.push({...curated,sourceExample:[curated.sourceExample,row.sourceExample].filter(Boolean).join('\n'),source:row.source||curated.source});continue;}const place=placePersonalWord(row);const note=["courtroom's","glacier's"].includes(key)?'本句中的 ’s 是 is 的缩写，不是所有格。':key==='cushions'?'原句 cushions the blow 中是动词，表示减轻打击。':key==='steer'?'steer clear of 是“避开”的搭配。':'';result.push({id:'personal-'+hash(meaning),en,zh,ipa:String(row.ipa||''),pos:'',example:String(row.sourceExample||''),translation:'',sourceExample:String(row.sourceExample||''),source:String(row.source||'本地生词本'),...place,note,collection:'我的生词本'});}return result;}
