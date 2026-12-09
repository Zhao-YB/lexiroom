export const EXTRA_SCENES={
 kitchen:{name:'公寓厨房',en:'The kitchen',eyebrow:'COOK · CLEAN · TASTE',title:['在厨房里，','把单词尝一遍。'],description:'围裙、平底锅、汤碗和食物，把动作放进日常。'},
 clinic:{name:'诊所与人体教室',en:'The clinic',eyebrow:'BODY · FEELINGS · CARE',title:['看见身体，','记住它的表达。'],description:'用诊室物品和人体教学模型理解词义。'},
 theater:{name:'剧场与试镜',en:'The theater',eyebrow:'ON STAGE · IN CHARACTER',title:['走进剧场，','给情绪一个情境。'],description:'试镜、引座、舞台和人物反应，理解动作与抽象词。'},
 city:{name:'城市门厅',en:'The city atrium',eyebrow:'AN ORDINARY CITY DAY',title:['走进门厅，','在城市里认单词。'],description:'中庭、ATM 门厅、道路和公告牌，记住空间与事件。'},
 museum:{name:'自然与故事展馆',en:'The discovery museum',eyebrow:'NATURE · SCALE · STORIES',title:['看一场小展览，','认识更大的世界。'],description:'动物、冰川、展品和故事展示，连接具体与比喻。'},
};
export const EXTRA_OBJECTS=Object.fromEntries([
 ['living-ottoman','living','软垫凳'],['living-vacuum','living','吸尘器'],['living-doll','living','旧布娃娃'],['living-glass','living','冰水杯与杯垫'],['living-spout','living','茶壶壶嘴'],
 ['garden-gifts','garden','卡片气球与灯光'],['kitchen-pan','kitchen','水槽锅具与围裙'],['kitchen-food','kitchen','餐点与字母汤'],['clinic-bed','clinic','病床与急救箱'],['clinic-model','clinic','人体教学模型与镊子'],['theater-stage','theater','试镜舞台与剧本'],['theater-usher','theater','引座员与灯光台'],['city-atrium','city','中庭与 ATM 门厅'],['city-road','city','道路与搭车者'],['city-court','city','法庭公告牌'],['museum-animals','museum','动物与兽群展柜'],['museum-ice','museum','冰川与霜'],['museum-story','museum','故事板与展品'],
].map(([id,scene,label])=>[id,{scene,label}]));
