// Short nonverbal character sounds + Living islanders with homes, schedules, NPC-to-NPC banter & progressive side quests.
window.IsleVoices=audio=>{
 let bus
 function stop(){
  if(bus&&audio.ctx){const t=audio.ctx.currentTime;bus.gain.cancelScheduledValues(t);bus.gain.setTargetAtTime(.0001,t,.015);bus=null}
 }
 // Expressive cozy pentatonic syllable contours: [startRatio, endRatio, durationSec]
 const patterns={
  greet: [[1.00, 1.06, .085], [1.25, 1.34, .115], [1.50, 1.54, .105]],
  talk:  [[1.00, 1.04, .072], [1.125, 1.18, .076], [1.25, 1.20, .082], [1.00, 1.08, .088]],
  ask:   [[1.00, 0.96, .080], [1.125, 1.25, .090], [1.25, 1.62, .135]],
  laugh: [[1.125, 1.22, .068], [1.333, 1.44, .068], [1.50, 1.62, .072], [1.667, 1.78, .095]],
  refuse:[[1.125, 1.00, .090], [0.89, 0.78, .125]],
  rescue:[[1.00, 1.05, .075], [1.25, 1.30, .075], [1.50, 1.58, .085], [2.00, 2.04, .140]],
  bonk:  [[1.35, 0.82, .065], [1.15, 1.65, .095]]
 }
 function chirp(v,line='',mode){
  const c=audio.ctx;if(!c||audio.muted)return
  if(c.state==='suspended')c.resume()
  stop()
  const id=v?.id||'isle'
  const hash=[...id].reduce((n,a)=>(n*31+a.charCodeAt(0))%997,0)
  // Bright, pleasant musical registers (zero low buzzing/mooing!)
  const penta=[330.0, 370.0, 392.0, 440.0, 493.88, 523.25, 587.33]
  const base=(id==='santa'?293.66:id==='zzj'?349.23:id==='steward'?329.63:penta[2+(hash%5)])*(.98+.04*Math.random())
  const type=mode||(line.includes('？')||line.includes('?')?'ask':(line.includes('哈哈')||line.includes('谢')||line.includes('开心'))?'laugh':line.length<12?'greet':'talk')
  const seq=patterns[type]||patterns.talk

  // Warm soft lowpass bus for silky celesta/kalimba timbre
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;lp.Q.value=0.7
  const b=bus=c.createGain();b.gain.value=.22
  b.connect(lp);lp.connect(c.destination)

  let t=c.currentTime+.012
  seq.forEach(([r0,r1,dur],i)=>{
   const jitter=1+((hash+i*17)%7-3)*.008
   const f0=base*r0*jitter,f1=base*r1*jitter
   // Pure fundamental (sine) + gentle sparkling harmonic (triangle at 2x)
   const o1=c.createOscillator(),o2=c.createOscillator()
   const g1=c.createGain(),g2=c.createGain()
   o1.type='sine';o2.type='triangle'
   o1.frequency.setValueAtTime(f0,t);o1.frequency.exponentialRampToValueAtTime(Math.max(120,f1),t+dur*.85)
   o2.frequency.setValueAtTime(f0*2,t);o2.frequency.exponentialRampToValueAtTime(Math.max(240,f1*2),t+dur*.85)

   // Crisp rounded bell/marimba syllable envelope
   g1.gain.setValueAtTime(.0001,t)
   g1.gain.linearRampToValueAtTime(.52,t+.014)
   g1.gain.exponentialRampToValueAtTime(.0001,t+dur+.045)

   g2.gain.setValueAtTime(.0001,t)
   g2.gain.linearRampToValueAtTime(id==='zzj'?.12:.18,t+.010)
   g2.gain.exponentialRampToValueAtTime(.0001,t+dur*.75)

   o1.connect(g1);g1.connect(b)
   o2.connect(g2);g2.connect(b)
   o1.start(t);o2.start(t)
   o1.stop(t+dur+.06);o2.stop(t+dur+.06)
   if(i===seq.length-1)o1.onended=()=>{b.disconnect();lp.disconnect();if(b===bus)bus=null}
   t+=dur+.028
  })
 }
 return {stop,chirp}
}

window.IsleTown=function({state:s,world:w,scene,villagers,ITEMS:I},hooks){
 const {L,btn,el,say,panel,close,save,xp,add,toast,aff,route}=hooks
 const V=VOYAGE,gear=IsleGear,names=['南岸','森语农庄','星灯古港','观星灯塔',...V.islands.map(i=>i[0])]
 const regions=['region_home','region_grove','region_harbor','region_lighthouse']
 const casts=[
 [
 ['守备长','岑舟',1.8,13.5,'wood','旧铜哨','听见三短一长，就是有人要上岸了。','哨子给你。离得远，听见它我也会回头。'],
 ['铁匠','乌木',4.2,8.6,'crystal','小铁砧','别使蛮力，让锤子自己落下来。','试试锤柄，我给你缠了一圈软皮。'],
 ['裁缝','绫兰',5.2,-25.8,'cotton','红绒扣','衣服要留一指宽，才好往里塞毛衣。','这枚纽扣，是给你冬天的披风留的。'],
 ['渔童','阿满',17.2,15.2,'fish_bream','软木漂','我今天钓到一只鞋。是左脚的。','要是再钓到右脚那只，咱们就凑齐啦。']],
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

 // Real home cottages + afternoon social spots for core 4-region residents
 const homeMap={
  town0_0:{hx:4.2,hz:-4.2,sx:-1.5,sz:8.5},
  town0_1:{hx:-6.0,hz:3.0,sx:-2.6,sz:8.2},
  town0_2:{hx:-4.6,hz:26.8,sx:-1.6,sz:-29.5},
  town0_3:{hx:-8.6,hz:36.2,sx:16.5,sz:15.2},
  town1_0:{hx:-19.6,hz:16.2,sx:-23.0,sz:13.2},
  town1_1:{hx:-20.4,hz:18.5,sx:-24.2,sz:13.5},
  town1_2:{hx:-29.0,hz:-5.0,sx:-26.5,sz:3.5},
  town1_3:{hx:-29.6,hz:-7.2,sx:-27.6,sz:3.8},
  town2_0:{hx:24.0,hz:35.2,sx:29.5,sz:34.2},
  town2_1:{hx:32.2,hz:36.2,sx:31.5,sz:32.5},
  town2_2:{hx:23.4,hz:37.0,sx:30.6,sz:34.4},
  town2_3:{hx:31.8,hz:37.6,sx:32.6,sz:32.2},
  town3_0:{hx:26.0,hz:-34.8,sx:29.8,sz:-31.6},
  town3_1:{hx:25.2,hz:-36.6,sx:27.6,sz:-33.0},
  town3_2:{hx:33.2,hz:-30.5,sx:28.8,sz:-33.2},
  town3_3:{hx:33.8,hz:-32.0,sx:30.8,sz:-31.2}
 }

 // 8 Progressive Resident Side Quests (unlock naturally with regions!)
 const SIDE_QUESTS=[
  {id:'sq_shoe',town:0,npc:'town0_3',title:'阿满的右脚船靴',desc:'帮渔童阿满带 2 条【樱花鲷】，顺便帮他打听海里的另一只鞋。',req:{fish_bream:2},coins:60,items:{bait:2},aff:10,
   intro:'扬扬姐姐！我上次钓到左脚鞋之后，总觉得浅湾里还有东西闪闪发亮。能带两条樱花鲷给我当饵料吗？',
   doneText:'太棒了！刚才一拉线真拽上来一只装着秘制星饵的铜盒，分你两份星饵和零花钱！'},
  {id:'sq_coat',town:0,npc:'town0_2',title:'绫兰的雪夜披风',desc:'帮裁缝绫兰收集 2 份【云绒棉花】和 1 颗【晨露甜莓】调染新料，完成后缝制雪绒御寒披风永久优惠！',req:{cotton:2,berry:1},coins:55,items:{tea:2},aff:12,
   intro:'暴雪天快到了，我想试一种更保暖的雪绒织法。能帮我找两份云绒棉花和一颗甜莓试色吗？做好了以后给你优惠价！',
   doneText:'这抹冬日暖色太衬你的头发了！以后找我缝【雪绒御寒披风】直接给你减免 60 金！'},
  {id:'sq_forge',town:0,npc:'town0_1',title:'铁匠的淬火试炉',desc:'帮铁匠乌木带 3 根【暖木】和 2 块【紫晶矿】试炼新炉火，获赠稀有【星纹钢锭】！',req:{wood:3,crystal:2},coins:65,items:{star_ingot:1},aff:10,
   intro:'最近海盗越来越狡猾了，我打算试一炉星纹淬火。要是能帮我凑三根暖木和两块紫晶，头一块星纹钢锭就归你！',
   doneText:'好火候！这块【星纹钢锭】给你留着，不管是加固皇家金库还是锤子升星都用得上！'},
  {id:'sq_honey',town:1,npc:'town1_0',title:'柚宁的花蜜之约',desc:'[森语农庄] 帮养蜂人柚宁收集 2 朵【星夜郁金香】和 1 束【迷迭香草】。',req:{tulip:2,herb:1},coins:85,items:{maple:2,salve:1},aff:12,
   intro:'通桥后花田一下子热闹起来了！能帮我采两朵星夜郁金香和一束迷迭香给蜂群尝鲜吗？',
   doneText:'蜂群开心坏了！这几罐今年头一批甜糖浆和暖膏你收好，做菜加一点特别香！'},
  {id:'sq_soup',town:1,npc:'town1_1',title:'黎婶的暖胃鲜奶汤',desc:'[森语农庄] 在城堡厨房亲手做 1 份【奶油南瓜浓汤】送给牧场主黎婶。',req:{dish_pumpkin_soup:1},coins:95,items:{milk:3},aff:12,
   intro:'忙了一早上挤奶，老惦记城堡厨房里那股奶香南瓜汤的味儿……要是有空做一碗端来，婶子请你喝最鲜的头道奶！',
   doneText:'热乎乎的真鲜甜！这三瓶刚挤的鲜牛奶拿回去，顺带告诉你，酒馆那边晚上买汤价钱可高啦。'},
  {id:'sq_drink',town:2,npc:'town2_1',title:'暮里的古港招牌夜饮',desc:'[星灯古港] 帮调饮师暮里带 2 颗【晨露甜莓】和 1 枚【彩贝】布置吧台。',req:{berry:2,shell:1},coins:105,items:{bait:2,perfume:1},aff:12,
   intro:'古港重新开张啦！我想调一款限量星海莓果饮，还差两颗甜莓和一枚亮晶晶的彩贝当杯饰。',
   doneText:'干杯！第一批客人赞不绝口！这瓶春日香水和星饵送你，晚上逛夜市别忘了来找我聊！'},
  {id:'sq_chart',town:2,npc:'town2_2',title:'陆遥的退潮古图',desc:'[星灯古港] 带 2 枚【彩贝】或 1 颗【海珍珠】给海图师陆遥拼合潮汐藏宝图。',req:{shell:2},coins:95,items:{treasure_map:1},aff:12,
   intro:'我在退潮礁石上抄到半张旧航海图，需要两枚带潮纹的彩贝对照方向。能帮我找来吗？',
   doneText:'对上了！这竟然是一张标着海岛密藏的【海盗藏宝图】，给你去挖宝吧！'},
  {id:'sq_star',town:3,npc:'town3_0',title:'北辞的迟到之星',desc:'[观星灯塔] 带 2 朵【夜光灵菇】和 1 颗【海珍珠】帮星象师北辞校准星盘。',req:{night_shroom:2,pearl:1},coins:150,items:{amber_gem:1},aff:14,
   intro:'那颗每天迟到三分钟的星星今晚离灯塔最近，可我的星盘缺两朵夜光灵菇和一颗海珍珠做镜面反射……',
   doneText:'看见了！它穿过云层了！这枚珍藏多年的【古海琥珀】送给你，谢谢你陪我看星星。'}
 ]

 // Living NPC-to-NPC Banter Pairs (creates a truly alive mini-world!)
 const SOCIAL_PAIRS=[
  {a:'town0_0',b:'town0_1',lines:[
   ['乌木，上次那面海盗木盾砍出豁口没？','早给你敲平啦，再淬遍火能多顶两年。'],
   ['昨晚巡夜我好像听见圣诞树那边有铃铛响。','真的假的？该不会是圣诞老人偷偷来送礼了吧！'],
   ['今天海面风平浪静，你可以歇会儿了。','正好烤个红薯吃，扬扬过来分她一半。']
  ]},
  {a:'town0_2',b:'town0_3',lines:[
   ['阿满，今天又钓到哪只鞋啦？','哈哈绫兰姐，这回钓到一顶草帽，差点以为是大鱼！'],
   ['入冬海风大，记得把衣领扣紧。','知道啦，我还攒钱想买你缝的新围巾呢。'],
   ['刚才看见 ZZJ 在面包房门口排了好久队。','嘘，肯定是偷偷给扬扬买刚出炉的热面包呢。']
  ]},
  {a:'baker',b:'post',lines:[
   ['栗子，刚出炉的肉桂面包趁热拿一个！','谢谢南希姐！送完城堡这趟信刚好当点心。'],
   ['鸡舍那三只母鸡今早差点集体越狱，笑死我了。','哈哈，肯定是闻到你烤面包的香味了！'],
   ['今天邮筒里又塞满来信了吧？','嗯，感觉岛上住的人越来越像一家人了。']
  ]},
  {a:'town1_0',b:'town1_1',lines:[
   ['黎婶，新采的蜂蜜配你家热牛奶绝配！','那今晚收工你可一定来我家喝一碗。'],
   ['小牛今天又偷偷跑去闻郁金香了。','哈哈，连它都知道森语农庄的花香！']
  ]},
  {a:'town1_2',b:'town1_3',lines:[
   ['米青，别光顾着画水田，露水重当心受凉。','苍耳哥放心，画完这只稻穗后的小猫我就回屋。']
  ]},
  {a:'town2_1',b:'town2_3',lines:[
   ['苏合，今晚别又熬到天亮，来杯热莓子茶。','你少往汽水里加冰块我就少操点心啦。']
  ]},
  {a:'town2_0',b:'town2_2',lines:[
   ['陆遥，你那张退潮图真标出新航路啦？','等下次大退潮，咱们请船长奥文开船去探探！']
  ]},
  {a:'town3_0',b:'town3_3',lines:[
   ['汐生，今晚灯塔的星光能照多远？','海那边来的船老远就能看见，今晚风也温柔。']
  ]}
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
 const jobHats={守备长:'top',铁匠:'cap',裁缝:'straw',渔童:'straw',养蜂人:'straw',牧场主:'straw',草药师:'cone',稻田画师:'cap',制帆师:'cap',调饮师:'top',海图师:'top',船医:'chef',星象师:'cone',弓匠:'cap',刻石人:'cap',瞭望员:'top'}
 casts.forEach((rows,i)=>rows.forEach(([job,name,x,z,good,stamp,line,after],j)=>{
  const id='town'+i+'_'+j,variant=i*4+j
  const hairCol=[0x3a2824,0x593a2b,0x272a36,0x6e4a35,0x4b3540][variant%5]
  const g=ISLE_PRINCESS.buildChibiPerson(paints[(i+j*3)%8],paints[(i+j+2)%8],hairCol,jobHats[job]||['top','straw','chef','cone'][(i*3+j)%4])
  gear.person(g,'local',variant,job);scene.add(g);g.visible=false;g.scale.setScalar(j===3&&i===0?.86:(.93+.055*((i+j)%4)))
  if(i>=4){x+=V.islands[i-4][1];z+=V.islands[i-4][2]}
  const hm=homeMap[id]
  const v={id,name:job+' · '+name,role:'local',town:i,job,good,stamp,line,after,region:regions[i]||regions[0],homeX:x,homeZ:z,houseX:hm?.hx,houseZ:hm?.hz,socialX:hm?.sx,socialZ:hm?.sz,x,z,y:w.getWalkHeight(x,z),group:g,phase:2.5*variant,hopTimer:0,homeRot:0,order:{itemId:good,bonusMult:1.7}}
  villagers.push(v);if(unlock(i))position(v)
 }))
 L.keepsakes??={};L.townGifts??={};L.announced??={0:true};L.sideQuests??={}

 function sideQuestOf(v){return SIDE_QUESTS.find(q=>q.npc===v.id&&unlock(q.town))}
 function canCompleteSQ(q){return Object.entries(q.req).every(([k,n])=>(s.bag[k]||0)>=n)}
 function sqStatus(id){return L.sideQuests[id]||0} // 0=unseen, 1=accepted, 2=done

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
   if(count===4&&!L.townGifts[i])btn(d,'收下谢礼 · 70 金和药水',()=>{L.townGifts[i]=true;s.coins+=70;add('potion',1);xp(32);save();directory(i)},'gold')
   for(const v of list){
    const f=L.people[v.id],kept=L.keepsakes[v.id],sq=sideQuestOf(v)
    const sqTag=sq?(sqStatus(sq.id)===2?' · 支线✓':sqStatus(sq.id)===1?' · 支线进行中':' · 有支线！'):''
    btn(d,v.name+'　♡ '+f.aff+'　'+(kept?'✧ '+v.stamp:f.met&&v.order?'想要 '+I[v.order.itemId].name:'引路')+sqTag,()=>route(v.x,v.z,v.name),'row5')
   }
  })
 }

 function greet(v,options){
  const done=L.keepsakes[v.id],f=L.people[v.id],sq=sideQuestOf(v)
  if(sq&&sqStatus(sq.id)<2){
   if(sqStatus(sq.id)===0){
    options.push(['★ 支线委托 · '+sq.title,()=>{L.sideQuests[sq.id]=1;save();say(v,sq.intro);toast('已接取支线：'+sq.title)}])
   }else{
    const reqStr=Object.entries(sq.req).map(([k,n])=>I[k].name+'×'+n).join('+')
    options.push(['★ 交付支线（'+reqStr+'）',()=>{
     if(!canCompleteSQ(sq))return
     for(const [k,n]of Object.entries(sq.req))s.bag[k]-=n
     L.sideQuests[sq.id]=2;s.coins+=sq.coins;aff(v,sq.aff);xp(36)
     const got=[]
     for(const [k,n]of Object.entries(sq.items||{})){add(k,n);got.push(I[k].name+'×'+n)}
     save();say(v,sq.doneText)
     toast('★ 支线完成【'+sq.title+'】 +'+sq.coins+' 金 '+(got.length?'· '+got.join(' '):''))
    },!canCompleteSQ(sq)])
   }
  }
  if(done&&f.aff>=12)options.push(['换一份特产 · 18 金',()=>{s.coins-=18;L.daily['local'+v.id]=true;add(['egg','herb','fish_bream','crystal','resin','bloom','shell','maple'][v.town],1);save();toast('收到一份本地特产')},s.coins<18||L.daily['local'+v.id]])
  if(!done)options.push(['送'+I[v.good].name+' · 换纪念物',()=>{
   if(!s.bag[v.good]||L.keepsakes[v.id])return
   s.bag[v.good]--;L.keepsakes[v.id]=true;L.daily['order'+v.id]=true;f.aff=Math.min(100,f.aff+8);s.stats.orders++;s.coins+=Math.round(I[v.good].sell*1.35);xp(14);save();say(v,v.after);toast('收进纪念册　'+v.stamp)
  },!s.bag[v.good]])
  return done?v.after:v.line
 }

 function listSideQuests(){return SIDE_QUESTS.filter(q=>unlock(q.town))}

 function tick(){
  for(let i=1;i<8;i++)if(unlock(i)&&!L.announced[i]){
   for(const v of villagers)if(v.town===i)position(v)
   if(villagers.some(v=>v.town===i&&!v.initial))continue
   L.announced[i]=true;toast(names[i]+'　·　有四位新邻居与全新支线等你认识')
  }
 }
 return {clear,greet,index,unlock,area,names,tick,listSideQuests,sqStatus,SOCIAL_PAIRS,available:v=>!!s.regions[v.region]&&unlock(area(v))}
}
