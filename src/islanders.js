// Short nonverbal character sounds. The text is only used to select an emotion.
window.IsleVoices=audio=>{
 let bus
 function stop(){
  if(bus&&audio.ctx){const t=audio.ctx.currentTime;bus.gain.cancelScheduledValues(t);bus.gain.setTargetAtTime(.0001,t,.011);bus=null}
 }
 const envelopes={
  greet:[[1,.93,.084,1],[1.12,1.32,.18,0]],
  talk:[[.91,1.1,.12,3],[1.1,1.04,.096,2],[1.09,.87,.19,0]],
  ask:[[.95,.78,.144,4],[.98,1.44,.226,2]],
  laugh:[[1.18,.95,.093,0],[1.29,1.05,.117,0],[1.1,.9,.153,2]],
  refuse:[[.86,1.16,.115,3],[1.13,.98,.135,1],[1.04,.7,.265,4]],
  rescue:[[.88,1.29,.154,0],[1.2,.81,.19,4]],
  bonk:[[1.07,1.72,.085,0],[1.36,.98,.11,2]]
 }
 const vowels=[[735,1230,2540],[404,1860,2470],[335,2210,2820],[329,869,2270],[508,1009,2250]]
 function chirp(v,line='',mode){
  const c=audio.ctx;if(!c)return
  stop()
  const hash=[...(v.id||'isle')].reduce((n,a)=>(n*31+a.charCodeAt(0))%973,0)
  const f=(v.id==='zzj'?143:v.id==='steward'?126:185+hash%119)*(.96+.08*Math.random())
  const type=mode||(line.includes('？')?'ask':line.includes('谢')?'laugh':line.length<13?'greet':'talk')
  const seq=envelopes[type]||envelopes.talk
  const comp=c.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;comp.connect(c.destination)
  const b=bus=c.createGain();b.gain.value=.27;b.connect(comp)
  let t=c.currentTime+.01
  seq.forEach(([p,q,d,n],i)=>{
   const s=c.createOscillator(),a=c.createGain(),pitch=f*(i%2?1.018:1)
   s.type='sawtooth';s.frequency.setValueAtTime(pitch*p,t);s.frequency.exponentialRampToValueAtTime(pitch*q,t+d*.9)
   a.gain.setValueAtTime(.00001,t);a.gain.linearRampToValueAtTime(.86,t+.022);a.gain.exponentialRampToValueAtTime(.0001,t+d+.044)
   s.connect(a)
   const form=vowels[(n+(hash%3===1?1:0))%5]
   form.forEach((hz,j)=>{
    const filter=c.createBiquadFilter(),level=c.createGain()
    filter.type='bandpass';filter.Q.value=4+j
    filter.frequency.setValueAtTime(hz*(v.id==='zzj'?.91:1.08),t)
    filter.frequency.linearRampToValueAtTime(hz*(1.05+.041*i),t+d)
    level.gain.value=[1.1,.66,.25][j]
    a.connect(filter);filter.connect(level);level.connect(b)
   })
   s.start(t);s.stop(t+d+.06)
   if(i===seq.length-1)s.onended=()=>{b.disconnect();comp.disconnect();if(b===bus)bus=null}
   t+=d+.022+(i===1?.025:0)
  })
 }
 return {stop,chirp}
}
window.IsleTown=function({state:s,world:w,scene,villagers,ITEMS:I},hooks){
 const {L,btn,el,say,panel,close,save,xp,add,toast,aff,route}=hooks
 const V=VOYAGE,gear=IsleGear,names=['南岸','森语农庄','星灯古港','观星灯塔',...V.islands.map(i=>i[0])]
 const regions=['region_home','region_grove','region_harbor','region_lighthouse']
 // Job, given name, local position, trade good, keepsake, first greeting, follow-up.
 const casts=[
 [
 ['守备长','岑舟',2.9,11,'wood','旧铜哨','听见三短一长，就是有人要上岸了。','哨子给你。离得远，听见它我也会回头。'],
 ['铁匠','乌木',-5,6,'crystal','小铁砧','别使蛮力，让锤子自己落下来。','试试锤柄，我给你缠了一圈软皮。'],
 ['裁缝','绫兰',5,-26,'cotton','红绒扣','衣服要留一指宽，才好往里塞毛衣。','这枚纽扣，是给你冬天的披风留的。'],
 ['渔童','阿满',19,16,'fish_bream','软木漂','我今天钓到一只鞋。是左脚的。','要是再钓到右脚那只，咱们就凑齐啦。']],
 [
 ['养蜂人','柚宁',-20,11,'tulip','琥珀蜜蜡','蜂箱旁别跑，它们刚睡醒。','蜂后今年挑了你送来的那种花。'],
 ['牧场主','黎婶',-24,18,'wheat','小牛铃','牛奶还热呢，你拿碗过来。','那头小牛跟着你的脚步声走。'],
 ['草药师','苍耳',-22,-2,'herb','香草签','清晨叶子上的露水，闻着像薄荷。','新做的药包放在了你的小篮子里。'],
 ['稻田画师','米青',-29,6,'rice','稻田小画','别动，你的影子刚好落在水里。','画里有只藏在稻穗后面的猫。']],
 [
 ['制帆师','白帆',24,30,'cotton','碎帆布','手指沿着线摸，就知道风往哪儿跑。','我把剩下的布缝成你的小旗了。'],
 ['调饮师','暮里',30,38,'berry','蓝玻璃杯','我的第一杯莓子汽水，差点掀了屋顶。','今天只加两颗莓子。你先尝。'],
 ['海图师','陆遥',34,36,'shell','退潮图','地图上空着的地方，未必没有路。','看，那里是退潮才露头的小路。'],
 ['船医','苏合',27,40,'potion','银药匙','我最怕的病人，是说自己没事的人。','药匙给你，给同行的人也留一瓶吧。']],
 [
 ['星象师','北辞',31,-39,'night_shroom','微光星盘','有颗星每天都迟到三分钟。','它又迟到了。今晚陪我再等一小会儿？'],
 ['弓匠','羽川',25,-35,'wood','翠羽箭','箭离弦时，别急着看靶子。','这一支的尾羽和你的披风很配。'],
 ['刻石人','石榴',35,-32,'crystal','山石印','石头里有裂缝，光才能进来。','我给你刻了一盏小灯。'],
 ['瞭望员','汐生',29,-28,'pearl','远望镜','上一班船的水手还欠我一首歌。','听见了吗？他真的在甲板上唱了。']],
 [
 ['雪橇手','冬生',-6,17,'resin','松木滑片','下坡时脚跟别离地。','风把我们的脚印都吹到一起了。'],
 ['汤屋婆婆','阿沅',6,-5,'tea','绣花手巾','冷透了先捂手，慢慢下水。','给你晒了条暖手巾。'],
 ['雪雕师','白榆',-11,-11,'crystal','冰兔','耳朵总雕歪，像不像你家那只灵狐？','你看，歪耳朵也挺好看。'],
 ['司炉人','小烬',-9,6,'wood','暖炉芯','火快灭的时候要留点空隙。','灰里还藏着一点火星，我替你存好了。']],
 [
 ['花笺师','樱禾',10,-1,'bloom','压花纸','落在纸上的花，可比树上的留得久。','寄信的人一定舍不得拆。'],
 ['风筝匠','纸鸢',-8,15,'cotton','燕尾线轮','走，咱们把风筝放到云后面去。','线头系在这儿了，替我拿稳。'],
 ['茶师','竹弦',0,-12,'herb','青瓷盏','第一泡闻香，第二泡才请你喝。','尝尝，今年的茶回甘很快。'],
 ['小提琴手','鹿音',15,6,'perfume','弦音盒','有个音我怎么拉都不对。','听，是风替我补上了那一拍。']],
 [
 ['潜水师','沫沫',0,13,'shell','螺纹哨','看泡泡往哪儿走，那里就是水面。','你下次来，我带你听礁石唱歌。'],
 ['盐工','夏叔',-18,7,'tomato','盐晶瓶','番茄上撒一点海盐，特别甜。','试试这一罐，晒足了七天。'],
 ['救生员','阿岚',18,-3,'wood','救生绳','水里觉得累了，就顺着绳子回岸。','结打好了。现在我放心些了。'],
 ['珊瑚学者','丹朱',7,-11,'pearl','珊瑚拓片','不要摘它，拿纸拓个影子就好。','这枝珊瑚比我爷爷年纪还大。']],
 [
 ['糖果师','栗秋',11,-4,'maple','糖纸星','糖浆拉成细丝才算熬好了。','这颗藏在袖口，别让小松鼠看见。'],
 ['木雕师','简朴',-11,0,'wood','枫木马','我小时候，也想骑着木马出海。','送给你，它可不怕水。'],
 ['林间信使','枫叶',3,18,'bun','落叶邮票','林子里有一条只送慢信的小路。','你寄出的那封，已经有人签收了。'],
 ['猎人','阿隼',0,-15,'apple','松果坠','弓先放下。小鹿在学走路。','我们等它跟上妈妈再出发。']]
 ]
 const paints=[0x366487,0xb15b36,0x80477d,0x329788,0x8f7244,0x98504f,0x447352,0x465996]
 const unlock=i=>i<4?!!s.regions[regions[i]]:L.visits.includes(i-4)
 const area=v=>v.town??(v.isle!=null?4+v.isle:Math.max(0,regions.indexOf(v.region)))
 function clear(x,z){
   if(w.getWalkHeight(x,z)<=.43)return false
   return !w.colliders.some(c=>c.box?x>c.minX-.45&&x<c.maxX+.45&&z>c.minZ-.45&&z<c.maxZ+.45:Math.hypot(x-c.x,z-c.z)<c.r+.55)
 }
 function position(v){
  if(v.initial)return
  let {homeX:x,homeZ:z}=v
  for(let n=0;n<340;n++){const X=x+Math.cos(n*2.4)*Math.sqrt(n)*.36,Z=z+Math.sin(n*2.4)*Math.sqrt(n)*.36
   if(clear(X,Z)){v.x=v.homeX=X;v.z=v.homeZ=Z;v.y=w.getWalkHeight(X,Z);v.initial=true;return}}
 }
 casts.forEach((rows,i)=>rows.forEach(([job,name,x,z,good,stamp,line,after],j)=>{
  const id='town'+i+'_'+j,variant=i*4+j
  const g=ISLE_PRINCESS.buildChibiPerson(paints[(i+j*3)%8],paints[(i+j+2)%8],0x483532,['top','straw','chef','cone'][(i*3+j)%4])
  gear.person(g,'local',variant);scene.add(g);g.visible=false;g.scale.setScalar(.93+.061*((i+j)%4))
  if(i>=4){x+=V.islands[i-4][1];z+=V.islands[i-4][2]}
  const v={id,name:job+' · '+name,role:'local',town:i,job,good,stamp,line,after,region:regions[i]||regions[0],homeX:x,homeZ:z,x,z,y:w.getWalkHeight(x,z),group:g,phase:2.5*variant,hopTimer:0,homeRot:0,order:{itemId:good,bonusMult:1.7}}
  villagers.push(v);if(unlock(i))position(v)
 }))
 L.keepsakes??={};L.townGifts??={};L.announced??={0:true}
 function index(){
   panel('岛民册　·　'+villagers.filter(v=>L.people[v.id].met).length+' / '+villagers.length,d=>{
    for(let i=0;i<8;i++){
     const list=villagers.filter(v=>area(v)===i),known=list.filter(v=>L.people[v.id].met).length
     btn(d,names[i]+'　'+(unlock(i)?known+' / '+list.length:i>=4?'尚未靠岸':'等待通桥'),()=>directory(i),'row5',!unlock(i))
    }
   })
 }
 function directory(i){
  panel(names[i]+'　·　岛民',d=>{
    btn(d,'返回群岛',index)
    const list=villagers.filter(v=>area(v)===i)
    const count=list.filter(v=>L.keepsakes[v.id]).length
    el(d,'p','纪念物 '+count+' / 4　·　完成四位新朋友的心愿')
    if(count===4&&!L.townGifts[i])btn(d,'收下谢礼 · 60 金和药水',()=>{L.townGifts[i]=true;s.coins+=60;add('potion',1);xp(30);save();directory(i)},'gold')
    for(const v of list){const f=L.people[v.id],kept=L.keepsakes[v.id]
     btn(d,v.name+'　♡ '+f.aff+'　'+(kept?'✧ '+v.stamp:f.met&&v.order?'想要 '+I[v.order.itemId].name:'引路'),()=>route(v.x,v.z,v.name),'row5')}
  })
 }
 function greet(v,options){
   const done=L.keepsakes[v.id],f=L.people[v.id]
   if(done&&f.aff>=12)options.push(['换一份特产',()=>{s.coins-=15;L.daily['local'+v.id]=true;add(['egg','herb','fish_bream','crystal','resin','bloom','shell','maple'][v.town],1);save();toast('收到一份本地特产')},s.coins<15||L.daily['local'+v.id]])
   if(!done)options.push(['送'+I[v.good].name+' · 换纪念物',()=>{
     if(!s.bag[v.good]||L.keepsakes[v.id])return
     s.bag[v.good]--;L.keepsakes[v.id]=true;L.daily['order'+v.id]=true;f.aff=Math.min(100,f.aff+8);s.stats.orders++;s.coins+=Math.round(I[v.good].sell*1.35);xp(14);save();say(v,v.after);toast('收进纪念册　'+v.stamp)
    },!s.bag[v.good]])
   return done?v.after:v.line
 }
 function tick(){
  for(let i=1;i<8;i++)if(unlock(i)&&!L.announced[i]){
    for(const v of villagers)if(v.town===i)position(v)
    if(villagers.some(v=>v.town===i&&!v.initial))continue
    L.announced[i]=true;toast(names[i]+'　·　有四位新朋友等你认识')
  }
 }
 return {clear,greet,index,unlock,area,names,tick,available:v=>!!s.regions[v.region]&&unlock(area(v))}
}
