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
 ['汤屋婆婆','阿沅',6,-4,'tea','绣花手巾','冷透了先捂手，慢慢下水。','给你晒了条暖手巾。'],
 ['雪雕师','白榆',-11,-11,'crystal','冰兔','耳朵总雕歪，像不像你家那只灵狐？','你看，歪耳朵也挺好看。'],
 ['司炉人','小烬',-9,6,'wood','暖炉芯','火快灭的时候要留点空隙。','灰里还藏着一点火星，我替你存好了。'],
 ['雪山邮差','霜铃',4,16,'bun','暖手信封','刚翻过雪岭，信袋里还揣着热乎姜糖！','下次给晨曦港带信，我免费帮你顺路捎。'],
 ['冬日画手','砚雪',14,-2,'berry','雪雾水彩','温泉飘起的白雾，每次画都不一样。','这幅画里添了你的小披风，暖多了。']],
 [
 ['花笺师','樱禾',10,-1,'bloom','压花纸','落在纸上的花，可比树上的留得久。','寄信的人一定舍不得拆。'],
 ['风筝匠','纸鸢',-8,15,'cotton','燕尾线轮','走，咱们把风筝放到云后面去。','线头系在这儿了，替我拿稳。'],
 ['茶师','竹弦',0,-12,'herb','青瓷盏','第一泡闻香，第二泡才请你喝。','尝尝，今年的茶回甘很快。'],
 ['小提琴手','鹿音',15,6,'perfume','弦音盒','有个音我怎么拉都不对。','听，是风替我补上了那一拍。'],
 ['和果子匠','糯团',5,-9,'wheat','樱花团子签','刚蒸好的三色团子，趁着花瓣飘落吃最香！','给你留了两串最甜的红豆馅。'],
 ['赏樱旅人','清晏',-14,3,'tea','旧胶片壳','我追着花期坐了三趟船，这里开得最盛。','帮我和樱花林合张影吧，回头寄明信片给你。'],
 ['风铃少年','风铃',-3,19,'shell','玻璃风铃','我把每个人的心愿都系在风铃尾巴上啦！','风一起，整座岛都在替你加油呢。']],
 [
 ['潜水师','沫沫',0,13,'shell','螺纹哨','看泡泡往哪儿走，那里就是水面。','你下次来，我带你听礁石唱歌。'],
 ['盐工','夏叔',-18,7,'tomato','盐晶瓶','番茄上撒一点海盐，特别甜。','试试这一罐，晒足了七天。'],
 ['救生员','阿岚',18,-3,'wood','救生绳','水里觉得累了，就顺着绳子回岸。','结打好了。现在我放心些了。'],
 ['珊瑚学者','丹朱',7,-11,'pearl','珊瑚拓片','不要摘它，拿纸拓个影子就好。','这枝珊瑚比我爷爷年纪还大。'],
 ['贝壳琴师','汐音',-10,-8,'berry','海螺琴拨','把耳朵贴在螺口，能听见去年的海浪。','今晚潮水退了，我教你吹一段海湾小调。'],
 ['捡潮少女','青螺',13,12,'fish_bream','潮汐手账','每天退潮沙滩上都会多出不一样的小秘密。','你帮我找到的那枚彩贝，我画进手账第一页啦。']],
 [
 ['糖果师','栗秋',11,-4,'maple','糖纸星','糖浆拉成细丝才算熬好了。','这颗藏在袖口，别让小松鼠看见。'],
 ['木雕师','简朴',-11,0,'wood','枫木马','我小时候，也想骑着木马出海。','送给你，它可不怕水。'],
 ['林间信使','枫叶',3,18,'bun','落叶邮票','林子里有一条只送慢信的小路。','你寄出的那封，已经有人签收了。'],
 ['猎人','阿隼',0,-15,'apple','松果坠','弓先放下。小鹿在学走路。','我们等它跟上妈妈再出发。'],
 ['烘焙师','暖栗',6,8,'milk','烤栗纸袋','磨坊刚磨出的新面粉，拌上枫糖香透半座林子！','刚出炉的枫糖栗子饼，拿一颗暖暖手。']]
 ]

 // Real home cottages + afternoon social spots for ALL 4 core regions AND ALL 4 voyage islands!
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
  town3_3:{hx:33.8,hz:-32.0,sx:30.8,sz:-31.2},
  // 雾凇雪谷 (local offsets: 篝火 -8,9 / 温泉 9,-8 / 祭坛 0,0)
  town4_0:{hx:-6.5,hz:11.8,sx:3.5,sz:4.2},
  town4_1:{hx:5.2,hz:-4.5,sx:6.2,sz:-2.5},
  town4_2:{hx:-9.8,hz:7.2,sx:-4.2,sz:-3.5},
  town4_3:{hx:-8.8,hz:11.2,sx:-6.5,sz:8.0},
  town4_4:{hx:-5.2,hz:10.5,sx:4.2,sz:12.5},
  town4_5:{hx:4.8,hz:-3.2,sx:11.5,sz:-4.2},
  // 樱雨原 (local offsets: 篝火 -8,9 / 樱花鸟居 9,-8)
  town5_0:{hx:-6.2,hz:11.5,sx:6.5,sz:-3.2},
  town5_1:{hx:-9.8,hz:8.2,sx:-2.5,sz:8.5},
  town5_2:{hx:-5.5,hz:7.5,sx:4.8,sz:-6.5},
  town5_3:{hx:-7.2,hz:12.2,sx:8.2,sz:2.5},
  town5_4:{hx:4.2,hz:-4.5,sx:7.2,sz:-5.8},
  town5_5:{hx:-10.2,hz:10.2,sx:2.2,sz:3.5},
  town5_6:{hx:-5.0,hz:12.5,sx:5.5,sz:10.5},
  // 珊瑚湾 (local offsets: 篝火 -8,9 / 珊瑚礁 9,-8)
  town6_0:{hx:-6.2,hz:11.2,sx:5.5,sz:3.5},
  town6_1:{hx:-10.5,hz:8.5,sx:-5.2,sz:5.5},
  town6_2:{hx:-6.8,hz:7.2,sx:10.2,sz:2.2},
  town6_3:{hx:-5.2,hz:10.8,sx:6.5,sz:-5.2},
  town6_4:{hx:-9.5,hz:11.5,sx:-2.2,sz:-4.5},
  town6_5:{hx:-5.8,hz:12.5,sx:8.5,sz:6.2},
  // 琥珀森 (local offsets: 篝火 -8,9 / 风车磨坊 9,-8)
  town7_0:{hx:-6.2,hz:11.2,sx:7.2,sz:-2.2},
  town7_1:{hx:-10.2,hz:8.2,sx:-3.5,sz:2.2},
  town7_2:{hx:-5.2,hz:10.5,sx:3.5,sz:8.2},
  town7_3:{hx:-9.5,hz:11.8,sx:-1.8,sz:-6.5},
  town7_4:{hx:4.8,hz:-3.2,sx:6.2,sz:-3.8}
 }

 // 12 Progressive Resident Side Quests (8 core-island + 4 voyage-island story quests!)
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
  {id:'sq_chart',town:2,npc:'town2_2',title:'陆遥的退潮古图',desc:'[星灯古港] 带 2 枚【彩贝】给海图师陆遥拼合潮汐藏宝图。',req:{shell:2},coins:95,items:{treasure_map:1},aff:12,
   intro:'我在退潮礁石上抄到半张旧航海图，需要两枚带潮纹的彩贝对照方向。能帮我找来吗？',
   doneText:'对上了！这竟然是一张标着海岛密藏的【海盗藏宝图】，给你去挖宝吧！'},
  {id:'sq_star',town:3,npc:'town3_0',title:'北辞的迟到之星',desc:'[观星灯塔] 带 2 朵【夜光灵菇】和 1 颗【海珍珠】帮星象师北辞校准星盘。',req:{night_shroom:2,pearl:1},coins:150,items:{amber_gem:1},aff:14,
   intro:'那颗每天迟到三分钟的星星今晚离灯塔最近，可我的星盘缺两朵夜光灵菇和一颗海珍珠做镜面反射……',
   doneText:'看见了！它穿过云层了！这枚珍藏多年的【古海琥珀】送给你，谢谢你陪我看星星。'},
  {id:'sq_snow',town:4,npc:'town4_1',title:'雪夜汤屋的姜茶秘方',desc:'[雾凇雪谷] 帮汤屋婆婆阿沅采 2 份【雪松脂】和 1 杯【暖茶】，给泡完温泉的旅人熬暖身汤。',req:{resin:2,tea:1},coins:120,items:{salve:2,bun:2},aff:14,
   intro:'最近雪岭风大，过路的邮差和画手都冻得直搓手。姑娘，能帮婆婆捡两份雪松脂再带一杯暖茶来熏炉子吗？',
   doneText:'屋里一下子香透啦！这两罐汤屋秘制暖膏和热松饼你带上，什么时候冻着了就回来泡汤。'},
  {id:'sq_sakura',town:5,npc:'town5_0',title:'寄给春天的压花信',desc:'[樱雨原] 帮花笺师樱禾收集 2 份【樱瓣】和 1 份【云绒棉花】装帧樱雨花笺。',req:{bloom:2,cotton:1},coins:125,items:{perfume:1,tea:2},aff:14,
   intro:'赏樱旅人清晏想把今年第一场樱雨寄给远方的家人，可我的压花棉纸刚好用完啦，能帮我采两份樱瓣和一份棉花吗？',
   doneText:'花瓣夹进棉纸里还带着甜香呢！这瓶樱花香水和春茶送你，谢谢你帮我们留住这个春天。'},
  {id:'sq_coral',town:6,npc:'town6_3',title:'会唱歌的潮汐礁石',desc:'[珊瑚湾] 带 2 枚【彩贝】和 1 颗【海珍珠】给珊瑚学者丹朱，帮她和贝壳琴师记录海浪和声。',req:{shell:2,pearl:1},coins:135,items:{treasure_map:1,bait:2},aff:14,
   intro:'汐音说每逢大退潮，珊瑚礁缝里会传出像竖琴一样的声音。能帮我找两枚彩贝和一颗海珍珠做共鸣器吗？',
   doneText:'听见了！像整片海都在轻声哼歌！这张冲上礁石的藏宝图和星饵送给你当谢礼。'},
  {id:'sq_maple',town:7,npc:'town7_0',title:'松鼠偷走的枫糖罐',desc:'[琥珀森] 帮糖果师栗秋找 2 份【枫糖】和 1 颗【苹果】，补做磨坊茶会的琥珀糖星。',req:{maple:2,apple:1},coins:130,items:{bun:2,maple:2},aff:14,
   intro:'大事不好！我刚熬好的半罐枫糖被林子里的小松鼠连盖子抱跑啦……能帮我采两份枫糖和一颗苹果救急吗？',
   doneText:'呼——赶在暖栗的栗子饼出炉前熬好了！这袋热腾腾的糖星和点心快收好！'}
 ]

 // Living NPC-to-NPC Banter Pairs across ALL 4 core regions AND ALL 4 voyage islands!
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
  ]},
  // Voyage island living banter!
  {a:'town4_1',b:'town4_5',lines:[
   ['砚雪，画纸都沾上温泉雾气啦，先喝口热茶歇歇。','哈哈阿沅婆婆，就是这层薄雾画出来最温柔！'],
   ['今天晨曦港来的小姑娘披风真好看。','我偷偷把她也画进雪景角里啦。']
  ]},
  {a:'town4_0',b:'town4_4',lines:[
   ['霜铃，这回从雪岭背下来几大袋信呀？','沉着呢！要不借你雪橇载我一程回篝火边？']
  ]},
  {a:'town5_0',b:'town5_4',lines:[
   ['糯团，你蒸的樱花团子把风里的花香都抢光啦！','樱禾姐别笑我，给你留了最软的两串配茶喝！']
  ]},
  {a:'town5_3',b:'town5_5',lines:[
   ['清晏，你镜头里那片落樱拍到了吗？','拍到了！刚好配上你拉的那段副歌，绝了。']
  ]},
  {a:'town6_3',b:'town6_4',lines:[
   ['汐音，刚才那阵退潮声你听清调子了吗？','听清啦！比昨天高了半个音，像海湾在打招呼。']
  ]},
  {a:'town6_0',b:'town6_5',lines:[
   ['青螺，今天退潮又捡到什么宝贝写进手账啦？','捡到一块磨得圆圆的蓝玻璃，像海里的星星！']
  ]},
  {a:'town7_0',b:'town7_4',lines:[
   ['暖栗，风车磨坊今天飘出的栗子香我都闻见啦！','栗秋快端你的枫糖来，咱们今天烤双倍栗子饼分给大家！']
  ]},
  {a:'town7_1',b:'town7_2',lines:[
   ['简朴叔，那匹新雕的枫木马刻好鞍子没？','快啦，等会儿涂完蜂蜡，就能在林间小路跑咯。']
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
 const jobHats={守备长:'top',铁匠:'cap',裁缝:'straw',渔童:'straw',养蜂人:'straw',牧场主:'straw',草药师:'cone',稻田画师:'cap',制帆师:'cap',调饮师:'top',海图师:'top',船医:'chef',星象师:'cone',弓匠:'cap',刻石人:'cap',瞭望员:'top',雪山邮差:'top',冬日画手:'cap',和果子匠:'chef',赏樱旅人:'straw',风铃少年:'cap',贝壳琴师:'cone',捡潮少女:'straw',烘焙师:'chef'}
 casts.forEach((rows,i)=>rows.forEach(([job,name,x,z,good,stamp,line,after],j)=>{
  const id='town'+i+'_'+j,variant=i*7+j
  const hairCol=[0x3a2824,0x593a2b,0x272a36,0x6e4a35,0x4b3540][variant%5]
  const g=ISLE_PRINCESS.buildChibiPerson(paints[(i+j*3)%8],paints[(i+j+2)%8],hairCol,jobHats[job]||['top','straw','chef','cone'][(i*3+j)%4])
  gear.person(g,'local',variant,job);scene.add(g);g.visible=false;g.scale.setScalar((j===3&&i===0)||job==='风铃少年'||job==='捡潮少女'?.87:(.93+.055*((i+j)%4)))
  const ox=i>=4?V.islands[i-4][1]:0,oz=i>=4?V.islands[i-4][2]:0
  x+=ox;z+=oz
  const hm=homeMap[id]
  const v={id,name:job+' · '+name,role:'local',town:i,job,good,stamp,line,after,region:regions[i]||regions[0],homeX:x,homeZ:z,houseX:hm?hm.hx+ox:undefined,houseZ:hm?hm.hz+oz:undefined,socialX:hm?hm.sx+ox:undefined,socialZ:hm?hm.sz+oz:undefined,x,z,y:w.getWalkHeight(x,z),group:g,phase:2.5*variant,hopTimer:0,homeRot:0,order:{itemId:good,bonusMult:1.7}}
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
   const locals=list.filter(v=>v.town===i)
   const total=locals.length
   const count=locals.filter(v=>L.keepsakes[v.id]).length
   if(total>0){
    el(d,'p','纪念物 '+count+' / '+total+'　·　'+(total===1?'完成这位朋友的心愿':'完成本地 '+total+' 位朋友的心愿'))
    if(count===total&&!L.townGifts[i])btn(d,'收下谢礼 · 70 金和药水',()=>{L.townGifts[i]=true;s.coins+=70;add('potion',1);xp(32);save();directory(i)},'gold')
   }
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
   const locals=villagers.filter(v=>v.town===i)
   for(const v of locals)position(v)
   if(locals.some(v=>!v.initial))continue
   L.announced[i]=true;toast(names[i]+'　·　'+(locals.length===1?'岛上住着一位安静的老朋友等你认识':'有 '+locals.length+' 位新朋友等你认识'))
  }
 }
 return {clear,greet,index,unlock,area,names,tick,listSideQuests,sqStatus,SOCIAL_PAIRS,available:v=>!!s.regions[v.region]&&unlock(area(v))}
}
