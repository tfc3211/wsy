window.winterLife=function(ctx){
 'use strict'
 const {state:s,world:w,scene,camera:cam,renderer,princess:p,villagers,pets,keys,ITEMS:I,COOK_RECIPES,STORY_CHAPTERS:chapters,AUDIO:A,MODELS:M,hemiLight:hemi,sunLight:sun,ambientLight:ambient,fillLight:fill,cookLive:c,elCookQteHud:qte,elCookNeedle:needle,elCookQteZone:zone,elBtnClaimChapter:claim,openModal:modal,closeModal:close,openKitchenModal,openRegionMapModal:map,openHandbookModal:book,openTailorDock,openBuildDock,openPetShopModal,service,deliverVillagerOrder:deliver,eatItemIn3D:eat,triggerQuestGuide:guide,toggleFoxMount:ride,triggerJump,triggerPetalDash,addItem:add,addXp:xp,getHour:hour,isNightTime:night,saveProgress:save,updateLitCount,showToast:toast,spawnBurst:burst,spawnShockwave:ring,launchFirework:fire,spawnSkyLantern:sky,executeFullSleep}=ctx
 const {sin,cos,abs,hypot,min,max,floor,PI,random}=Math,T=THREE,$=x=>document.getElementById(x),clamp=x=>max(0,min(100,x)),V=VOYAGE,here=()=>V.index(s.px,s.pz)
 const label=x=>x.split('·').at(-1).trim()
 const clock=()=>{
  const tot=floor(((s.clockMinutes%1440)+1440)%1440/10)*10
  return [floor(tot/60),tot%60].map(x=>String(x).padStart(2,'0')).join(':')
 }
 const fmtDur=sec=>sec>=90?Math.ceil(sec/60)+' 分':Math.ceil(sec)+' 秒'

 const L=Object.assign({
  health:96,cold:0,wrap:true,furCoat:false,voice:true,light:1,shadow:true,stage:0,storyDay:s.day,
  people:{},flags:{},daily:{},seasonStart:s.day,weather:'晴',next:90,history:[],visits:[],stamps:[],mail:[],
  lease:0,tonic:0,seed:random(),music:true,tasteNotes:{},zzjFollowUntil:0,sunriseDate:0,
  fortune:null,merchantDay:0,treasure:null,seasonedDishes:{},sideQuests:{},visitor:null,
  upgrades:{kitchen:1,coop:1,barn:1,farm:1},chefLv:1,chefXp:0,unlockedRecipes:[],labCount:0,
  stall:[],idle:{coins:0,items:{},logs:[],lastAt:Date.now()},dilemmaDay:0
 },s.winter?.L)
 L.tasteNotes??={};L.seasonedDishes??={};L.sideQuests??={}
 L.upgrades=Object.assign({kitchen:1,coop:1,barn:1,farm:1},L.upgrades)
 L.unlockedRecipes??=[];L.stall??=[]
 L.idle=Object.assign({coins:0,items:{},logs:[],lastAt:Date.now()},L.idle)
 L.idle.items??={};L.idle.logs??=[]
 if(w.setKitchenLevel)w.setKitchenLevel(L.upgrades.kitchen)

 const seasons=['冬','春','夏','秋'],season=()=>floor((s.day-L.seasonStart)/7)%4,festive=()=>season()===0

 // Register Winter + v8/v9 Rare Items
 const data=[
  ['resin','雪松脂',19,'雪谷的松脂，可封船板、升级御寒披风，或作料理点睛秘料。'],
  ['bloom','樱瓣',16,'沿着樱雨原的环路拾取，也可用于建造双人海景秋千与花架门。'],
  ['shell','彩贝',22,'珊瑚湾的贝壳，放在耳边还能听见潮声。'],
  ['maple','枫糖',24,'琥珀森的甜味，适合做冬日点心、甜品或创意试菜。'],
  ['potion','草本药水',12,'恢复 40 生命、45 健康，驱散寒意。'],
  ['tea','热姜茶',9,'驱寒，接下来 2 分钟内强效保暖。'],
  ['bun','肉桂面包',6,'恢复 32 点饱食、18 点精力。'],
  ['rocket','星屑烟花',4,'在露天按 Z 燃放。'],
  ['ashes','焦屑',1,'两份焦屑可以在西翼工坊换成种子。'],
  ['cookie','圣诞星饼',64,'枫糖、鸡蛋与面粉烤成，带着焦糖奶香。'],
  ['perfume','春日香水',82,'送给岛民，或在港口出售。'],
  ['salve','松脂暖膏',36,'强效御寒 4 分钟并恢复 22 点健康与 20 生命，暴雪天必备。'],
  ['star_ingot','星纹钢锭',95,'击退强敌海盗舰队、完成铁匠支线或夜航商船获得的稀有金属，用于锤子+4/+5、Lv.3厨房与Lv.3金库。'],
  ['ice_flower','冰晶花',68,'暴雪天气在岛上凝结的冰晶奇花，顶级烹饪秘料或研发隐藏名汤。'],
  ['amber_gem','古海琥珀',115,'藏宝挖掘或海岛奇遇中的珍品，可在商行或夜航商船高价售出。'],
  ['bottle','加密漂流瓶',15,'海滩拾取的神秘漂流瓶，拿去找 ZZJ 破译坐标可挖出隐藏宝藏！'],
  ['treasure_map','海盗藏宝图',40,'击败海盗头目或完成海图师支线所得，在行囊中使用即可寻宝！'],
  ['bait','秘制星饵',18,'背包中有星饵时，钓鱼自动消耗 1 份，大幅加快咬钩并提高稀有鱼概率。']
 ]
 for(const [id,name,sell,useText]of data)I[id]={name,sell,useText,icon:'✧',cat:['bun','tea','potion','salve','bait'].includes(id)?'supply':id==='cookie'?'dish':id==='ice_flower'?'crop':'mat'}
 Object.assign(I.cookie,{hunger:44,energy:32,mood:30,buffName:'暖胃甜蜜',color:0xd99154})
 Object.assign(I.ice_flower,{hunger:12,energy:25,mood:32,color:0x8beeff})
 COOK_RECIPES.push({id:'cookie',station:'bake',req:{maple:1,egg:1},autoFlour:1,logicDesc:'烤到边缘泛金',tossModels:['flour','egg']})
 if(!s.winter)for(const [id,n] of Object.entries({tea:2,bun:2,potion:1,rocket:3,egg:2}))add(id,n)
 Object.assign(s,{jumps:0,flip:0,landing:0,sprinting:false,camDist:7.1})

 const places=V.build(ctx,interact),byId=id=>villagers.find(x=>x.id===id)
 const rig=p.rig
 const records=[
  [w.farmPlots,'cropType stage growTimer watered'],[w.lanterns,'lit oil'],[w.appleTrees,'hasApples regrowTimer'],
  [w.woodNodes,'hp respawn'],[w.oreNodes,'hp respawn'],[w.pearlNodes,'ready respawn'],
  [w.nightMushrooms,'pickedToday'],[[w.chickenCoop],'eggReady timer fed'],[[w.dairyBarn],'milkReady timer fed'],[w.collectibles,'collected respawnTimer']
 ]
 const persistent='px pz yaw camYaw camPitch camDist hunger mood energy oil activeBuff'.split(' ')
 const pick=(o,ks)=>Object.fromEntries(ks.map(k=>[k,o[k]]))
 function snapshot(){watch.snapshot();return {L,stats:pick(s,persistent),sets:records.map(([a,ks])=>a.map(o=>pick(o,ks.split(' ')))),orders:villagers.map(v=>v.order)}}
 if(s.winter){
  Object.assign(s,s.winter.stats)
  records.forEach(([group],i)=>group.forEach((x,j)=>Object.assign(x,s.winter.sets[i]?.[j])))
  w.farmPlots.forEach(x=>w.refreshPlotVisual(x));w.appleTrees.forEach(x=>x.fruitsGroup.visible=x.hasApples)
  w.chickenCoop.eggBasket.visible=w.chickenCoop.eggReady;w.dairyBarn.milkChurn.visible=w.dairyBarn.milkReady
  for(const a of [w.woodNodes,w.oreNodes,w.pearlNodes,w.collectibles])for(const o of a)o.group.visible=!(o.hp===0||o.ready===false||o.collected===true)
  updateLitCount();s.py=w.getWalkHeight(s.px,s.pz)
  if(s.py<.38){s.px=-1.1;s.pz=28.8;s.py=w.getWalkHeight(s.px,s.pz)}
 }
 const town=IsleTown(ctx,{L,btn,el,say,panel,close,save,xp,add,toast,aff,route})
 const orders=['apple','tomato','egg','dish_apple_pie','pumpkin','wheat','berry']
 villagers.forEach((v,i)=>{
  v.homeX=v.x;v.homeZ=v.z
  v.order=s.winter?.orders?.[i]||v.order||{itemId:orders[i%orders.length],bonusMult:1.8}
  L.people[v.id]??={aff:0,met:0,lines:0}
 })
 delete s.winter

 // Anti-clipping helper (2-pass solver) for ZZJ, walking islanders & combat units
 function pushClear(x,z,pad=.38){
  for(let iter=0;iter<2;iter++){
   let moved=false
   for(const c of w.colliders){
    if(c.region&&!s.regions[c.region])continue
    if(c.box){
     if(x>c.minX-pad&&x<c.maxX+pad&&z>c.minZ-pad&&z<c.maxZ+pad){
      const dl=abs(x-(c.minX-pad)),dr=abs((c.maxX+pad)-x),db=abs(z-(c.minZ-pad)),dt=abs((c.maxZ+pad)-z),m=min(dl,dr,db,dt)
      if(m===dl)x=c.minX-pad;else if(m===dr)x=c.maxX+pad;else if(m===db)z=c.minZ-pad;else z=c.maxZ+pad
      moved=true
     }
    }else{
     const dx=x-c.x,dz=z-c.z,d=hypot(dx,dz),md=c.r+pad
     if(d<md){
      const nx=d>.0001?dx/d:1,nz=d>.0001?dz/d:0
      x=c.x+nx*md;z=c.z+nz*md;moved=true
     }
    }
   }
   if(!moved)break
  }
  return [x,z]
 }
 function pickRoamSpot(ax,az,rMin=1.6,rMax=4.2){
  for(let k=0;k<10;k++){
   const ang=random()*PI*2,rad=rMin+random()*(rMax-rMin)
   const tx=ax+cos(ang)*rad,tz=az+sin(ang)*rad
   if(w.getWalkHeight(tx,tz)<.46)continue
   const [cx,cz]=pushClear(tx,tz,.48)
   if(hypot(cx-tx,cz-tz)<.22&&w.getWalkHeight(cx,cz)>=.46)return [cx,cz]
  }
  return [ax,az]
 }

 // Daily Fortunes
 const FORTUNES=[
  {id:'fish',name:'潮汐丰渔日',desc:'今日海流温和，钓鱼咬钩加快、稀有鱼概率大幅提升。'},
  {id:'mine',name:'星脉闪光日',desc:'今日矿木微光闪动，伐木与采矿暴击双倍概率大幅提高。'},
  {id:'cook',name:'香气四溢日',desc:'今日炉火顺手，厨房黄金火候区加宽、料理售卖溢价 +15%。'},
  {id:'social',name:'岛民欢聚日',desc:'今日氛围融洽，与岛民聊天、送礼额外提升好感。'},
  {id:'merchant',name:'商船来信日',desc:'今晚 19:00 后神秘夜航商船将停靠晨曦栈桥，高价收购紧俏货！'}
 ]

 // NPC Taste Profiles
 const TASTES={
  zzj:{favs:['dish_tomato_egg','cookie','dish_apple_pie','dish_pancake_tower','dish_souffle'],likes:['bake','fry'],dislikes:['fish_crab'],clue:'熬夜写代码时，最想念热腾腾的番茄滑蛋、星饼、枫糖厚松饼塔或者云朵舒芙蕾。'},
  captain:{favs:['dish_fish_steak','dish_fish_soup','dish_crab_gratin','dish_seafood_pot'],likes:['fish','fry'],dislikes:['cookie','dish_berry_pancake'],clue:'跑海的人嘴刁，偏爱黄油香煎海鱼排、法式海鲜锅这类浓郁鲜味，甜点吃不惯。'},
  doc:{favs:['dish_lotus_soup','dish_pumpkin_soup','dish_truffle_soup','tea'],likes:['soup','herb'],dislikes:['dish_crab_gratin'],clue:'讲究温润养生，尤其喜欢莲藕鲜菌汤、南瓜浓汤与冰晶灵菇汤。'},
  baker:{favs:['dish_apple_pie','dish_pudding','dish_millefeuille','dish_cheese_tart'],likes:['bake','soup'],dislikes:['fish_bass'],clue:'自己天天烤面包，休息时反而最爱品尝焦糖布丁、莓果千层酥和苹果派。'},
  pet_keeper:{favs:['dish_berry_pancake','cookie','dish_pudding','dish_cheese_tart'],likes:['bake','sweet'],dislikes:['fish_bream'],clue:'不折不扣的甜食派，焦糖布丁、甜莓松饼和奶酪塔一端出来眼睛就亮。'},
  steward:{favs:['dish_royal_pie','dish_wine_fish','dish_lotus_soup'],likes:['bake','soup'],dislikes:['bun'],clue:'身为老总管，偏爱庄重讲究的皇家海鲜派、星光秘汁烤皇鲑和莲藕鲜菌汤。'},
  carpenter:{favs:['dish_crab_gratin','dish_tomato_egg','dish_pasta'],likes:['fry','bake'],dislikes:['tea'],clue:'干完木工活胃口大，最爱扎实顶饱的芝士焗饭、奶油意面和滑蛋热炒。'},
  agronomist:{favs:['dish_pumpkin_soup','dish_lotus_soup','dish_pasta'],likes:['soup','crop'],dislikes:['fish_crab'],clue:'成天与土地打交道，最欣赏南瓜浓汤、莲藕鲜菌汤与灵菇奶油意面。'},
  curator:{favs:['dish_moon_shrimp','dish_brandy_crab','dish_wine_fish'],likes:['fry','bake'],dislikes:['fish_koi'],clue:'酷爱精致夜宴风味，对月光虾仁滑蛋、鎏金焗海蟹和烤皇鲑赞不绝口。'},
  keeper:{favs:['dish_moon_shrimp','dish_souffle','dish_truffle_soup'],likes:['fry','bake'],dislikes:['pumpkin'],clue:'守夜看星星容易饿，偏爱虾仁滑蛋、热乎冰晶灵菇汤和焦糖舒芙蕾。'},
  post:{favs:['dish_tomato_egg','cookie','dish_pancake_tower'],likes:['fry','bake'],dislikes:['fish_jelly'],clue:'整天跑腿送信，最喜欢简单暖胃的番茄滑蛋、星饼和枫糖松饼塔。'}
 }
 function getTaste(v){
  if(TASTES[v.id])return TASTES[v.id]
  const pool=[
   {favs:['dish_tomato_egg','dish_fish_soup','dish_pasta'],likes:['fry','soup'],dislikes:[],clue:'平时干活累了，特别馋一碗鲜热汤、意面或者滑蛋热炒。'},
   {favs:['dish_apple_pie','dish_berry_pancake','dish_pudding'],likes:['bake'],dislikes:[],clue:'嘴馋烤得金黄酥脆的苹果派、焦糖布丁和松饼。'},
   {favs:['dish_fish_steak','dish_crab_gratin','dish_seafood_pot'],likes:['fry','bake'],dislikes:[],clue:'住在海边，对香煎鱼排、海鲜锅和焗饭情有独钟。'},
   {favs:['dish_pumpkin_soup','dish_lotus_soup','dish_millefeuille'],likes:['soup','bake'],dislikes:[],clue:'天气转凉时，最惦记绵密的南瓜浓汤或精致千层酥。'}
  ]
  const hCode=[...(v.id||'a')].reduce((n,c)=>n+c.charCodeAt(0),0)
  return pool[hCode%pool.length]
 }
 function noteOf(id){return L.tasteNotes[id]??=(L.tasteNotes[id]={clue:false,favs:[]})}

 let started=false,elapsed=0,autosave=0,idleTickTimer=0,flow=null,active=null,rest=null,food=null,foodTime=0,exhausted=false,photo=false,trail=0,detail=false,touchRun=false,jigsaw=[],saveFailed=false
 let hugTimer=0,sunriseSeq=null,ambientChatterCd=32,banterCd=18,banterQueue=null,lightningFlash=0
 let selectedSeasoning=''
 const now=()=>s.day*1440+s.clockMinutes,rented=()=>now()<L.lease
 const zzjFollowing=()=>L.zzjFollowUntil>now()&&!watch.wet
 const sick=()=>L.health<45, inside=()=>abs(s.px)<20.1&&s.pz<-35.48&&s.pz>-47.8
 const distance=o=>hypot(s.px-o.x,s.pz-o.z)
 const trigger=()=>{if(started){L.idle.lastAt=Date.now();save()}}
 window.addEventListener('pagehide',trigger)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();trigger();speechStop()}})

 // =========================================================================
 // FACILITY UPGRADE SYSTEM & IDLE / OFFLINE PASSIVE OPERATIONS
 // =========================================================================
 const UPGRADE_DEFS={
  kitchen:{
   name:'🍳 庄园大厨房',
   tiers:[
    {title:'Lv.1 暖木四灶厨房',desc:'基础 11 道料理 + 点睛秘料 + 创意试菜'},
    {title:'Lv.2 星级铜灶厨房',desc:'3D鎏金挂架 · 解锁布丁/松饼塔/奶油意面 · 黄金区加宽 · 料理售价 +15%',coins:220,wood:4,crystal:2},
    {title:'Lv.3 皇家御膳殿',desc:'3D皇家拱门炉火 · 解锁千层酥/海鲜锅/烤皇鲑 · 35%双倍出锅 · 售价 +35%',coins:480,crystal:6,pearl:2,star_ingot:1}
   ]
  },
  coop:{
   name:'🐔 咕咕鸡舍',
   tiers:[
    {title:'Lv.1 暖木鸡舍',desc:'手动收集每次 2 个鸡蛋'},
    {title:'Lv.2 自动化鸡舍',desc:'每次 4 个鸡蛋 · 开启挂机/离线自动收蛋入库！',coins:160,wood:5},
    {title:'Lv.3 皇家丰产鸡舍',desc:'每次 6 个鸡蛋 · 挂机产蛋翻倍，再也不用缺鸡蛋做甜品',coins:340,wood:8,crystal:2}
   ]
  },
  barn:{
   name:'🐄 牧场奶牛棚',
   tiers:[
    {title:'Lv.1 森语牛棚',desc:'手动收集每次 2 瓶鲜奶'},
    {title:'Lv.2 鲜奶工坊牛棚',desc:'每次 4 瓶鲜奶 · 开启挂机/离线自动收奶入库！',coins:210,wood:6,crystal:2},
    {title:'Lv.3 皇家乳品庄园',desc:'每次 6 瓶鲜奶 · 挂机产奶翻倍，甜品烘焙管够',coins:420,wood:8,crystal:4}
   ]
  },
  farm:{
   name:'🌾 沃土农田灌溉',
   tiers:[
    {title:'Lv.1 普通沃土',desc:'常规生长速度与手动浇水'},
    {title:'Lv.2 灵泉保湿沃土',desc:'全岛农田自动保湿浇水 · 生长提速 +35% · 收获暴击 +22%',coins:180,wood:6,crystal:2},
    {title:'Lv.3 丰饶星辉农田',desc:'生长提速 +75% · 暴击 +44% · 挂机自动收获部分农产入库！',coins:390,wood:10,crystal:4,shell:2}
   ]
  }
 }
 function getUpgrade(k){return L.upgrades[k]||1}
 function getChefLevel(){return L.chefLv||1}
 function hasUnlockedRecipe(id){return L.unlockedRecipes.includes(id)}
 function addChefXp(n){
  L.chefXp=(L.chefXp||0)+n
  while(L.chefLv<10&&L.chefXp>=L.chefLv*35){
   L.chefXp-=L.chefLv*35;L.chefLv++
   A.playFanfare();toast('👩‍🍳 厨艺精进！晋升至【星岛主厨 Lv.'+L.chefLv+'】· 料理售价与火候手感再提升！')
  }
 }

 const CUSTOMER_QUOTES=[
  '渔童阿满：扬扬姐姐做的菜比船长的果干好吃一百倍！',
  '铁匠乌木：干完活来一份热乎的，浑身都有劲儿！',
  '裁缝绫兰：摆盘好精致，味道也温柔，明天还来买！',
  '牧场主黎婶：城堡外卖柜的香味飘了半条街，抢到一份真开心！',
  '美食家访客：居然能在小岛上吃到这种水准的私房菜，值回票价！',
  '邮差栗子：送信路过顺手带一份，边走边吃太幸福啦！',
  '调饮师暮里：这道菜配我的莓子汽水简直绝配！'
 ]

 function syncIdleIncome(isStartup=false){
  const nowMs=Date.now()
  const elapsedMin=max(0,min(720,(nowMs-(L.idle.lastAt||nowMs))/60000))
  if(elapsedMin<(isStartup?2:0.7))return
  L.idle.lastAt=nowMs
  const obsCount=(w.observatories||[]).filter(o=>o.active).length
  const passiveRate=s.litCount*0.55+s.aquariumFish.length*1.35+obsCount*3.0+(L.upgrades.kitchen-1)*2.2+(L.watch?.vaultLv-1)*1.8
  const earn=Math.floor(passiveRate*elapsedMin*0.42)
  if(earn>0)L.idle.coins=(L.idle.coins||0)+earn

  // Auto-sell dishes on Signature Dish Counter!
  if(L.stall.length){
   let soldCount=0,soldCoins=0
   for(let i=L.stall.length-1;i>=0;i--){
    const st=L.stall[i]
    const needMin=st.mode==='fast'?1.2:2.3
    st.acc=(st.acc||0)+elapsedMin
    if(st.acc>=needMin){
     L.stall.splice(i,1)
     soldCount++;soldCoins+=st.price
     const q=CUSTOMER_QUOTES[floor(random()*CUSTOMER_QUOTES.length)]
     L.idle.logs.unshift('售出【'+I[st.id].name+(st.spiced?'★':'')+'】+'+st.price+' 金 · '+q)
     if(L.idle.logs.length>12)L.idle.logs.length=12
    }
   }
   if(soldCoins>0){L.idle.coins=(L.idle.coins||0)+soldCoins}
  }

  // Auto-collect eggs/milk/crops if facilities upgraded >= Lv.2!
  const addIdleItem=(id,n)=>{if(n>0)L.idle.items[id]=min(24,(L.idle.items[id]||0)+n)}
  if(L.upgrades.coop>=2){
   const n=Math.floor(elapsedMin/(L.upgrades.coop>=3?3.5:6.0))
   if(n>0)addIdleItem('egg',n)
  }
  if(L.upgrades.barn>=2&&s.regions.region_grove){
   const n=Math.floor(elapsedMin/(L.upgrades.barn>=3?4.0:6.5))
   if(n>0)addIdleItem('milk',n)
  }
  if(L.upgrades.farm>=3){
   const n=Math.floor(elapsedMin/5.5)
   if(n>0){
    const cropPick=['wheat','tomato','berry','pumpkin'][floor(random()*4)]
    addIdleItem(cropPick,n)
   }
  }
  if(s.hiredServants.some(id=>id.startsWith('srv_miner'))&&elapsedMin>=4){
   addIdleItem('wood',min(6,floor(elapsedMin/8)))
   if(elapsedMin>=15)addIdleItem('crystal',min(3,floor(elapsedMin/25)))
  }
  if(isStartup&&(L.idle.coins>=10||Object.keys(L.idle.items).length>0)){
   toast('💰 欢迎回来！离线期间庄园累积了 '+L.idle.coins+' 金与物资，点右上「庄园」一键领取！')
  }
 }

 function hasIdlePending(){
  return (L.idle.coins||0)>=5||Object.values(L.idle.items||{}).some(n=>n>0)
 }

 function claimIdleRewards(){
  const cAmt=L.idle.coins||0,itEntries=Object.entries(L.idle.items||{}).filter(([,n])=>n>0)
  if(!cAmt&&!itEntries.length)return toast('暂时还没有新的挂机收益，先去逛逛或上架几道招牌菜吧！')
  s.coins+=cAmt;L.idle.coins=0
  const parts=cAmt?['+'+cAmt+' 金']:[]
  for(const [id,n]of itEntries){add(id,n);parts.push(I[id].name+'×'+n)}
  L.idle.items={};A.playFanfare();ring(s.px,s.py,s.pz,0xffd56b,3.6);save()
  toast('💰 已一键领取庄园挂机收益：'+parts.join(' · '))
 }

 // =========================================================================
 // CHEF'S LAB (FREE CREATIVE COOKING) & SIGNATURE DISH COUNTER
 // =========================================================================
 let labA='egg',labB='maple',labStation='bake',labStyle='sweet'
 const HIDDEN_RECIPES=[
  {id:'dish_souffle',station:'bake',needs:['egg','maple'],alt:['egg','milk'],styles:['sweet','rich'],hint:'烘焙 · 鸡蛋 + 枫糖/鲜奶 · 偏甜香'},
  {id:'dish_brandy_crab',station:'bake',needs:['fish_crab','milk'],alt:['fish_crab','herb'],styles:['rich','savory'],hint:'烘焙 · 红钳溪蟹 + 鲜奶/迷迭香 · 浓醇鲜香'},
  {id:'dish_cheese_tart',station:'bake',needs:['berry','maple'],alt:['berry','milk'],styles:['sweet','rich'],hint:'烘焙 · 晨露甜莓 + 枫糖/鲜奶 · 甜香浓醇'},
  {id:'dish_truffle_soup',station:'soup',needs:['ice_flower','night_shroom'],alt:['ice_flower','milk'],styles:['rich','savory','sweet'],hint:'慢炖 · 暴雪冰晶花 + 夜光灵菇/鲜奶'}
 ]

 function renderChefLab(body){
  const wrap=el(body,'div','','paper')
  el(wrap,'p','自由挑选 2 种食材 + 烹饪技法 + 风味倾向进行试菜研发！搭配巧妙可做出星级秘制料理，甚至灵感爆发解锁 4 道【隐藏私房菜谱】（已解锁 '+L.unlockedRecipes.length+'/4）！')
  const avail=Object.keys(s.bag).filter(k=>(s.bag[k]||0)>0&&I[k]&&['crop','fish','mat'].includes(I[k].cat)&&!['wood','crystal','pearl','cotton','bottle','treasure_map','star_ingot','amber_gem'].includes(k))
  if(avail.length<1){el(wrap,'p','行囊里暂时缺少可下锅的食材，去菜园、鸡舍、钓点或商行准备一点吧！');return}
  if(!avail.includes(labA))labA=avail[0]
  if(!avail.includes(labB))labB=avail[min(1,avail.length-1)]

  const mkRow=(title,opts,cur,set)=>{
   el(wrap,'small',title)
   const row=el(wrap,'div','');row.style.cssText='display:flex;flex-wrap:wrap;gap:5px;margin:4px 0 10px;'
   for(const [val,txt] of opts){
    btn(row,txt,()=>{set(val);openKitchenModal('lab')},cur===val?'gold':'')
   }
  }
  const ingOpts=avail.map(k=>[k,I[k].name+'(×'+s.bag[k]+')'])
  mkRow('① 选择主食材 A',ingOpts,labA,v=>labA=v)
  mkRow('② 选择主食材 B',ingOpts,labB,v=>labB=v)
  mkRow('③ 选择烹饪技法',[['fry','🍳 铁锅煎炒'],['soup','🍲 铜釜慢炖'],['bake','🔥 石窑烘焙']],labStation,v=>labStation=v)
  mkRow('④ 主观风味倾向',[['sweet','🍯 焦糖甜香'],['savory','🌊 海风鲜咸'],['rich','🧈 奶香浓醇']],labStyle,v=>labStyle=v)

  const needSame=labA===labB,canCook=needSame?(s.bag[labA]||0)>=2:((s.bag[labA]||0)>=1&&(s.bag[labB]||0)>=1)
  btn(wrap,'🔥 开火试菜！（消耗所选 2 份食材）',()=>{
   if(!canCook)return toast('所选食材数量不足')
   s.bag[labA]--;s.bag[labB]--;L.labCount=(L.labCount||0)+1
   const pair=[labA,labB]
   const hasPair=(a,b)=>(pair[0]===a&&pair[1]===b)||(pair[0]===b&&pair[1]===a)

   // 1. Check Hidden Signature Dish Discovery!
   for(const hr of HIDDEN_RECIPES){
    if(hr.station===labStation&&hr.styles.includes(labStyle)&&(hasPair(...hr.needs)||hasPair(...hr.alt))){
     const isNew=!L.unlockedRecipes.includes(hr.id)
     if(isNew)L.unlockedRecipes.push(hr.id)
     add(hr.id,1);L.seasonedDishes[hr.id]=(L.seasonedDishes[hr.id]||0)+1
     addChefXp(isNew?45:24);xp(30);s.stats.cooked++;A.playFanfare()
     ring(s.px,s.py,s.pz,0xffd56b,4.0);burst(s.px,s.py+1.2,s.pz,0xffe488,24,1.2,true)
     save();close()
     return say({id:'me',name:'大厨灵感 · 扬扬'},(isNew?'✨ 灵感大爆发！成功研发出永久隐藏菜谱【'+I[hr.id].name+'】！\n以后可以直接在厨房菜单里制作，快上架外卖柜或端给 ZZJ 尝尝吧！':'再次完美复刻了私房名菜【'+I[hr.id].name+'】★秘制！'))
    }
   }

   // 2. Culinary Logic Scoring (Sweet / Seafood / Soup / Clash -> Mystery Dish!)
   const sweets=['berry','apple','maple','egg','milk','flour','butter','pumpkin']
   const fishes=['fish_bream','fish_bass','fish_crab','fish_koi','fish_shrimp','fish_salmon','fish_jelly','fish_dragon']
   const savories=['tomato','egg','herb','rice','lotus','night_shroom','resin','ice_flower','milk','butter',...fishes]
   const isWeird=pair.includes('ashes')||(pair.some(x=>fishes.includes(x))&&pair.some(x=>['berry','apple','maple'].includes(x))&&labStyle==='sweet')
   if(isWeird){
    add('dish_mystery',1);addChefXp(10);s.stats.cooked++;A.playSizzle();save();close()
    return say({id:'me',name:'试菜记录'},'锅里冒出了一团淡紫色的奇妙气泡……获得了【扬扬の神秘黑暗料理】×1！\n（听说拿去送给 ZZJ，他会硬着头皮全吃光并说出特别好笑的话哦）')
   }
   let outId='dish_tomato_egg',comment='香气扑鼻，火候拿捏得恰到好处！'
   if(labStation==='bake'&&pair.every(x=>sweets.includes(x))){
    outId=labStyle==='sweet'?'dish_pudding':labStyle==='rich'?'dish_berry_pancake':'dish_apple_pie'
    comment='奶香和果甜在窑炉里融为一体，烤出了令人幸福感爆棚的 3★ 甜点！'
   }else if(labStation==='soup'){
    outId=pair.some(x=>fishes.includes(x))?'dish_fish_soup':pair.includes('night_shroom')||pair.includes('lotus')?'dish_lotus_soup':'dish_pumpkin_soup'
    comment='文火慢炖出了一锅醇厚鲜亮的 3★ 暖汤，喝一口从头暖到脚！'
   }else if(pair.some(x=>fishes.includes(x))){
    outId=labStation==='bake'?'dish_crab_gratin':'dish_fish_steak'
    comment='鲜美海味锁住了肉汁，外酥里嫩，连奥文船长都会竖大拇指！'
   }else if(pair.includes('night_shroom')||pair.includes('herb')){
    outId='dish_pasta';comment='迷迭香与灵菇香气交织，做成了一盘惊艳的创意料理！'
   }
   add(outId,1);L.seasonedDishes[outId]=(L.seasonedDishes[outId]||0)+1
   addChefXp(20);xp(18);s.stats.cooked++;A.playBell();save();close()
   say({id:'me',name:'创意试菜 · 成功！'},comment+'\n获得秘制料理【'+I[outId].name+'】×1（厨艺经验 +20）')
  },'gold',!canCook)

  el(wrap,'p','—— 隐藏私房菜研发提示（4 道） ——')
  for(const hr of HIDDEN_RECIPES){
   const ok=L.unlockedRecipes.includes(hr.id)
   el(wrap,'small',(ok?'✓ 已解锁【'+I[hr.id].name+'】':'🔒 未知私房菜')+'　·　线索：'+hr.hint)
  }
 }

 function renderDishCounter(body){
  syncIdleIncome(false)
  const wrap=el(body,'div','','paper')
  el(wrap,'small','已上架 '+L.stall.length+' / 8（逛岛或离线自动售卖）')
  if(L.stall.length){
   for(let i=0;i<L.stall.length;i++){
    const st=L.stall[i]
    btn(wrap,I[st.id].name+(st.spiced?' ★':'')+' · '+st.price+' 金 · 点击撤回',()=>{
     L.stall.splice(i,1);add(st.id,1);if(st.spiced)L.seasonedDishes[st.id]=(L.seasonedDishes[st.id]||0)+1;save();openKitchenModal('counter')
    },'row5')
   }
  }
  const dishes=Object.keys(s.bag).filter(k=>(s.bag[k]||0)>0&&I[k]?.cat==='dish'&&k!=='dish_mystery')
  if(!dishes.length){el(wrap,'p','行囊里还没有料理，去厨房做几道吧。')}
  else for(const id of dishes){
   const d=I[id],spiced=(L.seasonedDishes[id]||0)>0
   const base=Math.round(d.sell*(spiced?1.3:1.0)*(1+(L.upgrades.kitchen-1)*0.15))
   const pFast=Math.round(base*1.35),pPrem=Math.round(base*1.70)
   const row=el(wrap,'div','');row.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0;'
   el(row,'span',d.name+(spiced?'★':'')+' ×'+s.bag[id])
   const listIt=(mode,price)=>{
    if(L.stall.length>=8)return toast('外卖柜已满 8 份')
    if((s.bag[id]||0)<1)return
    s.bag[id]--;let sp=false;if(L.seasonedDishes[id]>0){L.seasonedDishes[id]--;sp=true}
    L.stall.push({id,price,mode,spiced:sp,acc:0});A.playCoin();save();toast('已上架 '+d.name+' · '+price+' 金');openKitchenModal('counter')
   }
   btn(row,'快销 '+pFast+'金',()=>listIt('fast',pFast),'',L.stall.length>=8)
   btn(row,'精品 '+pPrem+'金',()=>listIt('prem',pPrem),'gold',L.stall.length>=8)
  }
  if(L.idle.logs.length){
   el(wrap,'small','食客好评')
   for(const lg of L.idle.logs.slice(0,3))el(wrap,'p',lg)
  }
 }

 function openEstateHub(defTab='idle'){
  syncIdleIncome(false)
  modal('庄园 · '+s.coins+' 金',[{id:'idle',label:'💰 收益'},{id:'upgrade',label:'⬆ 升级'},{id:'counter',label:'🍽️ 外卖柜'},{id:'guide',label:'📖 速览'}],defTab,(body,t)=>{
   if(t==='counter'){renderDishCounter(body);return}
   if(t==='guide'){renderPlayGuide(body);return}
   const d=el(body,'div','','paper')
   if(t==='idle'){
    const itemSummary=Object.entries(L.idle.items||{}).filter(([,n])=>n>0).map(([k,n])=>I[k].name+'×'+n).join('、')
    el(d,'h2','待领：'+(L.idle.coins||0)+' 金'+(itemSummary?' + '+itemSummary:''))
    btn(d,'✨ 一键领取',()=>{claimIdleRewards();openEstateHub('idle')},'gold',!hasIdlePending())
    el(d,'small','厨房 Lv.'+L.upgrades.kitchen+' · 鸡舍 Lv.'+L.upgrades.coop+' · 牛棚 Lv.'+L.upgrades.barn+' · 沃土 Lv.'+L.upgrades.farm+' · 外卖 '+L.stall.length+' 份')
    if(L.idle.logs.length){
     for(const lg of L.idle.logs.slice(0,4))el(d,'p',lg)
    }
   }else if(t==='upgrade'){
    for(const [k,def] of Object.entries(UPGRADE_DEFS)){
     const curLv=L.upgrades[k]||1,curTier=def.tiers[curLv-1],nextTier=def.tiers[curLv]
     el(d,'h3',def.name+' · Lv.'+curLv)
     if(nextTier){
      const reqs=[['coins','金'],['wood','暖木'],['crystal','紫晶'],['pearl','海珍珠'],['shell','彩贝'],['star_ingot','星纹钢锭']].filter(([rk])=>nextTier[rk])
      const ok=reqs.every(([rk])=>rk==='coins'?s.coins>=nextTier.coins:(s.bag[rk]||0)>=nextTier[rk])
      const reqText=reqs.map(([rk,nm])=>nextTier[rk]+' '+nm).join(' + ')
      btn(d,'升至 Lv.'+(curLv+1)+' · '+reqText,()=>{
       if(!ok)return
       for(const [rk]of reqs){if(rk==='coins')s.coins-=nextTier.coins;else s.bag[rk]-=nextTier[rk]}
       L.upgrades[k]=curLv+1
       if(k==='kitchen'&&w.setKitchenLevel)w.setKitchenLevel(L.upgrades.kitchen)
       A.playFanfare();ring(s.px,s.py,s.pz,0xffd56b,4.0);save()
       toast('🎊 '+def.name+'升至 Lv.'+L.upgrades[k])
       openEstateHub('upgrade')
      },'gold',!ok)
      el(d,'small',nextTier.desc)
     }else el(d,'small','✓ 已满级')
    }
    const row=el(d,'div','','menu-grid')
    btn(row,'皇家金库 Lv.'+(L.watch?.vaultLv||1),()=>{close();watch.openVault()})
    btn(row,'星辉战锤 +'+(L.watch?.forge||0),()=>{close();watch.roster('sea')})
   }
  })
 }

 function renderPlayGuide(body){
  const d=el(body,'div','','paper')
  const tips=[
   ['🍳 烹饪与外卖','城堡左翼做菜或创意试菜，摆进外卖柜离线也能卖钱。'],
   ['💙 和 ZZJ 一起','海图蓝点找他：可同行散步、拥抱、看日出，遇海盗会自动帮你打！'],
   ['🌾 轻松挂机','升级鸡舍/牛棚/沃土后自动产蛋奶与浇水，随时点「庄园」领收益。'],
   ['🏰 建造与海防','按 F 自由装点庭院；海盗来袭时按 X 锤击、K 震地守住金库。']
  ]
  for(const [t,pText] of tips){el(d,'h3',t);el(d,'p',pText)}
 }

 // =========================================================================
 // SUBJECTIVE CHOICE BRANCHING EVENTS (ZZJ STORIES + ISLAND DILEMMAS)
 // =========================================================================
 const ZZJ_STORIES=[
  {title:'午后窗边的提议',text:'窗外海风轻吹，ZZJ 停下键盘转过头看你：「今天其实不用赶进度，要不我们偷个懒？你决定这会儿干嘛。」',choices:[
   ['窝在书房一起写个小彩蛋',v=>{s.coins+=50;addChefXp(20);aff(v,8);record('第'+s.day+'天，和ZZJ窝在书房一起给小岛写了段隐藏代码。');say(v,'哈哈，和你一起调试居然一次都没报错！这段小彩蛋我存进纪念册了。');toast('+50 金 · 厨艺灵感 +20 · 好感 +8')}],
   ['拉你去海边散步吹海风',v=>{s.mood=100;add('bottle',1);aff(v,10);record('第'+s.day+'天，和ZZJ去海边散步，顺手捡到一只漂流瓶。');say(v,'海风把困意全吹跑了！看，沙滩边还冲上来一只加密漂流瓶，待会儿我帮你破译。');toast('心情回满 · 加密漂流瓶 ×1 · 好感 +10')}],
   ['来厨房帮我打下手试新菜',v=>{add('egg',2);add('milk',2);addChefXp(25);aff(v,9);say(v,'遵命大厨！鸡蛋和鲜奶我都帮你打理好了，今天准备做什么好吃的？');toast('鸡蛋×2 鲜奶×2 · 厨艺经验 +25 · 好感 +9')}]
  ]},
  {title:'未命名的加密文件夹',text:'ZZJ 桌面角落闪出一个标着「只给扬扬」的小窗口，他有点不好意思地挠挠头：「本来想等雪下大点再给你看的……」',choices:[
   ['先泡两杯热茶再慢慢一起看',v=>{add('tea',2);L.tonic=max(L.tonic,200);aff(v,9);record('第'+s.day+'天，端着热茶和ZZJ并肩看完了他藏的冬日相册。');say(v,'还是你最懂仪式感。里面存的是你刚登岛那天的所有截图。');toast('热姜茶×2 · 抗寒 3 分 · 好感 +9')}],
   ['立刻点开看是不是大惊喜',v=>{add('rocket',3);aff(v,8);celebrate();say(v,'哈哈，被你抢先一步！是我写好的全自动烟花脚本，送你三支星屑烟花！');toast('星屑烟花×3 · 现场绽放烟花 · 好感 +8')}],
   ['调侃问他是不是藏了小情书',v=>{aff(v,12);s.mood=100;record('第'+s.day+'天，戳穿了ZZJ藏在代码注释里的情书：“愿扬扬的每一顿饭都热气腾腾”。');say(v,'咳……被发现啦。其实写在代码注释里了：愿扬扬的每一顿饭都热气腾腾，每天都开心。');toast('专属情书已收录纪念册 · 好感 +12')}]
  ]},
  {title:'海风里的菜单灵感',text:'ZZJ 翻了翻手边的小本子，笑着问你：「最近你厨艺越来越厉害，如果给咱们城堡外卖柜定一道镇店招牌，你更想走什么路线？」',choices:[
   ['温暖治愈的家常鲜炒路线',v=>{add('tomato',2);add('egg',2);addChefXp(22);aff(v,8);say(v,'那我每天肯定第一个去排队买番茄滑蛋！原料给你备好啦。');toast('番茄×2 鸡蛋×2 · 厨艺经验 +22')}],
   ['精致高颜值的法式甜品路线',v=>{add('maple',2);add('berry',2);addChefXp(25);aff(v,9);say(v,'配着咱们喷泉大城堡的风景，简直像童话下午茶！枫糖和甜莓拿去试菜吧。');toast('枫糖×2 甜莓×2 · 厨艺经验 +25')}],
   ['今天我歇着，你请我去买早饭',v=>{add('bun',3);add('tea',2);s.energy=100;s.mood=100;aff(v,10);say(v,'没问题！大厨也该放假休息。南希刚出炉的肉桂面包和热姜茶全包在我身上。');toast('体力心情回满 · 面包×3 热茶×2')}]
  ]},
  {title:'星灯下的远方愿望',text:'夜色温柔，ZZJ 望着城堡尖塔和远方的海面问你：「如果以后这座海岛变得特别有名，你最希望这里变成什么样子？」',choices:[
   ['人人慕名而来的海岛美食王国',v=>{s.coins+=80;addChefXp(30);s.activeBuff={type:'trade',name:'✨星岛名厨声望(售卖+20%)',timer:240};record('第'+s.day+'天，立下约定要把灯火海岛建成最棒的美食王国。');say(v,'那我就当你的专属首席试吃官兼财务总管！这 80 金当作新菜研发基金。');toast('+80 金 · 厨艺 +30 · 4分售卖增益')}],
   ['永远只属于我们俩的安静避风港',v=>{aff(v,14);s.mood=100;add('amber_gem',1);record('第'+s.day+'天，和ZZJ约定：无论外面多喧嚣，这座海岛永远是两个人的避风港。');say(v,'这枚古海琥珀是我前天退潮时捡的，就当我们的秘密信物吧。');toast('古海琥珀×1 · 好感 +14 · 收录纪念册')}],
   ['充满欢声笑语的奇遇冒险岛',v=>{add('bait',2);add('pearl',1);s.activeBuff={type:'harvest',name:'✨冒险家好运(全采集暴击)',timer:240};aff(v,10);say(v,'那明天咱们继续出海探险、挖宝钓鱼！星饵和海珍珠给你备好了。');toast('秘制星饵×2 海珍珠×1 · 4分丰收增益')}]
  ]}
 ]

 const ISLAND_DILEMMAS=[
  {title:'海滩搁浅的神秘漂流木箱',text:'退潮后南岸礁石卡住了一只钉着铜扣的旧木箱，上面没有收件人名字，晃起来叮当作响。你会怎么处理？',choices:[
   ['叫来邻里一起拆开分给大家',()=>{for(const v of villagers)if(L.people[v.id]?.met)aff(v,3);s.coins+=35;xp(25);toast('全岛相识邻里好感 +3 · 大家凑了 35 金谢礼！')}],
   ['自己仔细研究箱里的古物',()=>{add('amber_gem',1);xp(20);toast('小心清理后发现一枚珍贵的【古海琥珀】×1！')}],
   ['拿去给 ZZJ 一起破译箱底暗纹',()=>{add('treasure_map',1);aff(byId('zzj'),6);toast('ZZJ 顺着暗纹还原出【海盗藏宝图】×1 · ZZJ好感 +6！')}]
  ]},
  {title:'海风小酒馆临时食材告急',text:'今晚游客格外多，酒馆后厨突然人手不够，传来求助消息。你打算怎么帮一把？',choices:[
   ['亲自露一手帮做几份拿手菜',()=>{addChefXp(35);s.coins+=75;xp(25);toast('游客赞不绝口！+75 金 · 厨艺经验 +35！')}],
   ['捐出一点庄园备货换长期分红',()=>{L.idle.coins=(L.idle.coins||0)+95;add('bait',1);toast('酒馆往你的挂机收益箱汇入 +95 金，还赠了秘制星饵 ×1！')}],
   ['建议顺势推出「星灯限定夜饮」',()=>{add('perfume',1);s.mood=100;s.activeBuff={type:'trade',name:'🍻人气口碑(售卖+20%)',timer:240};toast('创意爆火！获赠春日香水×1 + 4分售卖增益！')}]
  ]},
  {title:'冻得发抖的迷路小海鸥',text:'一只翅膀沾着雪花的小海鸥落在了城堡喷泉边，歪着脑袋冲你叫。你要怎么照顾它？',choices:[
   ['回厨房烤条香喷喷的小鱼喂它',()=>{add('pearl',2);addChefXp(18);toast('小海鸥吃饱后衔来两颗【海珍珠】报答你！厨艺 +18')}],
   ['用软布给它搭个暖烘烘的小窝',()=>{s.mood=100;L.cold=0;add('salve',1);toast('心里暖融融的！心情回满 · 获赠松脂暖膏 ×1')}],
   ['喊药师白芷一起给它做全面检查',()=>{add('potion',2);aff(byId('doc'),6);toast('白芷夸你细心！获赠草本药水×2 · 白芷好感 +6')}]
  ]},
  {title:'老仓库角落的发条八音盒',text:'整理城堡角落时，发现一只锈迹斑斑但依然能转动的海岛老八音盒。你想怎么处置它？',choices:[
   ['请铁匠乌木修好摆在城堡大厅',()=>{s.mood=100;aff(byId('town0_1'),6);s.activeBuff={type:'royal',name:'🎵古董八音盒悠扬祝福',timer:240};toast('悠扬乐声回荡城堡！全属性增益 4 分 · 乌木好感 +6')}],
   ['拆开看看里面的稀有星纹齿轮',()=>{add('star_ingot',1);xp(22);toast('竟然拆出一块稀有的【星纹钢锭】×1！')}],
   ['修整一下当成礼物送给 ZZJ',()=>{aff(byId('zzj'),12);record('第'+s.day+'天，把城堡翻出的老八音盒送给了ZZJ，他说旋律像海浪声。');toast('ZZJ 爱不释手！好感 +12 · 写入纪念册')}]
  ]}
 ]

 function openIslandChoice(){
  if(L.daily.dilemmaDone)return toast('今天的奇遇抉择已经完成啦，明天会有新故事！')
  const ev=ISLAND_DILEMMAS[(s.day+floor(L.seed*10))%ISLAND_DILEMMAS.length]
  say({id:'post',name:'🎲 海岛奇遇 · '+ev.title},ev.text,ev.choices.map(([txt,fn])=>[txt,()=>{L.daily.dilemmaDone=true;fn();A.playFanfare();save()}]))
 }

 // =========================================================================
 // RANDOM VISITING GUEST NPCS
 // =========================================================================
 const GUEST_DEFS=[
  {id:'gourmet',name:'美食家 · 陆寻味',coat:0x7c2f44,hat:0xf4e3c8,style:'chef',x:2.6,z:-22.0,desc:'慕名而来品尝星灯城堡私房菜的美食评论家'},
  {id:'poet',name:'流浪诗人 · 沈听风',coat:0x3b667d,hat:0xe5c37a,style:'straw',x:16.4,z:14.6,desc:'乘风环游群岛的吟游诗人，总带着海风祝福'},
  {id:'botanist',name:'植物学者 · 林清露',coat:0x3f7a58,hat:0xdfcf9b,style:'straw',x:-4.4,z:-29.2,desc:'高价收购农产与稀世花草的旅行学者'},
  {id:'painter',name:'旅行画师 · 苏墨白',coat:0x664878,hat:0xd99b66,style:'top',x:4.4,z:-26.6,desc:'专程来为豪华星灯大城堡写生的水彩画师'}
 ]
 const guestModels={}
 GUEST_DEFS.forEach(gd=>{
  const g=ISLE_PRINCESS.buildChibiPerson(gd.coat,gd.hat,0x352522,gd.style)
  g.position.set(gd.x,w.getWalkHeight(gd.x,gd.z),gd.z);g.visible=false;scene.add(g)
  guestModels[gd.id]={...gd,y:w.getWalkHeight(gd.x,gd.z),group:g}
 })

 const merchantGroup=ISLE_PRINCESS.buildChibiPerson(0x2d3b5e,0xdcb158,0x1f2230,'cone')
 merchantGroup.position.set(20.6,0.62,15.6);merchantGroup.rotation.y=-PI/2;merchantGroup.visible=false
 scene.add(merchantGroup)
 const merchantNpc={id:'night_merchant',name:'夜航商 · 苍溟',x:20.6,y:0.62,z:15.6,group:merchantGroup}
 const isMerchantHere=()=>L.merchantDay===s.day&&(hour()>=19||hour()<4)&&here()<0&&!watch.fighting

 // =========================================================================
 // MIDNIGHT SANTA CLAUS (Appears probabilistically on winter midnights 22:00-04:00)
 // =========================================================================
 const santaGroup=(()=>{
  const g=ISLE_PRINCESS.buildChibiPerson(0xc82b3a,0xc82b3a,0xffffff,'cone')
  g.scale.setScalar(1.12)
  const fur=new T.MeshStandardMaterial({color:0xfaf6f0,roughness:.92})
  const goldM=new T.MeshStandardMaterial({color:0xffd46b,metalness:.55,roughness:.28})
  const beltM=new T.MeshStandardMaterial({color:0x231b18,roughness:.75})
  const sackM=new T.MeshStandardMaterial({color:0x9b5a34,roughness:.88})
  const hem=new T.Mesh(new T.TorusGeometry(.30,.065,8,20),fur);hem.rotation.x=PI/2;hem.position.y=.28;g.add(hem)
  const collar=new T.Mesh(new T.TorusGeometry(.24,.06,8,18),fur);collar.rotation.x=PI/2;collar.position.y=.78;g.add(collar)
  const belt=new T.Mesh(new T.CylinderGeometry(.27,.28,.11,14),beltM);belt.position.y=.50;g.add(belt)
  const buckle=new T.Mesh(new T.BoxGeometry(.13,.11,.06),goldM);buckle.position.set(0,.50,.26);g.add(buckle)
  const sack=new T.Mesh(new T.SphereGeometry(.34,12,10),sackM);sack.scale.set(.92,1.15,.78);sack.position.set(0,.68,-.36);g.add(sack)
  const tie=new T.Mesh(new T.TorusGeometry(.11,.03,6,12),goldM);tie.rotation.x=PI/2;tie.position.set(0,1.02,-.36);g.add(tie)
  if(g.userData.rig?.neck){
   const beard=new T.Mesh(new T.SphereGeometry(.20,10,8),fur);beard.scale.set(1.05,1.18,.72);beard.position.set(0,.02,.20);g.userData.rig.neck.add(beard)
   const pom=new T.Mesh(new T.SphereGeometry(.09,8,8),fur);pom.position.set(0,.78,-.04);g.userData.rig.neck.add(pom)
  }
  const glow=new T.Sprite(new T.SpriteMaterial({map:ISLE_PALETTE.textures.starGlow,color:0xffe296,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}))
  glow.scale.set(1.6,1.6,1);glow.position.set(.38,.75,.28);g.add(glow)
  g.visible=false;scene.add(g);return g
 })()
 const santa={id:'santa',name:'圣诞老人 · 尼古拉',x:5.6,y:w.getWalkHeight(5.6,26.2),z:26.2,group:santaGroup,roamX:null,roamZ:null,roamWait:2,dir:0,sparkle:0}
 const isSantaTime=()=>festive()&&here()<0&&!watch.fighting&&(hour()>=22||hour()<4)
 function updateSanta(dt,t){
  const timeOk=isSantaTime()
  if(timeOk&&L.santaNight!==s.day){
   L.santaNight=s.day
   L.santaHere=!L.santaCount||random()<0.62
   if(L.santaHere){
    const [sx,sz]=pushClear(5.8,26.2);santa.x=sx;santa.z=sz;santa.y=w.getWalkHeight(sx,sz);santa.roamX=null;santa.roamWait=1.5
    A.playBell();burst(3.1,w.getWalkHeight(3.1,27)+1.8,27,0xffe488,22,1.2,true)
    toast('🔔 叮铃铃……圣诞树那边传来雪橇铃声，好像有红衣服的老爷爷？')
    save()
   }
  }
  const show=timeOk&&!!L.santaHere
  santaGroup.visible=show
  if(!show)return
  const sd=distance(santa);let walk=false
  if(sd>=3.2&&dt>0){
   santa.roamWait-=dt
   if(santa.roamWait<=0){
    if(santa.roamX==null){const [rx,rz]=pickRoamSpot(3.1,27,3.0,5.6);santa.roamX=rx;santa.roamZ=rz}
    const dx=santa.roamX-santa.x,dz=santa.roamZ-santa.z,dd=hypot(dx,dz)
    if(dd>.32){
     const sp=min(dd,1.15*dt),[nx,nz]=pushClear(santa.x+dx/dd*sp,santa.z+dz/dd*sp)
     if(w.getWalkHeight(nx,nz)>.44){santa.x=nx;santa.z=nz;walk=true;santa.dir=Math.atan2(dx,dz)}
     else{santa.roamX=null;santa.roamWait=3+random()*3}
    }else{santa.roamX=null;santa.roamWait=3.5+random()*4}
   }
  }
  santa.y=w.getWalkHeight(santa.x,santa.z)
  const st=walk?sin(t*6.8)*.32:0
  santaGroup.position.set(santa.x,santa.y+abs(st)*.08+.015*sin(t*2),santa.z)
  const faceDir=sd<4.6?Math.atan2(s.px-santa.x,s.pz-santa.z):santa.dir
  santaGroup.rotation.y+=Math.atan2(sin(faceDir-santaGroup.rotation.y),cos(faceDir-santaGroup.rotation.y))*min(1,.1+dt*6)
  if(santaGroup.userData.rig){
   const {arms,legs}=santaGroup.userData.rig,wave=sd<4.6&&!walk
   for(let j=0;j<2;j++){
    arms[j].rotation.set(wave&&j===1?-2.45:(j?st:-st)*.55,0,wave&&j===1?.45*sin(t*10):0)
    legs[j].position.z=.074+(j?-st:st)*.24;legs[j].position.y=.085+abs(st)*.14
   }
  }
  if((santa.sparkle-=dt)<=0){santa.sparkle=.55;burst(santa.x,santa.y+1.1,santa.z,0xffdf88,2,.45,false)}
 }
 function talkSanta(){
  const claimed=L.santaGiftDay===s.day,withZzj=zzjFollowing()
  const opts=[]
  if(!claimed){
   opts.push(['🎁 收下圣诞老人的午夜礼物',()=>{
    L.santaGiftDay=s.day;L.santaCount=(L.santaCount||0)+1
    add('tea',1);add('cookie',2);add('rocket',2);s.coins+=50;s.mood=100;L.cold=0;L.tonic=max(L.tonic,300)
    s.activeBuff={type:'royal',name:'🎅圣诞老人的祝福(全收益提升)',timer:300}
    A.playFanfare();burst(s.px,s.py+1.4,s.pz,0xffd670,26,1.1,true);ring(santa.x,santa.y+.2,santa.z,0xff9aa8,3.6);save()
    say(santa,'哈哈，收好咯！里面有热可可茶、星糖曲奇、烟花和一点零花钱。快去暖和暖和，别冻着啦！')
    toast('🎅 圣诞礼物：50 金 + 热茶 + 曲奇×2 + 烟花×2 · 寒意清空 · 心情回满！')
   }])
  }
  opts.push(['🎆 一起放场午夜烟花！',()=>{
   close();for(let j=0;j<5;j++)setTimeout(()=>fire(santa.x+sin(j*2.4)*3.5,santa.y+2.2,santa.z+cos(j*2.4)*3.5),j*420)
   watch.voice(santa,'噢呵呵——看天上！这座小岛的雪夜比北极还亮堂！','laugh')
  }])
  opts.push(['🦌 听你讲讲驯鹿的八卦',()=>{
   const stories=[
    '鲁道夫刚才闻到南希面包房的肉桂味，差点连雪橇带我一块儿拐进烟囱里，拉都拉不住！',
    '今年岛上的烟囱都修得太干净了，我滑下来居然一点灰都没沾到，这在圣诞界可是头一回。',
    '小声告诉你，ZZJ 刚才偷偷问我能不能给你的披风多施一道防风咒——这孩子比我还操心呢。'
   ]
   say(santa,stories[floor(random()*stories.length)])
  }])
  opts.push(['✨ 许一个明天的暖心愿望',()=>{
   s.mood=100;L.cold=0;A.playBell();save()
   say(santa,'我记在红本本上啦。明天一睁眼，岛上的风会更温柔一点的，晚安，扬扬。')
  }])
  const line=claimed
   ?'噢呵呵，还没困呀？驯鹿们在云层上打盹呢，我再陪你站一会儿。'
   :'嘘——小声点，扬扬！本来想偷偷把礼物塞在圣诞树下就溜的，结果被你撞个正着！'+(withZzj?'哟，身边还跟着位护花使者，那我可得多塞两块星糖曲奇给你们分着吃！':'这么晚还没睡，是在等下雪，还是在等我呀？')
  say(santa,line,opts)
 }

 function activeGuest(){
  if(!L.visitor||L.visitor.day!==s.day||here()>=0||watch.fighting)return null
  if(hour()<7||hour()>=21.5)return null
  return guestModels[L.visitor.id]||null
 }
 function spawnDailyVisitor(){
  if(L.visitor&&L.visitor.day===s.day)return
  if(random()<0.78){
   const gd=GUEST_DEFS[floor(random()*GUEST_DEFS.length)]
   const dishPool=['dish_tomato_egg','dish_fish_steak','dish_fish_soup','dish_pumpkin_soup','dish_apple_pie','dish_berry_pancake','cookie',...(L.upgrades.kitchen>=2?['dish_pudding','dish_pancake_tower','dish_pasta']:[])]
   const pigPool=['tulip','crystal','pearl','bloom','berry']
   L.visitor={day:s.day,id:gd.id,done:false,wantDish:dishPool[floor(random()*dishPool.length)],wantPigment:pigPool[floor(random()*pigPool.length)]}
  }else L.visitor=null
 }

 function talkGuest(g){
  const v=L.visitor;if(!v)return
  if(g.id==='gourmet'){
   const dish=I[v.wantDish],have=s.bag[v.wantDish]||0,spiced=(L.seasonedDishes[v.wantDish]||0)>0
   const pay=Math.round(dish.sell*(spiced?2.8:2.2))
   if(v.done)return say(g,'方才那道'+dish.name+'真是回味无穷！下回航行经过我一定还来拜访这座豪华城堡。')
   say(g,'久闻星灯城堡大厨的威名！我今日专程登岛，特别想品尝一道【'+dish.name+'】。若是加了点睛秘料，我愿出 2.8 倍赏金！',[
    ['呈上 '+dish.name+(spiced?' ★秘制':'')+'（+'+pay+' 金 + 厨艺+30）',()=>{
     if((s.bag[v.wantDish]||0)<1)return
     s.bag[v.wantDish]--;if(spiced)L.seasonedDishes[v.wantDish]--
     v.done=true;s.coins+=pay;addChefXp(30);xp(42);A.playFanfare()
     ring(g.x,g.y,g.z,0xffd56b,3.2);burst(g.x,g.y+1.2,g.z,0xffe488,20,1.0,true)
     say(g,spiced?'天哪！这股秘制余香简直是艺术品！请务必收下这份赏金！':'火候恰到好处，不虚此行！这 '+pay+' 金请收好。')
     toast('美食评论家大加赞赏！+'+pay+' 金 · 厨艺 +30')
     save()
    },have<1]
   ])
  }else if(g.id==='poet'){
   if(v.done)return say(g,'海风把今天这首诗带向远处了。愿星灯常伴你们。')
   const poems=['「白塔望星海，暖灯照归舟；庭前喷泉落，雪夜有人留。」','「潮生珊瑚岸，风过樱雨原；两盏热姜茶，便胜人间暖。」']
   say(g,poems[s.day%poems.length]+' —— 你今天想求哪一种诗篇祝福？',[
    ['丰收祝福（农牧暴击 · 4分）',()=>{v.done=true;s.activeBuff={type:'harvest',name:'🎵诗人丰收诗篇',timer:240};s.mood=100;xp(24);A.playBell();save();say(g,'愿田里的穗子都迎风饱满！')}],
    ['海风垂钓诗（钓鱼暴击 · 4分 + 星饵）',()=>{v.done=true;s.activeBuff={type:'angler',name:'🎵诗人潮汐诗篇',timer:240};add('bait',1);s.mood=100;xp(24);A.playBell();save();say(g,'赠你一粒秘制星饵，祝满载而归！')}],
    ['打听岛上秘闻与口味',()=>{
     v.done=true;const un=villagers.filter(o=>o.id!=='zzj'&&TASTES[o.id]&&!noteOf(o.id).clue)
     if(un.length){const tk=un[floor(random()*un.length)];noteOf(tk.id).clue=true;save();say(g,'听岛民聊天时记下一桩趣事——'+label(tk.name)+'：'+TASTES[tk.id].clue+'（已记入口味笔记）')}
     else{add('tea',1);save();say(g,'你对岛上大家早已如数家珍啦，这杯热茶送你暖手。')}
    }]
   ])
  }else if(g.id==='botanist'){
   const goods=['tomato','pumpkin','berry','rice','lotus','tulip','herb','night_shroom','ice_flower','resin','bloom','maple']
   panel('植物学者 · 林清露　·　高价 1.7× 收购样本',d=>{
    el(d,'p','「这座海岛的生态真让人着迷！今天我按 1.7 倍价格收购农产与稀世花草样本。」')
    if(!v.done)btn(d,'领取今日学者赠礼 · 稀缺良种 ×2',()=>{
     v.done=true;const sk=s.regions.region_grove?['seed_tulip','seed_lotus','seed_herb'][floor(random()*3)]:['seed_pumpkin','seed_berry'][floor(random()*2)]
     add(sk,2);A.playFanfare();save();toast('林清露赠送 '+I[sk].name+' ×2！');talkGuest(g)
    },'gold')
    let any=false
    for(const k of goods){
     const cnt=s.bag[k]||0;if(cnt<1||!I[k])continue
     any=true;const pr=Math.round(I[k].sell*1.7)
     btn(d,'出售 1 份 '+I[k].name+'（余 '+cnt+'） → +'+pr+' 金',()=>{s.bag[k]--;s.coins+=pr;A.playCoin();save();talkGuest(g)},'row5')
    }
    if(!any)el(d,'p','行囊里暂时没有农产或稀世花草可以出售。')
   })
  }else if(g.id==='painter'){
   const pig=I[v.wantPigment],have=s.bag[v.wantPigment]||0
   if(v.done)return say(g,'画里的星灯大城堡真有气势！你朋友要是看见这座庄园，一定会羡慕坏的。')
   say(g,'这座带双塔与喷泉庭院的星灯城堡太气派了！我正在画水彩速写，还差 1 份【'+pig.name+'】调色。',[
    ['提供 '+pig.name+' ×1（+85 金 + 水彩纪念）',()=>{
     if((s.bag[v.wantPigment]||0)<1)return
     s.bag[v.wantPigment]--;v.done=true;s.coins+=85;s.mood=100;xp(36);A.playFanfare()
     const gotGem=random()<0.45;if(gotGem)add('amber_gem',1)
     record('第 '+s.day+' 天，旅行画师苏墨白在喷泉庭院为扬扬和星灯大城堡画了一幅水彩速写。')
     save();say(g,'色彩太绝了！画稿已收进你的纪念册。'+(gotGem?'这枚我在旅途中捡的【古海琥珀】也送给你！':''))
     toast('获得 85 金'+(gotGem?' + 古海琥珀 ×1':'')+' · 速写已记入纪念册')
    },have<1],
    ['请画师直接画一幅城堡速写（免费）',()=>{
     v.done=true;s.mood=100;xp(18);A.playBell()
     record('第 '+s.day+' 天，旅行画师苏墨白为星灯大城堡留下了晴日速写。')
     save();say(g,'画好啦！已经帮你夹进旅程的纪念册里了。')
    }]
   ])
  }
 }

 // Beach Bottle, Buried Treasure, Blizzard Ice Flowers
 const beachSpots=[[10.8,28.5],[12.5,24.2],[-6.8,37.8],[4.5,38.2],[15.2,21.5]]
 const digSpots=[
  {x:-9.5,z:19.0,hint:'家园西侧老树与鸡舍附近的草坡'},
  {x:6.2,z:2.5,hint:'营造工坊南边微坡的草丛旁'},
  {x:-15.5,z:-24.5,hint:'城堡西翼花园露台的边缘'},
  {x:10.5,z:-24.0,hint:'城堡东翼星辉坪的花坛边'},
  {x:8.5,z:31.5,hint:'南岸海景木栈道旁'}
 ]
 const bottleMesh=M.createBottle3D(1.35)
 const bottleGlow=new T.Sprite(new T.SpriteMaterial({map:ISLE_PALETTE.textures.starGlow,color:0xffe488,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}))
 bottleGlow.scale.set(1.3,1.3,1);bottleGlow.position.y=.35;bottleMesh.add(bottleGlow)
 bottleMesh.visible=false;scene.add(bottleMesh)

 const treasureMesh=new T.Group()
 const mound=new T.Mesh(new T.SphereGeometry(.55,10,8),new T.MeshStandardMaterial({color:0xb5895a,roughness:.92}))
 mound.scale.set(1.2,.42,1.2);treasureMesh.add(mound)
 const tGlow=new T.Sprite(new T.SpriteMaterial({map:ISLE_PALETTE.textures.starGlow,color:0xffcf54,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}))
 tGlow.scale.set(1.7,1.7,1);tGlow.position.y=.55;treasureMesh.add(tGlow)
 treasureMesh.visible=false;scene.add(treasureMesh)

 const iceSpots=[[-13.5,-26.5],[9.2,-27.0],[-7.5,14.5],[4.2,-8.0]]
 const iceNodes=iceSpots.map(([x,z],idx)=>{
  const g=M.createIceFlower3D(1.45)
  const sp=new T.Sprite(new T.SpriteMaterial({map:ISLE_PALETTE.textures.starGlow,color:0x8beeff,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}))
  sp.scale.set(1.15,1.15,1);sp.position.y=.3;g.add(sp)
  g.position.set(x,w.getWalkHeight(x,z),z);g.visible=false;scene.add(g)
  return {idx,x,z,g}
 })

 function spawnDailyBottle(){
  if(L.daily.bottlePicked)return
  const sp=beachSpots[floor(random()*beachSpots.length)]
  L.daily.bottlePos={x:sp[0],z:sp[1]}
 }
 function pickFortune(){
  const f=FORTUNES[floor(random()*FORTUNES.length)]
  L.fortune=f.id
  if(f.id==='merchant'||random()<0.38){
   L.merchantDay=s.day
   const pool=['tomato','pumpkin','apple','wood','crystal','pearl','fish_bream','fish_bass','dish_tomato_egg','dish_apple_pie','dish_pumpkin_soup','resin','bloom','shell','maple','ice_flower']
   const a=pool[floor(random()*pool.length)]
   let b=pool[floor(random()*pool.length)];if(b===a)b='crystal'
   L.merchantHot=[a,b]
   L.merchantStock={bait:3,ice_flower:2,star_ingot:1,rocket:4}
  }
 }
 const day=()=>{
  if(L.daily.day!==s.day){
   L.daily={day:s.day};L.next=60;L.event=null
   pickFortune();spawnDailyBottle();spawnDailyVisitor()
  }else{
   if(!L.fortune)pickFortune()
   if(!L.visitor&&!L.daily.visInit){L.daily.visInit=true;spawnDailyVisitor()}
  }
 }
 day()

 function btn(parent,text,fn,cls='',disabled=false){
  const b=document.createElement('button');b.className=cls;b.textContent=text;b.disabled=disabled
  b.onclick=()=>{b.blur();fn()};parent.append(b);return b
 }
 function el(parent,tag,text,cls=''){const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e}
 function panel(name,draw){modal(name,null,null,body=>{const div=el(body,'div','','paper');draw(div)})}
 function tidy(body,title){
  title.textContent=clean(title.textContent)
  for(const e of document.querySelectorAll('.tab-pill,.ic-title,.ic-tag,.card-btn,.req-chip'))e.textContent=clean(e.textContent)
  for(const card of body.querySelectorAll('.info-card')){
   const d=card.querySelector('.ic-desc');if(!d)continue
   const details=document.createElement('details');d.replaceWith(details);el(details,'summary','详情');details.append(d)
  }
 }
 function clean(t){return t.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu,'').replace(/\s+/g,' ').trim()}
 const artCache=new Map()
 function art(d,key,c='badge6'){
  if(!artCache.has(key))artCache.set(key,IsleIcon(key,I[key]?.cat))
  const mark=el(d,'span','',c);mark.innerHTML=artCache.get(key);return mark
 }

 function decodeTreasure(fromZZJ=false){
  if(L.treasure&&!L.treasure.dug){
   route(L.treasure.x,L.treasure.z,'隐藏宝藏')
   return toast('岛上已经标好一处宝藏位置了，快去挖开吧！')
  }
  const sp=digSpots[floor(random()*digSpots.length)]
  L.treasure={x:sp.x,z:sp.z,hint:sp.hint,dug:false,fromZZJ}
  save()
  route(sp.x,sp.z,fromZZJ?'ZZJ 标出的宝藏点':'藏宝图标记点')
  toast((fromZZJ?'ZZJ 破译出精确坐标：':'藏宝图指向：')+sp.hint+'（已开启金色引路）')
 }
 function digTreasure(){
  if(!L.treasure||L.treasure.dug)return
  L.treasure.dug=true;treasureMesh.visible=false
  const coinLoot=60+floor(random()*55)
  s.coins+=coinLoot
  const rarePool=L.treasure.fromZZJ?['amber_gem','star_ingot','ice_flower','pearl']:['amber_gem','crystal','pearl','bait']
  const rareId=rarePool[floor(random()*rarePool.length)]
  add(rareId,1);xp(38);p.triggerAction('cheer',.9);A.playFanfare()
  ring(s.px,s.py,s.pz,0xffd56b,3.8);burst(s.px,s.py+1,s.pz,0xffe488,24,1.2,true)
  toast('挖到海岛秘宝！+'+coinLoot+' 金 · '+I[rareId].name+' ×1')
  L.treasure=null;s.guideTimer=0;save()
 }

 function openMerchantShop(){
  if(!isMerchantHere())return toast('夜航商船尚未靠岸（19:00–04:00 出没）')
  L.merchantHot??=['crystal','dish_apple_pie']
  L.merchantStock??={bait:3,ice_flower:2,star_ingot:1,rocket:4}
  panel('夜航商 · 苍溟　·　'+s.coins+' 金',d=>{
   el(d,'p','「今夜顺风靠岸，只待到清晨四点。这两样紧俏货，我按 1.8 倍高价收！」')
   for(const hid of L.merchantHot){
    const it=I[hid];if(!it)continue
    const have=s.bag[hid]||0,price=Math.round(it.sell*1.8)
    btn(d,'高价卖出 '+it.name+'（持有 ×'+have+'） → +'+price+' 金',()=>{
     if((s.bag[hid]||0)<1)return
     s.bag[hid]--;s.coins+=price;A.playCoin();save();openMerchantShop()
    },'gold',have<1)
   }
   el(d,'p','—— 限量珍品船货 ——')
   const catalog=[['bait','秘制星饵',38,'钓鱼自动消耗，稀有鱼率大增'],['ice_flower','冰晶花',110,'稀有雪花，顶级秘料或研发名汤'],['star_ingot','星纹钢锭',185,'强化战锤+4/+5、Lv.3厨房与金库材料'],['rocket','星屑烟花',14,'露天按 Z 燃放']]
   for(const [k,nm,cost,desc] of catalog){
    const left=L.merchantStock[k]||0
    btn(d,'购入 '+nm+' · '+cost+' 金（余 '+left+'） — '+desc,()=>{
     if(left<1||s.coins<cost)return
     s.coins-=cost;L.merchantStock[k]--;add(k,1);A.playTrade();save();openMerchantShop()
    },'row5',left<1||s.coins<cost)
   }
  })
 }

 // =========================================================================
 // BAG & SUPPLIES
 // =========================================================================
 function bag(tab='all'){
  const tabs=[['all','全部'],['supply','补给'],['dish','料理'],['crop','农产'],['fish','鱼获'],['mat','材料'],['seed','种子']].map(([id,label])=>({id,label}))
  modal('行囊　·　'+s.coins+' 金',tabs,tab,(body,cat)=>{
    const pane=el(body,'div','','split5'),list=el(pane,'div','','list5'),info=el(pane,'article','选中物品，查看用途。')
    for(const [id,n]of Object.entries(s.bag)){
      let it=I[id];if(n<1||!it||cat!=='all'&&it.cat!==cat)continue
      const entry=btn(list,'',()=>{
       list.querySelector('.sel')?.classList.remove('sel');entry.classList.add('sel')
       info.replaceChildren();art(info,id,'preview6');el(info,'small',({dish:'料理',crop:'作物',seed:'种子',supply:'补给',mat:'材料',fish:'鱼获'})[it.cat]+'　/　'+it.sell+' 金')
       const sCnt=L.seasonedDishes[id]||0
       el(info,'h2',it.name+(sCnt>0?' · 秘制×'+sCnt:''));el(info,'p',clean(it.useText||''));if(it.buffName)el(info,'p',it.buffName)
       const bonuses=[['bun'===id?32:it.hunger,'bun','饱食'],['bun'===id?18:it.energy,'energy','精力'],[it.mood,'mood','心情']].filter(b=>b[0])
       if(bonuses.length){const div=el(info,'div','','perks6');for(const [value,key,nm] of bonuses){const item=el(div,'span','');art(item,key);el(item,'small',nm+' +'+value)}}
       if((it.hunger||it.energy||it.cat==='supply')&&!['egg','pumpkin','night_shroom','lotus','bait'].includes(id))btn(info,it.cat==='supply'?'使用':'品尝',()=>{close();if(it.cat==='supply')useSupply(id);else eat(id)},'gold')
       if(it.cat==='dish'&&id!=='dish_mystery')btn(info,'上架到私房外卖柜（挂机售卖）',()=>{close();openEstateHub('counter')})
       if(id==='fish_jelly')btn(info,'制成两瓶灯油',()=>{s.bag[id]--;s.flasks+=2;save();bag(cat)})
       if(id==='rocket')btn(info,'点燃烟花',()=>{close();if(firework())fire(s.px,s.py+1,s.pz)})
       if(id==='treasure_map')btn(info,'解读海盗藏宝图',()=>{close();s.bag.treasure_map--;decodeTreasure(false)},'gold')
       if(id==='bottle')el(info,'p','带着它去找 ZZJ，他能帮你破译瓶里的暗号坐标！')
      })
      art(entry,id);el(entry,'span',it.name+(L.seasonedDishes[id]>0?' ★':''));el(entry,'b','× '+n)
    }
    if(list.firstChild)list.firstChild.click();else info.textContent='还没有收集到这一类物品。'
  })
 }
 function useSupply(id){
  if(!s.bag[id])return
  if(s.mounted)ride(false)
  s.bag[id]--
  if(id==='bun'){s.hunger=clamp(s.hunger+32);s.energy=clamp(s.energy+18)}
  else{L.health=clamp(L.health+(id==='potion'?45:id==='salve'?22:6));L.cold=0;L.tonic=max(L.tonic,id==='salve'?240:id==='tea'?120:30)}
  watch.heal(id==='potion'?40:id==='salve'?20:5);mouth(id);A.playBell();save()
 }
 function firework(){if(inside()||!s.bag.rocket){toast(inside()?'到室外再放吧':'烟花用完了');return false}s.bag.rocket--;save();return true}

 // =========================================================================
 // MAIN STORY & JOURNAL
 // =========================================================================
 const story=[
 ['落雪前的邮戳','去出生地前方的红信箱取信',-2.77,25.45],
 ['亮着的窗','去城堡东翼找 ZZJ',14,-41.82],
 ['消失的一行','带三个暖木去找言初',5.2,8.8],
 ['炉火不灭','在城堡做一道菜，带给 ZZJ',14,-41.82],
 ['第一封回音','从奥文处出航，解开雪谷三色铃',14.2,15.8],
 ['纸上的春天','去樱雨原，找到第二枚印记',14.2,15.8],
 ['潮声带信','从珊瑚湾取回第三枚印记',14.2,15.8],
 ['秋天的尾声','在琥珀森找到最后的印记',14.2,15.8],
 ['留一盏灯','和 ZZJ 的好感达到 30，再一起校准终端',14,-41.82],
 ['没有寄件人的信','点亮六盏星灯，等到下一晚找 ZZJ',14,-41.82],
 ['致下一个冬天','到红信箱寄出你的回信',-2.77,25.45],
 ['雪夜的回信','在书房听 ZZJ 读回信',14,-41.82]
 ]
 const clues=[[0,2,1],[1,0,2],[2,1,0],[2,0,1]],colors=['蓝','橙','紫']
 function advance(){
  L.history.push(story[L.stage][0]);L.stage++;L.storyDay=s.day;xp(28);A.playFanfare()
  if(story[L.stage])toast('新篇　'+story[L.stage][0]);else toast('第一卷终　·　来年的雪')
  save()
 }
 function goal(){
  let j=L.stage,part=story[j];if(!part)return null
  if(j>=4&&j<=7&&here()===j-4&&!L.stamps.includes(j-4)){const [,x,z]=V.islands[j-4];return [part[0],'查看中央石碑',x,z]}
  if(j>=4&&j<=7&&L.stamps.includes(j-4))return [part[0],j>4&&s.day===L.storyDay?'等到明天，在东翼终端录入印记':'在东翼终端录入印记',12.35,-42.2]
  if(j===1||j===3||j===8||j===9||j===11){const zz=byId('zzj');if(zz)return [part[0],part[1],zz.x,zz.z]}
  return part
 }

 function journal(defTab='story'){
  modal('旅程',[{id:'story',label:'今日与主线'},{id:'side',label:'岛民支线'},{id:'isle',label:'经营目标'},{id:'friends',label:'邻里'},{id:'tastes',label:'口味笔记'},{id:'notes',label:'纪念册'}],defTab,(body,t)=>{
    const d=el(body,'div','','paper')
    if(t==='story'){
     const ft=FORTUNES.find(f=>f.id===L.fortune)||FORTUNES[0]
     el(d,'small','今日运势 · '+ft.name+'　　厨艺 Lv.'+L.chefLv+'　　来信 '+L.history.length+'/'+story.length)
     el(d,'p',ft.desc)
     if(!L.daily.dilemmaDone)btn(d,'🎲 今日海岛奇遇抉择（不同选择不同结果！）',()=>{close();openIslandChoice()},'gold')
     const gst=activeGuest()
     if(gst)btn(d,'★ 今日来访客 · '+gst.name+'（'+gst.desc+'）',()=>route(gst.x,gst.z,gst.name),'gold')
     if(isMerchantHere())btn(d,'★ 夜航商 · 苍溟已靠岸晨曦栈桥！',()=>route(merchantNpc.x,merchantNpc.z,'夜航商 · 苍溟'),'gold')
     const g=goal()
     el(d,'h2',g?g[0]:'这一封信，终于送到了。')
     if(g){el(d,'p',g[1]);btn(d,'循光前往',()=>route(g[2],g[3],g[0]),'gold')}
     const zz=byId('zzj'),zs=zzjSchedule()
     if(zz)btn(d,'找 ZZJ · '+(zzjFollowing()?'正在陪你逛街':zs.place),()=>route(zz.x,zz.z,'ZZJ'))
     if(L.treasure&&!L.treasure.dug)btn(d,'引路去挖宝藏 · '+L.treasure.hint,()=>route(L.treasure.x,L.treasure.z,'隐藏宝藏'))
     if(L.event?.kind&&!L.event.done)btn(d,'寻找线索',findEvent)
     if(L.event?.id&&!L.event.done)btn(d,'带我去帮忙',()=>{const v=byId(L.event.id);route(v.x,v.z,v.name)})
     if(L.event)el(d,'p',(L.event.done?'已完成　·　':'今日小事　·　')+L.event.text)
     if(L.history.length)el(d,'p','已经走过　'+L.history.join('　/　'))
    }else if(t==='side'){
     const qs=town.listSideQuests()
     el(d,'p','随着海岛版图逐步解锁，各地邻居会发布专属支线任务。点击即可引路前往！')
     for(const q of qs){
      const st=town.sqStatus(q.id),npc=byId(q.npc)
      const tag=st===2?'✓ 已完成':st===1?'● 进行中':'★ 可接取'
      btn(d,tag+'　'+q.title+'（'+label(npc.name)+'）\n'+q.desc,()=>route(npc.x,npc.z,npc.name),'row5')
     }
    }else if(t==='isle'){
     const ch=chapters[s.chapterIdx];el(d,'h2',ch?.title||'领主日常')
     if(ch){for(const a of ch.steps)btn(d,a.label+'　'+min(a.target,a.cur(s))+' / '+a.target,()=>route(a.guide.x,a.guide.z,a.guide.name),'row5')
       if(ch.steps.every(a=>a.cur(s)>=a.target))btn(d,'领取奖励',()=>{claim.click();journal('isle')},'gold')}
     btn(d,'打开庄园运营与设施升级',()=>{close();openEstateHub('idle')},'gold')
     btn(d,'查阅图鉴',()=>book('ach'))
    }else if(t==='friends'){
     btn(d,'分区岛民册　·　收集纪念物',town.index,'gold')
     for(const v of villagers.filter(v=>town.available(v)&&L.people[v.id].met)){const f=L.people[v.id];btn(d,v.name+'　♡ '+f.aff+'　'+(v.id==='zzj'?(zzjFollowing()?'同行中':zzjSchedule().place):v.order&&f.met?'想要 '+I[v.order.itemId].name:''),()=>route(v.x,v.z,v.name),'row5',!s.regions[v.region])}
    }else if(t==='tastes'){
     el(d,'p','多和岛民聊聊、打听或试送料理，就会记下他们的口味线索与挚爱菜品。精准送出挚爱料理可获大幅好感与惊喜回礼！')
     const list=villagers.filter(v=>L.people[v.id]?.met&&(TASTES[v.id]||L.tasteNotes[v.id]?.clue||L.tasteNotes[v.id]?.favs?.length))
     if(!list.length)el(d,'p','还没有打听到口味线索，快去和大家聊聊天吧。')
     for(const v of list){
      const tn=noteOf(v.id),ts=getTaste(v)
      const favStr=tn.favs.length?('挚爱已验证：'+tn.favs.map(k=>I[k]?.name||k).join('、')):'挚爱料理：？？？'
      const clueStr=tn.clue?('线索：'+ts.clue):'线索：尚未打听（聊聊或问 ZZJ）'
      btn(d,v.name+'　|　'+favStr+'\n'+clueStr,()=>route(v.x,v.z,v.name),'row5')
     }
    }else{
     el(d,'p','去过的地方　'+(L.visits.length?L.visits.map(k=>V.islands[k][0]).join('、'):'晨曦家园湾'))
     el(d,'p','星岛主厨 Lv.'+L.chefLv+'　·　隐藏菜谱 '+L.unlockedRecipes.length+'/4　·　完美料理 '+(L.perfect||0)+' 次　·　共赏日出 '+(L.sunrises||0)+' 次')
     for(const text of L.mail)el(d,'p',text)
     if(!L.mail.length)el(d,'p','第一封信还躺在邮筒里。')
    }
  })
 }
 function route(x,z,name,how='',npcId=''){ 
  close()
  if(V.index(x,z)!==here())return ferry()
  if(inside()&&abs(x)>8&&abs(s.px-x)>7){z=-40.55;x=Math.sign(x)*8.2;name='穿过侧门';how='先穿过侧门再继续跟随指引';npcId=''}
  guide({x,z,name,how,npcId});s.guideTimer=55
 }

 const voices=IsleVoices(A)
 function speechStop(){voices.stop()}
 function speak(v,line,mode){if(L.voice)voices.chirp(v,line,mode)}
 const watch=IsleWatch(ctx,{L,btn,el,speak,panel,modal,close,save,xp,add,toast,inside,here,travel,rise,ride,burst,ring,town,route,pushClear,rest:()=>rest,food:()=>foodTime,photo:()=>photo,race:()=>race,zzjFollowing})

 const box=$('talk5')
 function bye(){speechStop();box.hidden=true;active=null;s.mode='play';keys.clear();save()}
 function say(v,line,choices=[]){
  rise();if(s.mounted)ride(false);active=v;s.mode='dialog';keys.clear();box.hidden=false;box.replaceChildren()
  const f=L.people[v.id];el(box,'small',v.name+(f?'　　 ♡ '+f.aff:''));el(box,'p',line)
  const row=el(box,'div','')
  for(const [text,fn,locked]of choices)btn(row,text,()=>{bye();fn()},'',locked)
  btn(row,choices.length?'离开':'好',bye,'bye5');speak(v,line)
  if(v.group){v.nod=.86;s.yaw=Math.atan2(v.x-s.px,v.z-s.pz)}
 }
 const letter={name:'给扬扬',id:'zzj'}
 function record(line){if(!L.mail.includes(line))L.mail.unshift(line)}
 function aff(v,n){const f=L.people[v.id];if(!f)return;const extra=L.fortune==='social'&&n>0?2:0;f.aff=clamp(f.aff+n+extra);v.hopTimer=.7;save()}

 // =========================================================================
 // ZZJ LIVING SCHEDULE, ROMANTIC EVENTS & PRACTICAL HELP
 // =========================================================================
 function zzjSchedule(){
  const wth=weather(),h=hour()
  if(wth==='暴雪'||wth==='暴雨')return {x:14,z:-41.82,y:4.57,sit:true,rot:PI,place:'东翼书房（避风煮茶）',line:wth==='暴雪'?'外面暴雪太大了，快进屋暖暖手，我刚煮好热姜茶。':'雨下得这么急，你淋湿没？先过来歇会儿。'}
  if(h>=5&&h<7.5)return {x:18.6,z:15.2,y:0.62,sit:false,rot:PI*0.5,place:'晨曦栈桥（观海看日出）',line:'晨海的风很清透，天边正好开始泛金了。要不要一起看会儿日出？'}
  if(h>=7.5&&h<11.5)return {x:14,z:-41.82,y:4.57,sit:true,rot:PI,place:'东翼书房（写代码）',line:'等一下，这行写完。好啦，今早想去哪儿玩？'}
  if(h>=11.5&&h<13.5)return {x:-2.4,z:14.2,y:w.getWalkHeight(-2.4,14.2),sit:false,rot:-.4,place:'面包房旁（顺路买午饭）',line:'刚从南希那儿买了热面包，刚好撞见你。午饭打算吃什么？'}
  if(h>=13.5&&h<17){
   if(s.day%2===0)return {x:-12.2,z:-41.2,y:4.24,sit:false,rot:-PI/2,place:'西翼工坊（调装置）',line:'我在工坊顺手调了几个小零件，你有什么想做的我可以帮忙打下手。'}
   return {x:14,z:-41.82,y:4.57,sit:true,rot:PI,place:'东翼书房（整理海图）',line:'下午阳光正好，我正在把你最近探索过的航线备份起来。'}
  }
  if(h>=17&&h<19.5)return {x:-3.8,z:-24.6,y:w.getWalkHeight(-3.8,-24.6),sit:false,rot:0,place:'城堡喷泉营火（等你回来）',line:'傍晚风凉，我在城堡喷泉旁生了点篝火等你。新修的大城堡和喷泉真气派，晚点一起在庭院里散散步？'}
  return {x:14,z:-41.82,y:4.57,sit:true,rot:PI,place:'东翼书房（留灯等你）',line:'扬扬，你来得刚好。我给你留了盏灯。'}
 }

 function triggerHug(v){
  rise();if(s.mounted)ride(false);keys.clear()
  const ang=Math.atan2(s.px-v.x,s.pz-v.z)
  const [hx,hz]=pushClear(v.x+sin(ang)*.64,v.z+cos(ang)*.64)
  s.px=hx;s.pz=hz;s.py=w.getWalkHeight(s.px,s.pz)
  s.yaw=Math.atan2(v.x-s.px,v.z-s.pz)
  v.group.rotation.y=ang;hugTimer=2.55;v.hug=2.55
  const wasCold=L.cold>42,wasHurt=L.watch.hp<62,wasRain=weather()==='暴雨'
  L.cold=0;s.mood=clamp(s.mood+20);watch.heal(10)
  if(!L.daily.zzjHug){L.daily.zzjHug=true;aff(v,4)}
  burst(s.px,s.py+1.35,s.pz,0xff7ea8,18,.7,true);ring(v.x,v.y+.2,v.z,0xffcf88,2.2);A.playBell()
  const reply=wasCold?'手怎么冰成这样……多抱一会儿，暖过来再走。':wasHurt?'怎么又弄伤自己了？下回有海盗别一个人硬扛，叫我。':wasRain?'头发都淋湿了，笨蛋。先暖和暖和。':['抱一下就充好电了。','怎么突然撒娇啦？那我也回抱紧一点。','不管今天多累，回到我这儿就没事了。'][floor(random()*3)]
  watch.voice(v,reply,'laugh')
  toast('温暖的拥抱 · 寒意清空 · 心情 +20 · 生命 +10')
  save()
 }

 function startSunriseDate(v){
  close();rise();if(s.mounted)ride(false);keys.clear()
  L.sunriseDate=0;L.daily.sunrise=true;L.sunrises=(L.sunrises||0)+1
  s.px=18.2;s.pz=14.6;s.py=w.getWalkHeight(s.px,s.pz);s.yaw=PI*0.5
  v.x=18.2;v.z=15.9;v.y=w.getWalkHeight(v.x,v.z);v.group.rotation.y=PI*0.5
  s.clockMinutes=5*60+48
  sunriseSeq={t:0,dur:5.6,v}
  s.mode='dialog';box.hidden=true
  s.mood=100;s.energy=100;L.cold=0
  s.activeBuff={type:'sunrise',name:'🌅晨光伴侣(精力消耗减半)',timer:420}
  aff(v,10);xp(35);A.playFanfare()
  record('第 '+s.day+' 天清晨，和 ZZJ 在晨曦栈桥一起看了金色的海面日出。')
  burst(s.px+1.5,s.py+1.8,s.pz,0xffcf6b,26,1.1,true)
  watch.voice(v,'你看海平线亮起来了。能和你一起看今天的第一个太阳，真好。','greet')
  save()
 }

 function zzjBriefing(v){
  const ft=FORTUNES.find(f=>f.id===L.fortune)||FORTUNES[0]
  const gst=activeGuest()
  const undiscovered=villagers.filter(o=>o.id!=='zzj'&&TASTES[o.id]&&!noteOf(o.id).clue)
  let clueLine=''
  if(undiscovered.length){
   const pickNpc=undiscovered[floor(random()*undiscovered.length)]
   noteOf(pickNpc.id).clue=true
   clueLine='对了，刚听邻里聊起'+label(pickNpc.name)+'的口味：'+TASTES[pickNpc.id].clue+'（已记进「口味笔记」）'
  }
  const bits=[
   '今天运势是「'+ft.name+'」— '+ft.desc,
   gst?'今天岛上来了位稀客：【'+gst.name+'】— '+gst.desc+'，现在就在码头或城堡喷泉广场附近！':'',
   L.merchantDay===s.day?'今晚 19 点后，神秘夜航商船会停靠晨曦栈桥，有高价收购和稀缺货！':'',
   L.daily.bottlePos&&!L.daily.bottlePicked?'退潮后南岸海滩好像冲上了一只发光的漂流瓶，捡来我帮你破译。':'',
   weather()==='暴雪'?'暴雪天草地上会凝出稀有的「冰晶花」，穿暖和点顺路去摘。':'',
   clueLine
  ].filter(Boolean)
  save()
  say(v,bits.join('\n\n'))
 }

 const greetings={
  steward:['早上好呀扬扬，今天庭院的雪我都让人扫干净了。','刚沏了一壶红茶，要不要顺便看看庄园今天的进账？','晚风凉了，城堡里壁炉已经生旺，随时可以回去烤火。'],
  carpenter:['敲两下，听见没？实木的声音听着就踏实。','刚修好一块松掉的栈道木板，走上去稳当多了！','天黑了别乱跑，我把工具收好就回去烤红薯。'],
  pet_keeper:['糖糖今早把我的围巾偷去垫窝了，怎么拽都不松嘴。','午后太阳暖，小家伙们都在草坪上打滚呢。','嘘，小家伙们睡着了，咱们说话轻一点。'],
  captain:['早班船还有个靠窗的位子，吹吹海风特别醒神。','今天海面平得像镜子，想去哪座岛说一声就行！','夜里潮水涨得快，我把船缆多绑了两圈。'],
  agronomist:['你闻闻，清晨刚翻过的泥土带着点甜味。','太阳正好，番茄晒得红扑扑的，看着就有食欲。','月光底下稻穗也在悄悄拔节，听得见沙沙声。'],
  curator:['那条小蓝鱼一看见你凑近，尾巴摇得跟螺旋桨似的。','下午水母池的光线最温柔，坐着发会儿呆特别治愈。','闭馆后馆里静悄悄的，水母自己会发出微光。'],
  keeper:['别急着爬塔，先听一会儿浪声吧。','站在高处看整座岛，感觉什么烦恼都被风吹散了。','又一艘远航的船顺着灯塔的光进港了，今晚没白守。'],
  post:['嘿扬扬！这封信封边角有点皱，我发誓我真没偷看！','跑完半座岛脚有点酸，还好路过南希那儿蹭了口面包。','最后一班邮船刚走，听说圣诞夜半夜还会有神秘客人来呢。'],
  doc:['伸手给我看看，指尖是不是又冻凉啦？','下午容易犯困，喝口薄荷茶提提神。','夜里气温掉得快，出门记得裹紧披风，别让我操心。'],
  baker:['刚出炉的肉桂卷！边边最脆，特意给你留了最香那块。','下午烤了苹果派，整条街都被香味勾得走不动道啦。','炉子刚熄还有余温，明早第一锅热面包还给你留着。'],
  zzj:['早安扬扬，睡醒啦？我刚泡好咖啡，今天想先去哪儿逛？','等一下，这行代码刚跑通！走，陪你透透气去。','扬扬，你来得刚好。我给你留了盏灯，外面冷不冷？']
 }
 function livingGreeting(v){
  const id=v.id,h=hour(),wth=weather()
  if(santaGroup.visible&&id!=='zzj'&&random()<.45)return '嘘！你刚才看见圣诞树那边红衣服的老爷爷没？该不会真的是圣诞老人吧！'
  if(wth==='暴雪'&&id!=='zzj'&&random()<.4)return '这雪下得跟倒面粉似的！快进屋烤烤火，别冻感冒了。'
  if(wth==='极光'&&random()<.45)return '快抬头看极光！住在这座岛上，真是怎么看都看不够啊。'
  const slot=h<11?0:h<18?1:2
  return greetings[id]?.[slot]||'今天岛上的风软绵绵的，逛着真舒服呀。'
 }

 function furCoatCost(){return town.sqStatus('sq_coat')===2?180:240}

 function talk(v){
  const f=L.people[v.id],id=v.id,zz=id==='zzj',options=[],option=(...a)=>options.push(a)
  if(f.met!==s.day){f.met=s.day;aff(v,3)}
  let line=zz?(santaGroup.visible?'扬扬！圣诞树那边好像真的有圣诞老人，快拉我去看看！':zzjFollowing()?'走吧，今天你想去岛上哪边逛逛？我跟着你。':zzjSchedule().line):livingGreeting(v)
  if(v.town!=null)line=town.greet(v,options)
  if(f.upset){line='我的帽子还歪着呢。';option('帮忙扶正，认真道歉',()=>{const n=min(2,f.upset);f.upset=0;aff(v,n);say(v,'好啦，下回用手拍肩膀就行。')})}
  if(id==='town0_0')option('海岛守备所',()=>watch.roster())
  if(id==='town0_1')option('强化战锤',()=>watch.roster('sea'))
  if(id==='steward')option('💰 庄园运营与设施升级',()=>openEstateHub('idle'))
  if(id==='town0_2'&&!L.furCoat){
   const price=furCoatCost(),canFur=s.coins>=price&&(s.bag.cotton||0)>=4&&(s.bag.resin||0)>=3
   option('缝制雪绒御寒披风 · '+price+'金+4棉+3松脂',()=>{
    s.coins-=price;s.bag.cotton-=4;s.bag.resin-=3;L.furCoat=true;L.wrap=true;A.playFanfare();save()
    say(v,'加厚雪绒缝好了！就算碰上暴雪天，也能稳稳挡住寒风。')
    toast('已升级为【雪绒御寒披风】！抗寒大幅提升')
   },!canFur)
  }
  if(v.isle!=null){
   const k=v.isle
   line=['雾凇雪谷的温泉冒着白气呢，今天想泡汤还是听听雪谷的新鲜事？','樱雨原今天风很软，花瓣飘满鸟居，来逛逛岛上大家的故事吧。','退潮后的珊瑚湾最热闹，礁石缝里藏着海湾的小秘密呢。','琥珀森的磨坊刚飘出栗子香，林子里今天可热闹啦。'][k]
   const isleStories=[
    [
     {title:'雪谷温泉夜话',text:'雪山邮差霜铃刚背回一封没写收件人的暖手信，大家正围着温泉猜是谁寄的呢。',choices:[
      ['拆开念给大家听',()=>{s.mood=clamp(s.mood+18);s.coins+=55;add('tea',1);record('在雾凇雪谷读了一封写给所有冬日旅人的匿名信。');say(v,'原来是去年在这里泡过汤的旅人写的：“愿每个怕冷的人，都能找到一池热汤。”大家听完都笑暖了！')}],
      ['添一勺松脂煮姜茶请大家喝',()=>{s.mood=clamp(s.mood+16);add('salve',1);xp(26);record('在雾凇雪谷和大家围着热汤分了一锅松香姜茶。');say(v,'这锅姜茶一端出来，白榆连冰兔都顾不上雕了！这罐暖膏送你。')}]
     ]},
     {title:'雪橇坡的迷你比赛',text:'雪橇手冬生和司炉人小烬打赌谁能先滑到雪松树下，拉着你当裁判呢！',choices:[
      ['大喊三二一替他们起跑',()=>{s.coins+=65;xp(24);say(v,'哈哈俩人同时冲线摔进雪堆里，笑声把树梢的雪都震下来啦！给裁判的辛苦费！')}],
      ['干脆自己也滑一趟',()=>{s.mood=clamp(s.mood+20);add('resin',2);say(v,'哇扬扬滑得比冬生还稳！顺手还捡到两块亮晶晶的雪松脂。')}]
     ]}
    ],
    [
     {title:'樱花树下的风铃茶会',text:'和果子匠糯团刚蒸好三色团子，小提琴手鹿音正调弦，问你想先帮哪边？',choices:[
      ['帮糯团串樱花团子',()=>{s.mood=clamp(s.mood+18);add('bun',2);s.coins+=45;record('在樱雨原的樱花树下帮糯团串了三色团子。');say(v,'沾着花瓣的团子最甜啦！这两盒热乎点心塞你包里。')}],
      ['坐下来给鹿音打节拍',()=>{s.mood=clamp(s.mood+20);add('bloom',2);xp(28);record('在樱雨原听着风铃和小提琴，接住了一整片落樱。');say(v,'连风铃少年都跟着拍起手来，风刚好替她补上了那一拍！')}]
     ]},
     {title:'追花摄影师的胶片',text:'赏樱旅人清晏的相机只剩最后一张胶片，想拍下樱雨原最动人的一瞬间。',choices:[
      ['提着灯笼站在鸟居前当主角',()=>{s.mood=clamp(s.mood+20);s.coins+=60;record('在樱雨原的鸟居下，为清晏留住了最后一张胶片。');say(v,'咔嚓！清晏说洗出来第一张明信片就寄去你的城堡邮箱！')}],
      ['拉上全岛伙伴拍大合照',()=>{s.mood=clamp(s.mood+22);add('perfume',1);xp(30);say(v,'茶师、花笺师和风铃全都跑进镜头里，这张合照肯定能暖一整年！')}]
     ]}
    ],
    [
     {title:'退潮时的礁石音乐会',text:'大退潮露出了平时看不见的蓝礁石，贝壳琴师汐音想邀你一起听海湾唱歌。',choices:[
      ['捡两枚彩贝当打击乐合奏',()=>{s.mood=clamp(s.mood+18);add('shell',2);s.coins+=55;record('在珊瑚湾退潮的礁石上，用彩贝和汐音合奏了海浪曲。');say(v,'清脆的贝壳声和海浪叠在一起，连救生员阿岚都忍不住哼起来了！')}],
      ['帮青螺把潮汐声画进手账',()=>{s.mood=clamp(s.mood+18);add('pearl',1);xp(28);say(v,'青螺高兴坏了，把刚才捡到的一颗圆润海珍珠送给你当书签！')}]
     ]},
     {title:'海盐番茄试吃大会',text:'盐工夏叔新晒了一批七日海盐，正拉着潜水师沫沫和大家试吃海盐番茄呢。',choices:[
      ['撒一大撮海盐大口尝鲜',()=>{s.mood=clamp(s.mood+16);s.coins+=60;add('tomato',2);say(v,'又甜又鲜！夏叔乐得合不拢嘴，硬塞了两个大番茄给你带回去做菜。')}],
      ['建议调一杯海盐莓果冰饮',()=>{s.mood=clamp(s.mood+20);xp(26);add('bait',2);say(v,'沫沫一口气喝了两大杯，说回头一定要把配方告诉星灯古港的暮里！')}]
     ]}
    ],
    [
     {title:'磨坊的枫糖栗子炉',text:'烘焙师暖栗刚打开磨坊烤炉，焦甜的枫糖栗子香把林子里的小松鼠和岛民都引来了！',choices:[
      ['帮暖栗一起刷枫糖浆',()=>{s.mood=clamp(s.mood+18);add('maple',2);s.coins+=55;record('在琥珀森的磨坊旁刷着枫糖浆，烤出了香甜栗子饼。');say(v,'油亮亮的枫糖一刷上去，整座磨坊都像发着金光一样暖！')}],
      ['分两颗栗子给偷看的小松鼠',()=>{s.mood=clamp(s.mood+22);add('apple',2);xp(28);say(v,'小松鼠抱着栗子一溜烟跑了，结果衔回来两颗红彤彤的大苹果放在你脚边！')}]
     ]},
     {title:'慢信小路的奇遇',text:'林间信使枫叶在红叶堆里发现了一只褪色的木雕小船，问你要不要一起找主人。',choices:[
      ['拿去问木雕师简朴叔',()=>{s.mood=clamp(s.mood+18);s.coins+=65;record('在琥珀森帮简朴叔找回了年轻时刻的木雕小船。');say(v,'简朴叔摸着船身笑了好久，原来那是他二十年前刻给自己的出海梦。')}],
      ['系上一片红枫放进溪水漂流',()=>{s.mood=clamp(s.mood+20);add('wood',3);xp(26);say(v,'小船载着红叶顺水飘远了，猎人阿隼说它一定会漂到有缘人手边。')}]
     ]}
    ]
   ]
   if(!L.daily['isleStory'+k]){
    const st=isleStories[k][(s.day+k)%isleStories[k].length]
    option('✨ 岛上小剧场 · '+st.title,()=>{
     L.daily['isleStory'+k]=true;aff(v,6)
     say(v,st.text,st.choices.map(([cTxt,fn])=>[cTxt,()=>{fn();save()}]))
    })
   }
   option('挑战环岛赛',beginRace)
   option('问铃声',()=>say(v,'按这个顺序去敲。'+clues[k].map(i=>colors[i]).join('、')+'。蓝在西，橙在北，紫在东。'))
  }

  if(zz){
   if(L.stage===1){line='那封信少了四行。我试着修好收信机，可线圈的木架碎了。';option('我去找言初',()=>{advance();say(v,'他在南边的小路旁，带上三块暖木。')})}
   if(L.stage===3){
    const dish=Object.keys(s.bag).find(i=>I[i]?.cat==='dish'&&s.bag[i]>0)
    line='你听，机器响了。哎，我好像忘了吃晚饭。'
    if(dish)option('分享'+I[dish].name,()=>{s.bag[dish]--;aff(v,6);advance();say(v,'四个信号都在海上。去找船长吧，我在这里等你。')})
   }
   if(L.stage===8){line='信号接上了。剩下这一步，我想和你一起做。';option('一起校准　♡30',()=>calibrate(v),f.aff<30)}
   if(L.stage===9){line='明晚，等岸边亮起六盏灯，我们再听一次。';if(s.day>L.storyDay&&night()&&s.litCount>=6)option('打开接收器',()=>{advance();say(v,'是你留给未来的声音。想好回信要写什么了吗？')})}
   if(L.stage===11)option('读回信',()=>{const txt=L.reply==='海'?'走远一点也没关系。你回头的时候，岛上的灯会一直亮着。':'以后下雪的每一个晚上，窗边都给你留一个位置。';record(txt);advance();aff(v,12);L.ending=true;save();say(v,txt,[['一起去看烟花',()=>{travel(0,-30,'雪夜的回信');celebrate()}]])})

   if(!L.daily.zzjStory){
    const st=ZZJ_STORIES[(s.day-1)%ZZJ_STORIES.length]
    option('✨ 今日专属小故事 · '+st.title,()=>{
     L.daily.zzjStory=true
     say(v,st.text,st.choices.map(([cTxt,fn])=>[cTxt,()=>{fn(v);save()}]))
    })
   }
   option('抱一抱',()=>triggerHug(v))
   if(zzjFollowing()){
    option('你先回去忙吧',()=>{L.zzjFollowUntil=0;save();say(v,'好，那我先回去收个尾。有事随时来找我。')})
   }else{
    option('一起出门走走'+(f.aff<8?' ♡8':''),()=>{
     if(weather()==='暴雪')return say(v,'外面暴雪太大了，等雪小一点我再陪你出去逛好不好？')
     L.zzjFollowUntil=now()+180;save();say(v,'好呀，把手头的事存个档，陪你逛两三个小时。')
    },f.aff<8)
   }
   const nextMorningDay=hour()>=6?s.day+1:s.day
   if(hour()>=5&&hour()<=7.25&&!L.daily.sunrise){
    option('一起看日出 🌅',()=>startSunriseDate(v))
   }else if(L.sunriseDate!==nextMorningDay){
    option('约好明早看日出 🌅',()=>{L.sunriseDate=nextMorningDay;save();say(v,'一言为定。今晚睡前我帮你定好 05:20 的闹钟，明早栈桥见。')})
   }
   if(night()&&f.aff>=18&&!L.daily.zzjLantern){
    option(weather()==='极光'?'极光下共放天灯 ✨':'一起放天灯 🏮',()=>{
     L.daily.zzjLantern=true;aff(v,6);s.mood=clamp(s.mood+20)
     sky(s.px,s.py+1.2,s.pz);sky(v.x,v.y+1.2,v.z);A.playFanfare()
     say(v,weather()==='极光'?'极光和天灯都在天上，今天的愿望一定会实现。':'灯升起来了。悄悄许个愿吧。')
    })
   }
   if((s.bag.bottle||0)>0)option('帮我破译漂流瓶',()=>{s.bag.bottle--;decodeTreasure(true)})
   const brokenCount=w.placedSandboxItems.filter(it=>it.damaged).length
   if(brokenCount>0&&!L.daily.zzjRepair){
    option('帮我修修损坏的设施（'+brokenCount+'件）',()=>{
     L.daily.zzjRepair=true;const n=watch.repairAllFree();A.playFanfare()
     say(v,'小事一桩，那 '+n+' 处损坏我都帮你修好加固了。海盗再来可没那么容易占便宜。')
     toast('ZZJ 免费修好了全部 '+n+' 件受损设施！')
    })
   }
   if((L.cold>35||weather()==='暴雪')&&!L.daily.zzjTea){
    option('好冷，要一杯热姜茶',()=>{
     L.daily.zzjTea=true;L.cold=0;L.tonic=max(L.tonic,180);s.mood=clamp(s.mood+10);mouth('tea');A.playBell();save()
     say(v,'刚温着的，快趁热喝完。接下来好一阵子都不会怕冷了。')
     toast('ZZJ 的热姜茶 · 寒意清空 + 3 分抗寒')
    })
   }
   option('打听今日岛上动静',()=>zzjBriefing(v))
   if(inside())option('陪他坐一会儿',()=>{sit({x:16.48,z:-41.82,data:{lift:.4,yaw:PI},type:'seat'});if(!L.daily.company){L.daily.company=true;aff(v,4)};speak(v,'就这样陪我一会儿吧。')})
   if(f.aff>=15)option('合影',()=>{s.px=v.x+.95;s.pz=v.z+.26;s.py=w.getWalkHeight(s.px,s.pz);s.camYaw=0;s.camDist=4.6;s.yaw=0;v.photo=8;emote('heart');photoMode(true)})
  }

  if(id==='carpenter'&&L.stage===2){line='收信机的底座？给我三块暖木，我帮你榫起来。';option('交出暖木 ×3',()=>{s.bag.wood-=3;advance();say(v,'木架我给他送去。你顺便做点吃的吧，他又没顾上吃饭。')},(s.bag.wood||0)<3)}
  const req=L.event
  if(req?.id===id&&!req.done){
   line=req.text.split('　')[0]+'。你方便搭把手吗？'
   for(const k of [req.a,req.b])option('送上'+I[k].name,()=>{
     if(!s.bag[k]||req.done)return
     s.bag[k]--;req.done=true;s.coins+=32;aff(v,5);add('bun',1);save()
     p.triggerAction('bow',.8);burst(v.x,v.y+1,v.z,0x83e8c3,14,.87,true);say(v,'赶上了！这块面包留给你路上吃。');toast('32 金 · 面包 ×1 · 好感 +5')
   },!s.bag[k])
  }
  if(id==='captain')option('出航',ferry)
  if(id==='pet_keeper'&&!s.ownedPets.includes('fox')&&!rented())option('租灵狐 · 25 金',()=>{s.coins-=25;L.lease=now()+360;ride(true);save();toast('租期六个游戏小时')},s.coins<25)
  const task={steward:'招募',carpenter:'扩建',pet_shop:'领养',dock_trader:'交易',agronomist:'买种子',curator:'水族馆',lighthouse_keeper:'灯塔'}[v.role]
  if(task)option(task,()=>service(v))
  if(id==='post')option('看信件',mail)
  if(id==='doc'&&(sick()||L.watch.hp<75))option('包扎和看诊 · 15 金',()=>{s.coins-=15;L.health=clamp(L.health+50);L.cold=0;watch.heal(45);save();say(v,'纱布包好了。暴雪天多注意保暖。')},s.coins<15)
  if(id==='doc'||id==='baker')option('买补给',()=>shop(id),id==='baker'&&night())
  option('送礼 / 投喂料理',()=>gifts(v),!!L.daily['gift'+id])
  if(v.order&&!zz&&(v.town==null||L.keepsakes[v.id])&&!L.daily['order'+id])option('心愿 · '+I[v.order.itemId].name,()=>{if(deliver(v)){L.daily['order'+id]=true;aff(v,6)}},!s.bag[v.order.itemId])
  option('聊聊',()=>chat(v));say(v,line,options)
 }

 function chat(v){
  const f=L.people[v.id],zz=v.id==='zzj',tn=noteOf(v.id),ts=getTaste(v)
  if(!tn.clue&&random()<0.65){
   tn.clue=true;if(!L.daily['chat'+v.id]){L.daily['chat'+v.id]=true;aff(v,3)}
   s.mood=clamp(s.mood+4);save()
   toast('📝 已记入「口味笔记」：'+label(v.name)+' 的口味线索')
   return say(v,'说起吃食呀……'+ts.clue)
  }
  const a=zz?[
   ['今晚想吃什么？','番茄炒蛋','你还记得我最爱这个啊，加点迷迭香能炫两碗饭。','想吃热甜品','走，我去厨房给你打下手，顺便偷吃一口奶油。'],
   ['刚才写代码遇到个离谱 Bug，我一盯着看它自己好了。','你眼神太凶了','哈哈，下次海盗来我也可以试试用眼神瞪走他们。','快存个档！','放心，我按了十遍 Ctrl+S 了。'],
   ['冬天最幸福的事，你选烤红薯还是热奶茶？','烤红薯','那我负责剥皮吹凉，最甜的那口归你。','热奶茶','全糖少冰还是热乎乎加奶盖？我都记住啦。'],
   ['刚才我把我们的合照设成了壁纸。','哪一张？','你转过头、头发被海风吹乱还在笑的那张。','给我看看','你坐近一点嘛，别害羞。'],
   ['听说冬夜半夜圣诞老人可能会偷偷来树下放礼物。','我今晚要蹲他！','行，我煮壶热可可陪你一起蹲，困了就靠我肩上。','他不会嫌我熬夜吧','哈哈，最多多塞你两颗糖催你睡觉。'],
   ['其实我偷偷练了好几天剑，就怕海盗再来吓着你。','怪不得这么厉害','以后只要我在你身边，海盗敢上岸我就第一个冲前面。','你也别太拼','有你在后面看着我，我肯定小心着呢。'],
   ['新拓宽的城堡庭院加喷泉真气派，还想添点啥？','建双人秋千','太好了，建好我第一个陪你去荡秋千。','多摆几盏星灯','晚上一起散步的时候，整条路都是暖金色的。'],
   ['我有时候会想，岛外的海有多大。','下次一起去','好。我负责看航线，你负责看风景。','我就喜欢家里','那我把桌子搬到窗边，咱们在家里看海。']
  ]:[
   ['你更喜欢什么时候的岛？','清晨','清晨去栈桥最好啦，海鸟贴着水面飞，有时还能碰见 ZZJ 发呆。','星夜','极光夜的时候，抬头感觉伸手就能摸到星星。'],
   ['听说冬夜里圣诞老人半夜会溜到圣诞树旁边呢！','真的假的？','守备长昨晚巡夜亲耳听见铃铛响了，你半夜路过可以瞅瞅！','那我得去蹲点','哈哈，见到他记得替我要块热姜饼！'],
   ['今早鸡舍那三只母鸡排着队想往面包房冲，笑死我了。','它们也馋肉桂卷','可不是嘛！最后还是南希撒了把麦子才把它们哄回去。','小家伙真聪明','咱岛上连小动物都懂得享受生活呢。'],
   ['城堡翻新得真漂亮，远远就能看见钟楼尖顶！','你也喜欢呀','可气派了！岛外来的旅人一上岸都在夸呢。','欢迎常来庭院玩','下午有空我就去喷泉边晒太阳唠嗑。'],
   ['听说城堡外卖柜摆了好多私房菜呢！','欢迎常去买','我昨天闻到香味都走不动路啦，今天一定早点去抢！','以后还会上新菜','那我得提前攒好金币啦！'],
   ['最近岛上人越来越多，热闹起来真好啊。','住得还习惯吗','特别舒服！邻居们见面都会打招呼，一点都不冷清。','一起把岛建得更暖','有扬扬在，这座岛肯定越来越有烟火气！']
  ]
  const m=a[f.lines++%a.length]
  const answer=i=>{if(!L.daily['chat'+v.id]){L.daily['chat'+v.id]=true;aff(v,i===1?4:3)}s.mood=clamp(s.mood+4);say(v,m[i+1])}
  say(v,m[0],[[m[1],()=>answer(1)],[m[3],()=>answer(3)]])
 }

 function gifts(v){
  panel('挑一件礼物送给 '+label(v.name),d=>{
   const ts=getTaste(v),tn=noteOf(v.id)
   const clueLine=tn.clue?('已打听到的口味线索：'+ts.clue):'尚未打听到口味偏好（多和 TA 聊聊，或向 ZZJ / 诗人打听，也可以亲手做菜试探！）'
   el(d,'p',clueLine)
   if(tn.favs.length)el(d,'small','♡ 已验证的挚爱：'+tn.favs.map(k=>I[k]?.name||k).join('、'))
   let any=false
   for(const k of Object.keys(s.bag)){
    if(!s.bag[k]||!I[k])continue
    if(!['crop','dish','supply'].includes(I[k].cat)&&!['perfume','ice_flower','amber_gem'].includes(k))continue
    any=true
    const isKnownFav=tn.favs.includes(k),sCnt=L.seasonedDishes[k]||0
    btn(d,I[k].name+(isKnownFav?' ♡挚爱':'')+(sCnt>0?' ★秘制':'')+'　×'+s.bag[k],()=>{
     close();s.bag[k]--;L.daily['gift'+v.id]=true
     if(k==='dish_mystery'){
      if(v.id==='zzj'){
       aff(v,8);s.mood=100;A.playFanfare();save()
       return say(v,'呃……这碗冒紫气的……算了，扬扬亲手做的，我闭着眼睛也要全吃光！（一口闷下）……其实、其实回味有点奇特的甜？下次试菜提前叫我备好胃药哈哈！')
      }
      aff(v,1);save()
      return say(v,'哇……这盘料理散发着神秘的紫光，我还是供起来当纪念品吧……')
     }
     let seasonedBonus=0
     if(sCnt>0){L.seasonedDishes[k]--;seasonedBonus=4}
     const isFav=ts.favs.includes(k)
     const isDislike=ts.dislikes.includes(k)
     const isLike=!isFav&&!isDislike&&(ts.likes.includes(I[k].station)||ts.likes.includes(I[k].cat)||(k==='perfume')||(k==='ice_flower'))
     if(isFav){
      if(!tn.favs.includes(k))tn.favs.push(k)
      tn.clue=true
      aff(v,14+seasonedBonus)
      const bonusCoin=24+floor(random()*18);s.coins+=bonusCoin;xp(20);A.playFanfare()
      burst(v.x,v.y+1.2,v.z,0xff85b8,20,1.0,true)
      say(v,v.id==='zzj'?'哇，你怎么知道我今天最馋'+I[k].name+'！'+(seasonedBonus?'这股秘制香味绝了！':''):'天哪，这就是我最爱吃的'+I[k].name+'！太合胃口了，这点心意请收下！')
      toast('♡ 命中挚爱！好感 +'+(14+seasonedBonus)+' · 回礼 +'+bonusCoin+' 金')
     }else if(isDislike){
      tn.clue=true;aff(v,2+seasonedBonus)
      say(v,'谢谢你的好意呀，不过'+I[k].name+'我平时不太吃得惯……其实'+ts.clue)
      toast('📝 摸清了口味禁忌，已记入「口味笔记」')
     }else if(isLike){
      aff(v,8+seasonedBonus);A.playBell()
      say(v,'很合我的口味！'+(seasonedBonus?'加的这味秘料真讲究！':'')+'谢谢扬扬。')
      toast('很喜欢！好感 +'+(8+seasonedBonus))
     }else{
      aff(v,4+seasonedBonus)
      say(v,'谢谢你特意带过来，我会好好收下的。')
     }
     save()
    },isKnownFav?'gold':'')
   }
   if(!any)el(d,'p','行囊里暂时没有可以送出的料理、作物或礼物。')
  })
 }

 function shop(id){panel('今日补给　·　'+s.coins+' 金',d=>{
   for(const [k,n]of Object.entries(id==='doc'?{potion:28,tea:18,salve:52}:{bun:16,egg:26,milk:34,rocket:12})){
    btn(d,I[k].name+'　'+n+' 金',()=>{s.coins-=n;add(k,1);A.playCoin();save();shop(id)},'row5',s.coins<n)
   }
 })}

 function mail(){
  if(L.stage===0){const line='扬扬，雪落下来的时候，电脑里多了一封明年寄来的信。来城堡右手边的书房看看吧。';record(line);advance();say(letter,line);return}
  if(L.stage===10){const reply=x=>{L.reply=x;record(x==='海'?'下次一起去更远的海。':'我想和你在窗边看雪。');advance()}
   say({name:'扬扬',id:'me'},'这封回信，要写些什么呢？',[['一起远航',()=>reply('海')],['留下看雪',()=>reply('雪')]]);return}
  if(!L.daily.mail){L.daily.mail=true;const n=s.day%3,k=['bun','tea','rocket'][n];add(k,1);save();toast('收到 '+I[k].name)}
  panel('岛上的来信',d=>L.mail.forEach(x=>el(d,'p',x)))
 }
 function celebrate(){for(let j=0;j<7;j++)setTimeout(()=>fire(s.px+sin(j*4)*5,s.py+2,s.pz-4),j*550)}
 function calibrate(v){
  let order=[1,0,2,1],i=0
  panel('同步电波',d=>{el(d,'p','依次按下　橙 · 蓝 · 紫 · 橙');const text=el(d,'p','等待输入')
    colors.forEach((name,n)=>btn(d,name,()=>{
     if(n!==order[i]){i=0;text.textContent='断开了，从橙色重新开始';return}
     i++;A.playBell();text.textContent='已接通　'+i+' / 4'
     if(i===4){close();advance();say(v,'有声音了！等到明天夜里，把岸边六盏灯点起来，再回来找我。')}
    }))
  })
 }
 function work(){
  panel('西翼工坊　·　制作与御寒升级',d=>{
   if(!L.furCoat){
    const price=furCoatCost(),ok=s.coins>=price&&(s.bag.cotton||0)>=4&&(s.bag.resin||0)>=3
    btn(d,'缝制【雪绒御寒披风】 · '+price+' 金 + 4 棉花 + 3 雪松脂（暴雪抗寒）',()=>{
     s.coins-=price;s.bag.cotton-=4;s.bag.resin-=3;L.furCoat=true;L.wrap=true;A.playFanfare();save();toast('已升级为雪绒御寒披风！');work()
    },'gold',!ok)
   }
   for(const [k,n,req]of [['potion',1,{herb:2,milk:1}],['perfume',1,{bloom:3,shell:1}],['salve',2,{resin:2,herb:1}],['bait',2,{berry:1,night_shroom:1}],['rocket',3,{wood:2,crystal:1}],['seed_tomato',2,{ashes:2}],['tea',2,{herb:1,maple:1}]]){
    const pairs=Object.entries(req)
    btn(d,I[k].name+' ×'+n+'　　 '+pairs.map(([j,q])=>I[j].name+' ×'+q).join('，'),()=>{pairs.forEach(([j,q])=>s.bag[j]-=q);add(k,n);A.playChop();save();work()},'row5',pairs.some(([j,q])=>!(s.bag[j]>=q)))
   }
  })
 }

 function openSleepMenu(){
  if(watch.fighting)return toast('海盗警报还在响，先守住金库！')
  if(s.mode!=='play')return
  const h=hour(),canOvernight=h>=15||h<6||s.energy<35||sick()||L.watch.hp<55
  const targetDay=h>=6?s.day+1:s.day
  const isSunrise=L.sunriseDate===targetDay
  const wakeTime=isSunrise?'05:20（赴 ZZJ 日出之约 🌅）':'08:30'
  panel('皇家睡榻　·　'+clock(),d=>{
   el(d,'p','随时可以小憩恢复精力与生命，或安睡至明晨进行海岛每日经营结算。')
   btn(d,'午后小憩（推进 2 小时 · 恢复精力/生命/清寒意）',()=>{
    close();s.clockMinutes+=120;if(s.clockMinutes>=1440){s.clockMinutes-=1440;s.day++;day()}
    s.energy=clamp(s.energy+55);s.mood=clamp(s.mood+12);L.cold=0;watch.heal(25);A.playBell();save()
    toast('小憩了两小时，精神好多了！')
   },'row5')
   if(h>=6&&h<17.75){
    btn(d,'小睡到傍晚（跳至 18:10 · 方便赶夜市/夜钓/看极光）',()=>{
     close();s.clockMinutes=18*60+10;s.energy=clamp(s.energy+45);L.cold=0;watch.heal(20);A.playBell();save()
     toast('暮色降临，海风夜市与星夜垂钓开始了！')
    },'row5')
   }
   btn(d,'安睡至明晨 '+wakeTime+'（跨天结算每日分红与金库利息）',()=>{
    close()
    executeFullSleep(isSunrise?(5*60+20):(8*60+30))
   },'gold',!canOvernight)
   if(!canOvernight)el(d,'small','小提示：下午 15:00 后、或精力低于 35% / 生病受伤时可随时提前安睡至明晨。')
  })
 }

 function interact(o){
  const {type:t,data:{k,i,id,key}}=o
  if(['seat','mat','fire','spa'].includes(t))return sit(o)
  if(t==='ritual')return favor(o)
  if(t==='mail')return mail()
  if(t==='gift'){if(L.daily.tree)return toast('明天再拆一份吧');L.daily.tree=true;add('bun',1);add('rocket',2);add('tea',1);A.playFanfare();toast('圣诞礼物　面包、热茶和烟花')}
  if(t==='archive')return say({id:'post',name:'旧航海志'},'从中央圆环出发。西边蓝铃，北边橙铃，东边紫铃。每座岛的顺序各不相同，问问渡口的人。')
  if(t==='work')return work()
  if(t==='desk'){
   const j=L.stage-4
   if(j>=0&&j<=3&&L.stamps.includes(j)){
    const text=['第一行，雪停了，你把围巾分了一半给我。','第二行，春天在键盘缝里开了一朵小花。','第三行，海浪退下去，还有两个人的脚印。','最后一行，灯亮的时候，我就知道你回来了。'][j]
    if(L.storyDay===s.day&&j>0)return toast('信号还在解码，明天再来')
    record(text);advance();say(letter,text)
   }else panel('ZZJ 的电脑',d=>{el(d,'p',L.stamps.length+' / 4 枚印记　·　'+(goal()?.[1]||'已收信'));btn(d,'庄园挂机与升级',()=>openEstateHub('idle'),'gold');btn(d,'航线',ferry);btn(d,'存档管理',saves);btn(d,'看旧信',()=>journal('story'))})
   return
  }
  if(t==='boat')return ferry()
  if(t==='gather'){
   if(L.daily[key])return
   L.daily[key]=true;o.node.visible=false;add(id,1);A.playCoin();p.triggerAction('bow',.65);toast(I[id].name+'　+1')
   if(L.event?.target===id&&!L.event.done){L.event.done=true;s.coins+=48;toast('采集委托完成　+48 金')}
  }
  if(t==='bell'){
   if(L.stamps.includes(k)){A.playBell();return toast('这座岛的信号已经接通')}
   if(clues[k][jigsaw.length]!==i){jigsaw=[];toast('铃声散了，再试一次');A.playStep(.6);return}
   jigsaw.push(i);A.playBell();ring(o.x,s.py+1,o.z,0xffdf76,4)
   if(jigsaw.length===3){L.stamps.push(k);jigsaw=[];toast('收到了印记，回书房录入终端');celebrate();xp(45)}else toast('和鸣　'+jigsaw.length+' / 3')
  }
  if(t==='seal'){
   const next=clues[k][jigsaw.length]
   say({id:'post',name:V.islands[k][0]},L.stamps.includes(k)?'三座铃都亮了。带着印记回到城堡东翼的终端。':'敲铃顺序为'+clues[k].map(i=>colors[i]).join('、')+'。下一座在'+['西','北','东'][next]+'边。',[['引路',()=>route(V.islands[k][1]+[-19,0,19][next],V.islands[k][2]+[0,-19,0][next],'铃塔')]]);return
  }
  save()
 }
 function travel(x,z,name){
  close();rise();if(s.mounted)ride(false);keys.clear();s.dashTimer=s.pyOff=s.pyVel=s.flip=s.jumps=s.guideTimer=0
  s.px=x;s.pz=z;s.py=w.getWalkHeight(x,z);s.camYaw=0;s.yaw=PI;s.camPitch=.29;s.camDist=7
  cam.position.set(x,s.py+3.4,z+6.2);jigsaw=[]
  const zz=byId('zzj')
  if(zz&&zzjFollowing()){const [zx,zz2]=pushClear(x+1.1,z+.6);zz.x=zx;zz.z=zz2;zz.y=w.getWalkHeight(zz.x,zz.z)}
  const k=here();if(k>=0&&!L.visits.includes(k))L.visits.push(k)
  $('fade5').textContent=name;$('fade5').hidden=false;clearTimeout(flow);flow=setTimeout(()=>$('fade5').hidden=true,1350)
  A.playBell();save()
 }
 function ferry(){
  if(watch.wet)return toast('先回到岸边吧')
  if(watch.fighting)return toast('海防警报中，渡船暂时停航')
  panel('群岛航线　·　'+s.coins+' 金',d=>{
   el(d,'p','离岛船票 12 金，返航免费。每次航行约半小时。')
   for(let k=-1;k<4;k++){
    const [name,x,z]=V.islands[k]||['返回晨曦港',12,15.8]
    btn(d,name+(L.stamps.includes(k)?'　✧':'')+(here()===k?'　·　所在位置':''),()=>{
     if(k>=0)s.coins-=12;s.clockMinutes+=30;if(s.clockMinutes>=1440){s.day++;s.clockMinutes-=1440;day()}
     travel(x,z+(k>=0?30:0),name)
    },'row5',here()===k||k>=0&&s.coins<12)
   }
  })
 }
 function atlas(d){
  const k=here(),land=k<0?['家园',0,0]:V.islands[k],X=land[1],Z=land[2]
  const fold=el(d,'div','','cartography'),canvas=el(fold,'canvas','')
  canvas.width=canvas.height=360
  const pen=canvas.getContext('2d'),side=el(fold,'section','','sites')
  const zz=byId('zzj'),gst=activeGuest()
  const pts=k<0?[
   ['城堡',0,-31],['金库',6.0,-32.2],['厨房',-4.2,-41.8],['书房',14,-41.7],
   ['ZZJ',zz?zz.x:14,zz?zz.z:-41.8],...(gst?[['访客',gst.x,gst.z]]:[]),
   ['船长',14,16],['南岸露台',10.2,34.8],['邮筒',-3,25],['菜园',-5,32],['钓点',24,14]
  ]:[['渡口',X,Z+32],['圆环',X,Z],['蓝铃',X-19,Z],['橙铃',X,Z-19],['紫铃',X+19,Z],['营火',X-8,Z+11],[[ '温泉','樱廊','珊瑚礁','磨坊'][k],X+9,Z-5]]
  const u=x=>180+(x-X)*3.35,v=z=>180+(z-Z)*3.35
  for(let i=0;i<180;i++)for(let j=0;j<180;j++){
   const x=X+(i-90)*2/3.35,z=Z+(j-90)*2/3.35,y=w.getWalkHeight(x,z)
   pen.fillStyle=y<.38?'#2d586b':y<1?'#e0c492':y<2?'#91ae86':y<3?'#799a78':'#597f70'
   pen.fillRect(i*2,j*2,2,2)
  }
  pen.strokeStyle='#fff2bf39';pen.lineWidth=.85
  for(let i=0;i<360;i+=30){pen.beginPath();pen.moveTo(i,0);pen.lineTo(i,360);pen.moveTo(0,i);pen.lineTo(360,i);pen.stroke()}
  pen.font='bold 14px sans-serif';pen.textAlign='center';pen.textBaseline='middle'
  pts.forEach(([name,x,z],i)=>{
   const a=u(x),b=v(z);pen.fillStyle=name==='ZZJ'?'#2874a6':name==='访客'?'#b54c74':'#152f40';pen.beginPath();pen.arc(a,b,9,0,PI*2);pen.fill();pen.fillStyle='#ffe1a1';pen.fillText(i+1,a,b+1)
   btn(side,(i+1)+'  '+name,()=>route(x,z,name))
  })
  pen.fillStyle='#fff0b6';pen.fillText('北',330,24)
  pen.save();pen.translate(u(s.px),v(s.pz));pen.rotate(s.yaw+PI);pen.strokeStyle='#fff';pen.fillStyle='#eb5558';pen.lineWidth=2;pen.beginPath();pen.moveTo(0,-11);pen.lineTo(7,8);pen.lineTo(0,5);pen.lineTo(-7,8);pen.closePath();pen.fill();pen.stroke();pen.restore()
 }
 const compass=el($('hud'),'div','','compass5')
 const guideBeacon=(()=>{
  const g=new T.Group()
  const ringM=new T.Mesh(new T.RingGeometry(.55,.82,28),new T.MeshBasicMaterial({color:0xffdf7a,side:T.DoubleSide,transparent:true,opacity:.72,depthWrite:false}))
  ringM.rotation.x=-PI/2;ringM.position.y=.08;g.add(ringM)
  const gem=new T.Mesh(new T.OctahedronGeometry(.26),new T.MeshBasicMaterial({color:0xffe694,transparent:true,opacity:.92}))
  gem.position.y=2.35;g.add(gem)
  g.userData={ringM,gem};g.visible=false;scene.add(g);return g
 })()
 function orient(){
  const o=s.guideTarget
  const show=!watch.fighting&&!!(o&&s.guideTimer>0&&s.mode==='play')
  compass.hidden=!show
  guideBeacon.visible=show
  if(!show)return
  if(o.npcId){
   const live=o.npcId==='santa'?santa:byId(o.npcId)||guestModels[o.npcId]
   if(live&&live.group?.visible){o.x=live.x;o.z=live.z}
  }
  const dx=o.x-s.px,dz=o.z-s.pz,turn=Math.atan2(dx,-dz)+s.camYaw
  compass.textContent='➤';compass.style.transform='rotate('+(turn-PI*.5)+'rad)'
  const gy=w.getWalkHeight(o.x,o.z),tt=performance.now()*.003
  guideBeacon.position.set(o.x,gy,o.z)
  guideBeacon.userData.ringM.scale.setScalar(1+.12*sin(tt*2.2))
  guideBeacon.userData.gem.position.y=2.28+.22*sin(tt*2.4)
  guideBeacon.userData.gem.rotation.y=tt*1.6
 }
 let race=null
 const hoops=Array.from({length:8},(_,i)=>{
  const m=new T.Mesh(new T.TorusGeometry(1.49,.077,8,44),new T.MeshBasicMaterial({color:0xffdf66,transparent:true,opacity:.95}))
  m.visible=false;scene.add(m);return m
 })
 function beginRace(){
  if(watch.fighting)return toast('海防警报中，环岛赛稍后再开')
  const k=here();if(k<0)return
  const [,X,Z]=V.islands[k]
  race={k,i:0,t:42}
  hoops.forEach((m,i)=>{
   const a=(i+1)*PI/4,x=X+sin(a)*19,z=Z+cos(a)*19
   m.position.set(x,w.getWalkHeight(x,z)+1.45,z);m.rotation.y=PI/2+a;m.visible=true;m.material.opacity=i?.24:1
  })
  toast('顺次穿过八个光环，先往东北方跑！')
 }
 function trial(dt,t){
  if(!race)return
  const {i,k}=race,m=hoops[i]
  race.t-=dt
  if(here()!==k||race.t<=0){race=null;hoops.forEach(m=>m.visible=false);toast('环岛赛结束，随时可以再来');return}
  m.scale.setScalar(1+.06*sin(t*5))
  s.guideTarget={x:m.position.x,z:m.position.z,name:'环岛赛 '+(i+1)+'/8 · '+Math.ceil(race.t)+' 秒'};s.guideTimer=2
  if(hypot(s.px-m.position.x,s.pz-m.position.z)<1.9){
   m.visible=false;A.playBell();ring(s.px,s.py,s.pz,0xffd670,2.5)
   if(++race.i===8){
    const bonus=!L.daily['race'+k];L.daily['race'+k]=true;s.guideTimer=0
    const result=Math.round((42-race.t)*10)/10;L.best??={};L.best[k]=min(result,L.best[k]||999)
    if(bonus){s.coins+=45;xp(24);add(V.islands[k][4],2)}
    toast('完赛 '+result+' 秒　最佳 '+L.best[k]+' 秒'+(bonus?'　+45 金':''));race=null;save()
   }else hoops[race.i].material.opacity=1
  }
 }
 function favor(o){
  const k=o.data.k
  if(L.daily['ritual'+k])return toast('明天再来吧')
  if(k===1){
   if(!s.bag.bloom||s.bag.bloom<2)return toast('带两片樱瓣来许愿')
   s.bag.bloom-=2;for(const v of villagers)if(L.people[v.id].met)aff(v,2)
   sky(s.px,s.py+1,s.pz);toast('樱瓣飞向海面　·　相识的岛民好感 +2')
  }
  if(k===2){
   if(!night())return toast('天黑后，潮水才会带来珍珠')
   if(!s.bag.shell||s.bag.shell<2)return toast('带两枚彩贝来唤潮')
   s.bag.shell-=2;add('pearl',2);toast('潮水留下两颗珍珠')
  }
  if(k===3){
   if(!s.bag.wheat||!s.bag.maple)return toast('带一份小麦、一份枫糖来')
   s.bag.wheat--;s.bag.maple--;add('bun',3);toast('换得三份肉桂面包')
  }
  burst(s.px,s.py+1,s.pz,0xffbba9,20,1,true);L.daily['ritual'+k]=true;A.playFanfare();save()
 }

 function chart(body){
  const d=el(body,'div','','paper')
  atlas(d);if(watch.wet)return;if(watch.fighting){el(d,'p','海盗警报响起，快守住城堡门口的皇家金库！');return}
  btn(d,'渡船 · 四季群岛',ferry,'gold')
  btn(d,'城堡大庭院',()=>travel(0,-30,'星灯大城堡'))
  btn(d,'南岸海景露台',()=>travel(10.2,34.8,'南岸海景露台'))
  btn(d,'邮筒南岸',()=>travel(-1,26,'南岸'))
 }

 function scan(check){
  inspectEvent(check)
  if(here()<0&&w.vaultPos){
   const vd=distance(w.vaultPos)
   if(vd<2.6)check(vd*.65,'winter',{use:()=>watch.openVault()},'皇家金库')
  }
  const gst=activeGuest()
  if(gst){
   const gd=distance(gst)
   if(gd<2.8)check(gd*.55,'winter',{use:()=>talkGuest(gst)},gst.name)
  }
  if(here()<0){
   for(const it of w.placedSandboxItems){
    if(it.damaged){
     const dd=distance(it)
     if(dd<2.5)check(dd*.6,'winter',{use:()=>watch.repairOne(it)},'修缮设施 (12金+1木)')
    }
   }
  }
  if(w.swings)for(const sw of w.swings){
   const sd=distance(sw)
   if(sd<2.3)check(sd*.7,'winter',{use:()=>sit({...sw,data:{yaw:sw.group.rotation.y,lift:.48,isSwing:true},type:'seat'})},zzjFollowing()?'和 ZZJ 一起坐秋千':'坐上秋千')
  }
  if(w.observatories)for(const ob of w.observatories){
   const od=distance(ob)
   if(od<2.5&&ob.active)check(od*.7,'winter',{use:()=>{
    if(!night())return toast('入夜后再来观星台看星空与极光吧')
    if(L.daily.stargaze)return toast('今晚已经观星祈愿过啦')
    L.daily.stargaze=true;s.mood=100;xp(30);A.playFanfare();ring(ob.x,ob.y+.2,ob.z,0x8beeff,3.8)
    s.activeBuff={type:'royal',name:'✨星象祈福(全收益提升)',timer:240}
    toast('星象祈福生效！心情回满，全收益提升 4 分');save()
   }},'观星祈福')
  }
  if(bottleMesh.visible&&distance(bottleMesh.position)<2.3)check(.02,'winter',{use:()=>{
   L.daily.bottlePicked=true;bottleMesh.visible=false;add('bottle',1);A.playCatchFirefly();p.triggerAction('bow',.65)
   toast('捡到【加密漂流瓶】×1！快拿去找 ZZJ 破译藏宝坐标');save()
  }},'拾取漂流瓶')
  if(treasureMesh.visible&&distance(treasureMesh.position)<2.5)check(.02,'winter',{use:digTreasure},'挖掘隐藏宝藏')
  for(const ic of iceNodes)if(ic.g.visible&&distance(ic)<2.2)check(.03,'winter',{use:()=>{
   L.daily['ice'+ic.idx]=true;ic.g.visible=false;add('ice_flower',1);A.playCatchFirefly();p.triggerAction('bow',.65)
   toast('采得暴雪奇珍【冰晶花】×1！');save()
  }},'采摘冰晶花')
  if(isMerchantHere()&&distance(merchantNpc)<2.8)check(.04,'winter',{use:openMerchantShop},'夜航商 · 苍溟')
  if(santaGroup.visible&&distance(santa)<3.1)check(.01,'winter',{use:talkSanta},'圣诞老人 · 尼古拉')

  for(const o of places.points){
   if(o.type==='gift'&&!festive()||o.type==='gather'&&L.daily[o.data.key])continue
   const n=distance(o)
   if(n<(o.data.radius||2.04))check(n*.69,'winter',o,o.label)
  }
  for(const b of w.benches)check(distance(b),'winter',{use:()=>sit({...b,data:{yaw:b.group.rotation.y,lift:.4},type:'seat'})},'坐下')
 }
 function prompt({type:t,obj:o,label:l}){
  if(t==='coop'&&!o.eggReady||t==='barn'&&!o.milkReady)return 'E　'+(o.fed?'已喂食':'喂小麦')+' · '+Math.ceil(o.timer)+' 秒'
  const names={loom:'织造',wardrobe:'换装',bed:'休息 / 睡觉',coop:'鸡舍',barn:'牛棚',aquarium:'水族馆',tavern:'酒馆',lighthouse:'灯塔',future_compass:'出航',firework_tube:'烟花',wood:'伐木',ore:'采矿',pearl:'拾贝',night_shroom:'采蘑菇',apple_tree:'摘苹果',fish_spot:'钓鱼',lantern:'点灯',region_gate:'修桥',kitchen_counter:'招牌私房外卖柜'}
  return 'E　'+(t==='npc'?label(o.name):t==='kitchen_station'?o.label:t==='pet'?label(o.name):names[t]||clean(l).replace('[E]','').split('（')[0].trim())
 }

 // Cooking & Seasoning Helpers
 const duration=r=>({fry:12,soup:18,bake:22})[r.station]
 let held={}
 function reserve(r,seasoning){
  held={...r.req};if(r.autoFlour)held[s.bag.flour?'flour':'wheat']=1
  if(r.autoButter)held[s.bag.butter?'butter':'milk']=1
  if(seasoning)held[seasoning]=(held[seasoning]||0)+1
  selectedSeasoning=seasoning||''
 }
 function settle(){held={}}
 function safeBag(out){
  if(prepItem)out[prepItem.inId]=(out[prepItem.inId]||0)+1
  for(const [id,n] of Object.entries(held))out[id]=(out[id]||0)+n
 }
 function beginCook(r){Object.assign(c,{hits:0,miss:0,round:0,next:0,length:duration(r),perfect:false,needlePos:0});zone.textContent='最佳';$('cook-qte-btn').disabled=false}
 function burn(){
  if(!c.active)return
  settle();selectedSeasoning='';c.active=false;c.phase='done';qte.classList.add('hidden');s.mode='play';p.setPoseMode('stand');add('ashes',1);s.mood=clamp(s.mood-7);toast('糊锅了　·　焦屑可在西翼回收');save()
 }
 function heat(){
  const r=c.timer/c.length
  if(r>=1){burn();return}
  const a=floor(r*3),u=(r*3-a)*100
  if(a>c.round){if(c.next<=c.round)c.miss++;c.round=a}
  c.needlePos=u;needle.style.left=u+'%'
  const word={fry:['翻炒','翻面','起锅'],soup:['撇沫','搅拌','盛汤'],bake:['入炉','转盘','出炉']}[c.rec.station][a]
  $('cook-qte-title').textContent=I[c.rec.id].name+(selectedSeasoning?' ★秘制':'')+'　'+(a+1)+'/3　余 '+Math.ceil(c.length-c.timer)+' 秒'
  $('cook-qte-btn').disabled=c.next>a
  $('cook-qte-btn').textContent=c.next>a?'等待下一步':word+'　·　空格'
 }
 function serve(){
  if(c.next>c.round)return false
  const good=c.needlePos>=c.zoneMin&&c.needlePos<=c.zoneMax
  c.next=c.round+1
  if(good){c.hits++;A.playBell()}else{c.miss++;A.playSizzle()}
  if(c.round!==2){toast(good?'正好':'火候偏了');return false}
  if(c.hits<2||c.needlePos<12||c.needlePos>93){burn();return false}
  c.perfect=c.hits===3;return true
 }
 function cooked(perfect,dishId,qty){
  if(perfect)L.perfect=(L.perfect||0)+1
  addChefXp(perfect?24:14)
  if(selectedSeasoning&&dishId){
   L.seasonedDishes[dishId]=(L.seasonedDishes[dishId]||0)+(qty||1)
   selectedSeasoning=''
  }
  save()
 }
 let prepItem=null
 function prep(pr){
  if(!s.bag[pr.inId])return
  close();s.mode='preparing';keys.clear();s.bag[pr.inId]--;prepItem={...pr,t:4};p.setPoseMode('cooking_stir');A.playChop();save()
 }

 function sit(o){
  if(watch.wet)return
  if(s.mounted)ride(false)
  keys.clear();s.dashTimer=0;rest=o;s.resting=true;s.px=o.x;s.pz=o.z;s.py=w.getWalkHeight(o.x,o.z);s.yaw=o.data.yaw??s.camYaw;s.speed=0;p.setHeldTool('none')
  if(o.type==='spa'){s.mood=clamp(s.mood+8);p.setExpression('delight')}
 }
 function rise(){if(rest){rest=null;s.resting=false;p.setPoseMode('stand')}}
 function canMove(n){return !watch.wet&&!rest&&!sick()&&s.energy>=n&&!foodTime&&hugTimer<=0}
 function pace(dt){
  if(watch.wet)return 2.3
  if(s.energy<1)exhausted=true
  if(s.energy>20)exhausted=false
  const run=(keys.has('ShiftLeft')||keys.has('ShiftRight')||touchRun)&&!sick()&&!exhausted&&s.hunger>4&&!foodTime&&s.mode==='play'&&hugTimer<=0
  const drainMult=s.activeBuff?.type==='sunrise'?0.5:1.0
  s.sprinting=!!run;if(run)s.energy=clamp(s.energy-dt*(s.mounted?3:8.4)*drainMult)
  const blizzMult=!inside()&&weather()==='暴雪'?0.88:1.0
  return (sick()?2.2:run?7.85:s.hunger<5?2.8:4.36)*blizzMult
 }

 const cape=new T.Group();rig.bodyPivot.add(cape);cape.position.set(0,.91,-.21)
 const fabric=new T.Mesh(new T.CylinderGeometry(.26,.43,.75,18,1,true,PI-.99,1.98),new T.MeshStandardMaterial({color:0xa82747,side:T.DoubleSide}))
 fabric.position.set(0,-.36,.113);cape.add(fabric)
 const scarf=new T.Mesh(new T.TorusGeometry(.289,.071,9,28),new T.MeshStandardMaterial({color:0xe34c58}));scarf.position.y=.95;scarf.rotation.x=PI/2;rig.bodyPivot.add(scarf)
 const furRim=new T.Mesh(new T.TorusGeometry(.32,.085,10,24),new T.MeshStandardMaterial({color:0xf4f9ff,roughness:.95}))
 furRim.position.y=.94;furRim.rotation.x=PI/2;furRim.visible=false;rig.bodyPivot.add(furRim)

 let act='',at=0
 function mouth(k){
  if(food)rig.rightArm.remove(food);food=M.createItemMesh3D(['tea','potion','salve'].includes(k)?'milk':k==='bun'?'pumpkin':k,.58)
  food.position.set(0,-.41,.08);rig.rightArm.add(food);foodTime=1.68;p.setHeldTool('none')
 }
 function emote(k){
  if(s.mode!=='play'||s.pyOff>0||watch.wet||hugTimer>0)return
  if(s.mounted)ride(false);rise();s.yaw=s.camYaw
  if(k==='sit')return sit({type:'mat',x:s.px,z:s.pz,data:{}})
  act=k;at=k==='twirl'?2.3:1.86;p.triggerAction(k,at)
  if(k==='heart'){burst(s.px,s.py+1.45,s.pz,0xff668c,15,.66,true);p.setExpression('delight')}
 }
 function pose(dt,t){
  const {bodyPivot:b,leftArm:a,rightArm:r,leftLeg:l,rightLeg:q,hairTails:tails,headGroup:head}=rig
  cape.visible=scarf.visible=L.wrap;furRim.visible=L.wrap&&L.furCoat
  fabric.material.color.setHex(L.furCoat?0x4c6fa8:0xa82747)
  cape.rotation.x=.21+.1*sin(t*4)+(s.sprinting?.77+.16*sin(t*16):s.speed*.22)
  if(s.sprinting&&!s.mounted){b.rotation.x=.275;a.rotation.x=-l.rotation.x*1.18;r.rotation.x=-q.rotation.x*1.15;l.rotation.x*=1.24;q.rotation.x*=1.24
   tails.forEach((h,i)=>h.rotation.x=.84+sin(t*15+i)*.22)
  }
  if(s.flip>0){s.flip=max(0,s.flip-dt);const angle=2*PI*(1-s.flip/.57);b.rotation.x=angle;b.position.y+=.8*(1-cos(angle));b.position.z=-.8*sin(angle);l.rotation.x=q.rotation.x=-.89}
  if(s.landing>0){s.landing=max(0,s.landing-dt);const m=sin(s.landing/.25*PI);b.position.y-=m*.165;b.rotation.x+=m*.46;l.rotation.x=q.rotation.x=-m*.68}
  if(rest){
   const swOff=rest.data?.isSwing?sin(t*2.1)*.18:0
   b.position.set(0,(rest.data.lift||0)-.254+.012*sin(t*2),swOff);b.rotation.x=-.085+swOff*.4;l.rotation.x=q.rotation.x=-1.32;a.rotation.x=r.rotation.x=-.75;head.rotation.z=sin(t)*.065
  }
  if(hugTimer>0){
   hugTimer=max(0,hugTimer-dt);const k=sin(min(1,hugTimer/.4)*PI/2)
   b.rotation.x=.14*k;a.rotation.set(-1.35*k,.55*k,-.35*k);r.rotation.set(-1.35*k,-.55*k,.35*k);head.rotation.z=.15*sin(t*3);rig.lanternPivot.visible=false
   p.setExpression('delight')
   if(hugTimer===0&&!rest&&!foodTime&&p.getPoseMode()==='stand')p.setHeldTool('lantern')
  }
  if(at>0){
   at=max(0,at-dt);const h=sin(PI*at/1.86)
   if(act==='bow')b.rotation.x=.95*h
   if(act==='heart'){a.rotation.set(-2.05,.8,.04);r.rotation.set(-2.05,-.8,-.04);head.rotation.z=.23*h;rig.lanternPivot.visible=false}
   if(act==='twirl'){a.rotation.z=1.39;r.rotation.z=-1.39}
   if(at===0&&!rest&&!foodTime&&p.getPoseMode()==='stand')p.setHeldTool('lantern')
  }
  if(foodTime){foodTime=max(0,foodTime-dt);r.rotation.set(-2.35+.2*sin(t*9),-.5,-.51);head.rotation.x=.17*sin(t*9)
   if(!foodTime){rig.rightArm.remove(food);food=null;if(p.getPoseMode()==='stand')p.setHeldTool('lantern')}}
  watch.pose(t)
 }
 function pet(v,dt,t){
  if(v.id==='fox'&&s.mounted)return false
  const asleep=night()&&!v.happyTimer&&v.id!==s.activePetId
  v.group.rotation.z=asleep?.89:0;v.group.scale.set(1,asleep?.66:1,asleep?.82:1)
  if(!asleep)return false
  v.group.position.y=w.getWalkHeight(v.x,v.z)+.16+.012*sin(t*2.2)
  if(v.tail)v.tail.rotation.y=1.85
  return true
 }

 function people(dt,t){
  if(w.fountainDrops)for(const fd of w.fountainDrops){
   const u=(t*1.25+fd.phase)%1,r=.25+u*1.22,y=2.25+u*1.1-u*u*2.85
   fd.mesh.position.set(cos(fd.angle)*r,max(.52,y),sin(fd.angle)*r)
  }
  if(w.swings)for(const sw of w.swings)if(sw.group?.userData.seatPivot)sw.group.userData.seatPivot.rotation.x=sin(t*2.1)*.14
  if(w.heaters)for(const ht of w.heaters)if(ht.group?.userData.ember){ht.group.userData.ember.rotation.y=t*1.8;ht.group.userData.ember.scale.setScalar(ht.active?(1+.08*sin(t*6)):.4)}
  if(w.observatories)for(const ob of w.observatories)if(ob.group?.userData.rings){ob.group.userData.rings.rotation.y=t*.7;ob.group.userData.rings.rotation.x=sin(t*.4)*.25}

  const gst=activeGuest()
  for(const gd of Object.values(guestModels)){
   gd.group.visible=(gd===gst)
   if(gd.group.visible){
    gd.baseX??=gd.x;gd.baseZ??=gd.z
    let gWalk=false
    const gdDist=distance(gd)
    if(gdDist>=3.4&&dt>0){
     gd.roamWait=(gd.roamWait??2)-dt
     if(gd.roamWait<=0){
      if(gd.roamX==null){const [rx,rz]=pickRoamSpot(gd.baseX,gd.baseZ,1.2,3.0);gd.roamX=rx;gd.roamZ=rz}
      const gdx=gd.roamX-gd.x,gdz=gd.roamZ-gd.z,gdd=hypot(gdx,gdz)
      if(gdd>.3){
       const sp=min(gdd,1.35*dt)
       const [nx,nz]=pushClear(gd.x+gdx/gdd*sp,gd.z+gdz/gdd*sp)
       if(w.getWalkHeight(nx,nz)>.44){gd.x=nx;gd.z=nz;gWalk=true;gd.dir=Math.atan2(gdx,gdz)}
       else{gd.roamX=null;gd.roamWait=3+random()*4}
      }else{gd.roamX=null;gd.roamWait=4+random()*5}
     }
    }
    gd.y=w.getWalkHeight(gd.x,gd.z)
    const gStep=gWalk?sin(t*7.5)*.34:0
    gd.group.position.set(gd.x,gd.y+abs(gStep)*.09+.015*sin(t*2.4),gd.z)
    const gDir=gdDist<4.2?Math.atan2(s.px-gd.x,s.pz-gd.z):(gd.dir??0)
    gd.group.rotation.y+=Math.atan2(sin(gDir-gd.group.rotation.y),cos(gDir-gd.group.rotation.y))*min(1,.1+dt*6)
    if(gd.group.userData.rig){
     const {arms,legs}=gd.group.userData.rig
     for(let j=0;j<2;j++){
      arms[j].rotation.set((j?gStep:-gStep)*.55,0,0)
      legs[j].position.z=.074+(j?-gStep:gStep)*.26;legs[j].position.y=.085+abs(gStep)*.16
     }
    }
   }
  }
  merchantGroup.visible=isMerchantHere()
  if(merchantGroup.visible)merchantGroup.position.y=0.62+abs(sin(t*2))*.03
  updateSanta(dt,t)

  const hNow=hour(),wth=weather(),badWth=['雨','暴雨','暴雪'].includes(wth)
  if(banterQueue){
   banterQueue.delay-=dt
   if(banterQueue.delay<=0){
    const q=banterQueue;banterQueue=null
    if(s.mode==='play'&&!watch.fighting&&q.v.group.visible)watch.voice(q.v,q.line,'talk')
   }
  }
  if(s.mode==='play'&&!watch.fighting&&!banterQueue&&(banterCd-=dt)<=0){
   banterCd=26+random()*20
   for(const pair of town.SOCIAL_PAIRS){
    const va=byId(pair.a),vb=byId(pair.b)
    if(!va||!vb||!va.group.visible||!vb.group.visible)continue
    if(hypot(va.x-vb.x,va.z-vb.z)<6.5&&min(distance(va),distance(vb))<11.5){
     const [l1,l2]=pair.lines[floor(random()*pair.lines.length)]
     va.chatPartner=vb;vb.chatPartner=va;va.chatT=vb.chatT=6.5
     watch.voice(va,l1,'talk')
     banterQueue={v:vb,line:l2,delay:3.3}
     break
    }
   }
  }

  const visibleVillagers=[]
  for(const v of villagers){
   const g=v.group,zz=v.id==='zzj',{arms,neck,legs}=g.userData.rig
   if(zz){
    if(L.zzjFollowUntil>0&&(now()>=L.zzjFollowUntil||wth==='暴雪')){
     L.zzjFollowUntil=0
     watch.voice(v,wth==='暴雪'?'暴雪起来了，我先回书房煮热茶，你也早点回来！':'时间差不多啦，我先回去收个尾，晚点书房见~','greet')
     save()
    }
    const following=zzjFollowing()
    let isSitting=false,moving=false,targetDir=PI
    if(sunriseSeq&&sunriseSeq.v===v){
     targetDir=PI*0.5
    }else if(v.hug>0){
     v.hug=max(0,v.hug-dt);targetDir=Math.atan2(s.px-v.x,s.pz-v.z)
    }else if(following){
     let tx=s.px-sin(s.yaw)*1.65+cos(s.yaw)*.68,tz=s.pz-cos(s.yaw)*1.65-sin(s.yaw)*.68
     if(rest&&rest.data?.isSwing){tx=rest.x+cos(rest.data.yaw)*.45;tz=rest.z-sin(rest.data.yaw)*.45;isSitting=true;targetDir=rest.data.yaw}
     const dd=hypot(tx-v.x,tz-v.z)
     if(dd>18){const [cx,cz]=pushClear(tx,tz);v.x=cx;v.z=cz;v.y=w.getWalkHeight(v.x,v.z)}
     else if(dd>.42){
      const sp=min(dd,max(3.6,s.speed*4.6)*dt)
      const [nx,nz]=pushClear(v.x+(tx-v.x)/dd*sp,v.z+(tz-v.z)/dd*sp)
      if(w.getWalkHeight(nx,nz)>=.38){v.x=nx;v.z=nz;v.y=w.getWalkHeight(nx,nz);moving=true;targetDir=Math.atan2(tx-v.x,tz-v.z)}
     }else if(!isSitting){targetDir=Math.atan2(s.px-v.x,s.pz-v.z)}
    }else{
     const sch=zzjSchedule()
     const schKey=sch.place
     if(v.lastSch!==schKey){v.lastSch=schKey;v.roamX=null;v.roamWait=sch.sit?14:3;v.studyPace=false}
     const dAnchor=hypot(sch.x-v.x,sch.z-v.z)
     if(dAnchor>18||here()>=0){v.x=sch.x;v.z=sch.z;v.y=sch.y;v.roamX=null}
     else if(sch.sit){
      // In the study: alternate between sitting at desk and stretching/walking to bookshelf
      v.roamWait=(v.roamWait??14)-dt
      if(v.roamWait<=0){
       v.studyPace=!v.studyPace
       v.roamWait=v.studyPace?(5+random()*4):(14+random()*8)
       v.roamX=v.studyPace?(10.4+random()*6.8):sch.x
       v.roamZ=v.studyPace?(-44.6+random()*4.2):sch.z
      }
      const gx=v.roamX??sch.x,gz=v.roamZ??sch.z,dd=hypot(gx-v.x,gz-v.z)
      if(dd>.28){
       const sp=min(dd,1.85*dt)
       const [nx,nz]=pushClear(v.x+(gx-v.x)/dd*sp,v.z+(gz-v.z)/dd*sp)
       v.x=nx;v.z=nz;v.y=4.24;moving=true;targetDir=Math.atan2(gx-v.x,gz-v.z)
      }else{
       if(!v.studyPace){v.x=sch.x;v.z=sch.z;v.y=sch.y;isSitting=true;targetDir=sch.rot}
       else{v.y=4.24;targetDir=PI}
      }
     }else{
      // Outdoor schedule: actively stroll around his hangout area!
      if(v.roamX==null){
       v.roamWait=(v.roamWait??2)-dt
       if(v.roamWait<=0){const [rx,rz]=pickRoamSpot(sch.x,sch.z,1.5,3.8);v.roamX=rx;v.roamZ=rz}
      }
      const gx=v.roamX??sch.x,gz=v.roamZ??sch.z,dd=hypot(gx-v.x,gz-v.z)
      if(dd>.32&&distance(v)>=2.6){
       const sp=min(dd,1.95*dt)
       const [nx,nz]=pushClear(v.x+(gx-v.x)/dd*sp,v.z+(gz-v.z)/dd*sp)
       if(w.getWalkHeight(nx,nz)>=.42){v.x=nx;v.z=nz;v.y=w.getWalkHeight(nx,nz);moving=true;targetDir=Math.atan2(gx-v.x,gz-v.z)}
       else{v.roamX=null;v.roamWait=3+random()*4}
      }else if(dd<=.32){v.roamX=null;v.roamWait=3.5+random()*4.5;targetDir=sch.rot}
     }
    }
    const d=distance(v)
    g.visible=(following||here()<0)&&d<55
    if(!g.visible)continue
    visibleVillagers.push(v)
    const face=d<4.2&&!moving
    if(face&&!v.close&&!v.hug)v.wave=1.35
    v.close=face;v.wave=max(0,(v.wave||0)-dt);v.photo=max(0,(v.photo||0)-dt);v.hopTimer=max(0,v.hopTimer-dt)
    const dir=v.photo?0:v.hug>0?targetDir:isSitting?targetDir:face&&!sunriseSeq?Math.atan2(s.px-v.x,s.pz-v.z):targetDir
    g.rotation.y+=Math.atan2(sin(dir-g.rotation.y),cos(dir-g.rotation.y))*min(1,.1+dt*7)
    const step=moving?sin(t*9)*.48:0
    g.position.set(v.x,v.y+abs(step)*.12+abs(sin(v.hopTimer*8))*.14+.011*sin(t*2),v.z)
    neck.rotation.x=active===v?.19*sin(t*6):isSitting?.13:.03*sin(t*2)
    neck.rotation.y=isSitting&&face&&!v.photo?-.58:0
    for(let j=0;j<2;j++){
     if(v.hug>0){
      arms[j].rotation.set(-1.32,j?-.45:.45,j?.32:-.32)
      legs[j].position.set(j?.135:-.135,.085,.074)
     }else if(isSitting&&!rest?.data?.isSwing){
      const wave=(v.wave||v.photo)&&j===1
      arms[j].rotation.set(wave?-2.59:-1.38+sin(t*17+j*PI)*.084,0,wave?.54*sin(t*12):0)
      legs[j].position.z=.23;legs[j].position.y=-.11
     }else{
      const wave=(v.wave||v.photo)&&j===1
      arms[j].rotation.set(wave?-2.59:(j?step:-step)*.65-.18,0,wave?.54*sin(t*12):0)
      legs[j].position.z=isSitting?.23:.074+(j?-step:step)*.28
      legs[j].position.y=isSitting?-.11:.085+abs(step)*.18
     }
    }
    ambientChatterCd-=dt
    if(s.mode==='play'&&d<6.8&&!watch.fighting&&ambientChatterCd<=0){
     ambientChatterCd=34+random()*22
     let msg=''
     if(santaGroup.visible&&L.santaGiftDay!==s.day)msg='扬扬！圣诞树那边亮晶晶的，好像真的是圣诞老人！'
     else if(L.cold>48)msg='你手都冻冰了，快过来抱一下暖暖吧。'
     else if(L.watch.hp<55)msg='你受伤了，快用药水或找白芷包扎一下，别硬撑。'
     else if(wth==='极光')msg='扬扬快抬头，今晚的极光真漂亮，许个愿吧。'
     else if(wth==='雪'||wth==='暴雪')msg='你头发上落了片雪花，站着别动，我帮你拂掉。'
     else if(hasIdlePending())msg='庄园收益箱攒了不少金币，顺路去收一下吧。'
     else if(gst&&!L.visitor.done)msg='今天有位【'+gst.name+'】登岛做客了，去打个招呼？'
     else if(isMerchantHere())msg='栈桥那边停了艘夜航商船，去淘点稀罕货吗？'
     else if(following)msg=['和你这样慢慢晃悠，比写代码开心一百倍。','咦，远远闻到南希烤面包的香味了，你饿不饿？','今天风挺温柔的，累了咱们就去长椅上歇会儿。','刚才海鸥从你头顶掠过去，差点以为它要抢你帽子哈哈。','走慢点也没关系，反正整座岛的时间都是我们的。'][floor(random()*5)]
     if(msg)watch.voice(v,msg,'greet')
    }
    watch.react(v,dt,t)
    continue
   }

   const d=distance(v)
   g.visible=town.available(v)&&d<52;if(!g.visible)continue
   visibleVillagers.push(v)
   v.chatT=max(0,(v.chatT||0)-dt)
   const face=d<3.2
   let anchorX=v.homeX??v.x,anchorZ=v.homeZ??v.z
   if(v.houseX!=null){
    if(night()||badWth){anchorX=v.houseX;anchorZ=v.houseZ}
    else if(hNow>=12.5&&hNow<18&&v.socialX!=null){anchorX=v.socialX;anchorZ=v.socialZ}
   }
   // Autonomous strolling around current schedule anchor so islanders feel alive!
   if(v.roamWait==null){v.roamWait=1.5+(v.phase%5)}
   if(hypot(anchorX-v.x,anchorZ-v.z)>10){v.roamX=anchorX;v.roamZ=anchorZ;v.roamWait=0}
   else if(!face&&v.chatT<=0){
    if(v.roamX==null){
     v.roamWait-=dt
     if(v.roamWait<=0){
      const isVoyage=v.town>=4||v.isle!=null
      const rMax=(night()||badWth)?2.6:(isVoyage?6.4:4.6)
      const [rx,rz]=pickRoamSpot(anchorX,anchorZ,1.5,rMax)
      v.roamX=rx;v.roamZ=rz
     }
    }
   }
   const goalX=v.roamX??anchorX,goalZ=v.roamZ??anchorZ
   let walking=false
   if(!face&&v.chatT<=0){
    const dx=goalX-v.x,dz=goalZ-v.z,dd=hypot(dx,dz)
    if(dd>.35){
     const sp=min(dd,1.55*dt)
     const [nx,nz]=pushClear(v.x+dx/dd*sp,v.z+dz/dd*sp)
     if(w.getWalkHeight(nx,nz)>.42){v.x=nx;v.z=nz;v.y=w.getWalkHeight(nx,nz);walking=true;v.lastWalkDir=Math.atan2(dx,dz)}
     else{v.roamX=null;v.roamWait=3+random()*4}
    }else if(v.roamX!=null){v.roamX=null;v.roamWait=3.5+random()*5.5}
   }
   if(face&&!v.close){
    v.wave=1.4
    if(s.mode==='play'&&!watch.fighting&&d<2.85&&(t-(v.lastHi||-99))>85&&banterCd>6&&random()<.42){
     v.lastHi=t;v.hopTimer=.45
     const hiPool=hNow<11?['扬扬早呀，今天气色真好！','早安扬扬，昨晚睡得香吗？']:hNow<18?['扬扬，下午阳光真暖和呀！','路过别客气，有空一起喝杯茶！','今天披风配得真好看！']:['夜深了注意保暖呀，扬扬！','今晚星光真亮，散步当心脚下哦。']
     watch.voice(v,hiPool[floor(random()*hiPool.length)],'greet')
    }
   }
   v.close=face;v.wave=max(0,(v.wave||0)-dt);v.photo=max(0,(v.photo||0)-dt);v.hopTimer=max(0,v.hopTimer-dt)
   let dir=v.lastWalkDir??v.homeRot
   if(v.photo)dir=0
   else if(face)dir=Math.atan2(s.px-v.x,s.pz-v.z)
   else if(walking)dir=Math.atan2(goalX-v.x,goalZ-v.z)
   else if(v.chatT>0&&v.chatPartner)dir=Math.atan2(v.chatPartner.x-v.x,v.chatPartner.z-v.z)
   g.rotation.y+=Math.atan2(sin(dir-g.rotation.y),cos(dir-g.rotation.y))*min(1,.08+dt*6)
   const step=walking?sin(t*7.5+v.phase)*.36:0
   g.position.set(v.x,v.y+abs(step)*.10+abs(sin(v.hopTimer*8))*.14+.011*sin(t*2+v.phase),v.z)
   neck.rotation.x=(active===v||v.chatT>0)?.18*sin(t*6):.03*sin(t*2)
   neck.rotation.y=0
   for(let j=0;j<2;j++){
    const wave=(v.wave||v.photo)&&j===1
    let idleArm=0
    if(!walking&&!wave&&j===1){
     if(v.job==='铁匠'||v.job==='刻石人')idleArm=-.55+sin(t*4.6+v.phase)*.35
     else if(v.job==='渔童')idleArm=-.42+sin(t*2.1+v.phase)*.14
     else if(v.job==='稻田画师'||v.job==='调饮师')idleArm=-.62+sin(t*5.4+v.phase)*.22
    }
    arms[j].rotation.set(wave?-2.59:idleArm||(j?step:-step)*.62,0,wave?.54*sin(t*12):0)
    legs[j].position.z=.074+(j?-step:step)*.28
    legs[j].position.y=.085+abs(step)*.18
   }
   watch.react(v,dt,t)
  }
  // Soft NPC-vs-NPC separation so villagers never stack inside each other
  for(let i=0;i<visibleVillagers.length;i++){
   const a=visibleVillagers[i]
   for(let j=i+1;j<visibleVillagers.length;j++){
    const b=visibleVillagers[j]
    if(abs(a.y-b.y)>1.2)continue
    const dx=a.x-b.x,dz=a.z-b.z,dd=hypot(dx,dz)
    if(dd<.74&&dd>.001){
     const push=(.74-dd)*.35,nx=dx/dd*push,nz=dz/dd*push
     if(a.id!=='zzj'){const [ax,az]=pushClear(a.x+nx,a.z+nz);if(w.getWalkHeight(ax,az)>.42){a.x=ax;a.z=az}}
     if(b.id!=='zzj'){const [bx,bz]=pushClear(b.x-nx,b.z-nz);if(w.getWalkHeight(bx,bz)>.42){b.x=bx;b.z=bz}}
    }
   }
  }
 }

 // Extreme Weather FX & Real Cold
 const snow=new T.BufferGeometry(),drops=new Float32Array(1200*3)
 snow.setAttribute('position',new T.BufferAttribute(drops,3))
 const flakes=new T.Points(snow,new T.PointsMaterial({color:0xffffff,size:.075,transparent:true,opacity:.92,depthWrite:false}))
 flakes.frustumCulled=false;scene.add(flakes)
 const rainGeo=new T.BufferGeometry(),rainPos=new Float32Array(1200*6);rainGeo.setAttribute('position',new T.BufferAttribute(rainPos,3))
 const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xc8efff,transparent:true,opacity:.62,depthWrite:false}));scene.add(rain);rain.frustumCulled=false
 const gusts=[]
 for(let i=0;i<24;i++){
  const m=new T.Mesh(new T.PlaneGeometry(.08,.16),new T.MeshBasicMaterial({color:i%3?0xffc3cc:0xfff3c9,side:T.DoubleSide,transparent:true}));scene.add(m);m.visible=false;gusts.push(m)
 }
 const weather=()=>{
  if(here()===0)return L.weather==='暴雪'?'暴雪':'雪'
  if(here()===2&&(L.weather==='雪'||L.weather==='暴雪'))return '风'
  if(L.weather==='极光'&&!night())return '晴'
  return L.weather
 }
 function temp(){
  if(inside())return 21
  const wMod={晴:0,风:-4,雨:-4,雪:-6,暴雨:-7,暴雪:-15,极光:-5}[weather()]||0
  return [2,14,26,12][season()]+(night()?-6:2)+wMod+(here()===0?-6:here()===2?7:0)
 }
 function weatherFX(t,dt){
  const sky=started?weather():'雪',show=!inside()||!started
  const isSnow=sky==='雪'||sky==='暴雪',isRain=sky==='雨'||sky==='暴雨'||sky==='风'
  flakes.visible=show&&isSnow;rain.visible=show&&isRain
  if(flakes.visible||rain.visible){
   const blizz=sky==='暴雪',heavyRain=sky==='暴雨',wind=sky==='风'
   const n=blizz||heavyRain?1200:wind?140:750
   snow.setDrawRange(0,n);rainGeo.setDrawRange(0,n*2)
   flakes.material.size=blizz?.105:.068
   rain.material.opacity=heavyRain?.75:.52
   for(let i=0;i<n;i++){
    const sx=blizz?7.2:wind?9:heavyRain?3.4:1.3
    const sy=heavyRain?19:blizz?4.6:wind?.25:1.45
    const x=((i*17.273+t*sx)%28)-14+(started?s.px:0),y=15-(i*1.751+t*sy)%16+s.py,z=(i*71.441)%28-14+(started?s.pz:28)
    if(flakes.visible){drops[i*3]=x+sin(i*7+t*(blizz?3.5:1))*(blizz?1.2:.6);drops[i*3+1]=y;drops[i*3+2]=z}
    else{rainPos.set([x,y,z,x+(wind?1.1:heavyRain?.42:.08),y-(wind?.02:heavyRain?.75:.46),z],i*6)}
   }
   snow.attributes.position.needsUpdate=rainGeo.attributes.position.needsUpdate=true
  }
  if(sky==='暴雨'&&started&&!inside()){
   if(lightningFlash>0)lightningFlash=max(0,lightningFlash-dt*3.2)
   else if(random()<dt*.09){lightningFlash=1;A.playMineHit()}
  }else lightningFlash=0

  trail-=dt
  if(s.sprinting&&trail<0){
   trail=.035;const a=gusts.find(o=>!o.visible)
   if(a){a.visible=true;a.position.set(s.px+sin(t*31)*.42,s.py+s.pyOff+.15+abs(sin(t*16))*.77,s.pz);a.material.opacity=1;a.rotation.y=s.yaw;a.userData.dir=s.yaw}
  }
  for(const a of gusts)if(a.visible){a.rotation.x+=dt*9;a.position.y+=dt*.42;a.position.x-=sin(a.userData.dir)*dt*1.5;a.position.z-=cos(a.userData.dir)*dt*1.5;a.material.opacity-=dt*2.4;if(a.material.opacity<0)a.visible=false}
 }
 const lights=[]
 w.worldGroup.traverse(o=>{if(o.isMesh&&w.castleCutawayMats.includes(o.material))lights.push(o)})
 const keyLight=new T.DirectionalLight(0xffe7d6,1);scene.add(keyLight,keyLight.target)
 hemi.color.setHex(0xe2f3ff);hemi.groundColor.setHex(0xf4d3ca);ambient.color.setHex(0xfff2ea)
 function light(n){
  const room=started&&inside(),wth=weather()
  const storm=started&&!room&&['雨','雪','暴雨','暴雪'].includes(wth)
  const severe=started&&!room&&['暴雨','暴雪'].includes(wth)
  for(const o of lights)o.castShadow=false
  renderer.toneMappingExposure=L.light*(room?1.19:1.07+n*.09)+(lightningFlash*.28)
  ambient.intensity=room?1.05:(.56-.16*n)+(lightningFlash*.35)
  hemi.intensity=room?1.39:1.21-.49*n
  sun.intensity*=room?.46:severe?.78:storm?1.02:1.47
  fill.intensity=room?.8:.52
  keyLight.position.set(s.px+4,s.py+7,s.pz+4);keyLight.target.position.set(s.px,s.py+1,s.pz)
  keyLight.intensity=room?1.7:.63-.21*n
  scene.fog.density=severe?.024:storm?.016:here()>=0?.012:.006
  if(storm){w.skyUniforms.uTopColor.value.lerp(scene.fog.color,severe?.84:.68);w.skyUniforms.uMidColor.value.lerp(scene.fog.color,severe?.76:.58);w.rainbowGroup.visible=false}
  if(wth==='极光'&&night()){w.auroraUniforms.uAlpha.value=max(w.auroraUniforms.uAlpha.value,.95)}
 }
 function sleep(){
  day();watch.heal(40);watch.payroll();L.cold=0;L.health=clamp(L.health+28);s.hunger=clamp(s.hunger-9);L.tonic=0;L.zzjFollowUntil=0
 }

 // Outdoor encounters
 const littleFox=IsleGear.group(scene),gear=IsleGear
 littleFox.visible=false
 const animal=(shape,c,x,y,z,a,b,d)=>gear.part(littleFox,shape,c,x,y,z,a,b,d)
 animal('sphere',0xdf8948,0,.29,0,.236,.212,.363)
 animal('sphere',0xf3a863,0,.53,.236,.283,.249,.24)
 animal('sphere',0xffefd2,0,.446,.398,.157,.105,.128)
 animal('sphere',0x3c2637,0,.49,.519,.041,.032,.035)
 const tail=animal('sphere',0xffbb77,0,.37,-.42,.129,.147,.29)
 for(const i of [-1,1]){
  animal('cone',0xd88852,i*.17,.752,.235,.11,.27,.089).rotation.z=-i*.2
  animal('sphere',0x252036,i*.119,.54,.449,.026,.036,.02)
  for(const z of [-.21,.18])animal('pole',0x5c3e37,.129*i,.117,z,.056,.216,.055)
 }
 const sheets=[[-2,21],[3,15],[-2,8]].map(([x,z],i)=>{
  const g=gear.group(scene)
  gear.box(g,0xfff3d6,0,0,0,.56,.038,.41)
  gear.box(g,0xb85848,0,.032,0,.084,.022,.42)
  gear.part(g,'pole',0xd94355,0,.059,0,.068,.036,.068)
  g.visible=false;return {i,g,x,z}
 })
 function encounter(dt,t){
  const bp=L.daily.bottlePos
  bottleMesh.visible=here()<0&&!L.daily.bottlePicked&&!!bp
  if(bottleMesh.visible){
   bottleMesh.position.set(bp.x,max(.25,w.getWalkHeight(bp.x,bp.z))+.06+.05*sin(t*3),bp.z)
   bottleMesh.rotation.y=t*1.2
  }
  treasureMesh.visible=here()<0&&!!L.treasure&&!L.treasure.dug
  if(treasureMesh.visible){
   treasureMesh.position.set(L.treasure.x,w.getWalkHeight(L.treasure.x,L.treasure.z),L.treasure.z)
   tGlow.scale.setScalar(1.5+.25*sin(t*4))
  }
  const showIce=here()<0&&weather()==='暴雪'
  for(const ic of iceNodes){
   ic.g.visible=showIce&&!L.daily['ice'+ic.idx]&&ic.idx<2
   if(ic.g.visible)ic.g.rotation.y=t*1.1+ic.idx
  }

  const ev=L.event,live=ev&&!ev.done&&!watch.fighting&&here()<0
  for(const {i,x,z,g} of sheets){
   g.visible=!!live&&ev.kind==='mail'&&!(ev.mask&(1<<i))
   if(g.visible){
    g.position.set(x+sin(t*1.4+i)*.69,w.getWalkHeight(x,z)+.78+.32*sin(t*2.3+i),z+.52*cos(t*1.85+i))
    g.rotation.set(.39+.5*sin(t*2+i),t*1.63+i,.54*sin(t*3))
   }
  }
  littleFox.visible=!!live&&ev.kind==='fox'
  if(!littleFox.visible)return
  const d=distance(ev)
  if(!ev.tame&&s.sprinting&&d<3.8&&s.mode==='play'){
   ev.x=ev.x>0?-2.6:3.2;ev.z=ev.z===17?12:17;toast('脚步吓到它了，慢慢走近吧')
  }
  const goalNpc=byId('pet_keeper')
  if(ev.tame&&s.mode==='play'){
   if(d>1&&d<12){
    const f=min(1,3.96*dt/d),x=ev.x+f*(s.px-ev.x),z=ev.z+f*(s.pz-ev.z)
    if(w.getWalkHeight(x,z)>.4){ev.x=x;ev.z=z}
   }
   if(hypot(ev.x-goalNpc.x,ev.z-goalNpc.z)<3.2)return finishEncounter('pet_keeper','小狐狸钻回了团团的怀里')
  }
  littleFox.position.set(ev.x,w.getWalkHeight(ev.x,ev.z)+.043*abs(sin(t*8)),ev.z)
  littleFox.rotation.y=Math.atan2(s.px-ev.x,s.pz-ev.z);tail.rotation.y=sin(t*6)*.48
 }
 function finishEncounter(id,text){
  const e=L.event;if(e.done)return
  e.done=true;s.coins+=40;add('tea',1);aff(byId(id),6);s.guideTimer=0
  ring(s.px,s.py,s.pz,0xffde73,2.4);A.playFanfare();toast(text+'　·　40 金和热姜茶');save()
 }
 function inspectEvent(check){
  const e=L.event
  if(!e||e.done||watch.fighting||here()>=0)return
  for(const {i,g} of sheets)if(g.visible&&distance(g.position)<2.05)check(.01,'winter',{use:()=>{
    e.mask|=1<<i;g.visible=false;p.triggerAction('wave',.6);A.playBell()
    if(e.mask===7)finishEncounter('post','三封信都找到了')
    else{toast('拾回信件　'+e.mask.toString(2).replaceAll('0','').length+' / 3');save()}
   }},'接住信件')
  if(e.kind==='fox'&&!e.tame&&distance(e)<2.3)check(.01,'winter',{use:()=>{
   e.tame=true;p.triggerAction('bow',.84);e.text='走慢些，把小狐狸带回团团身边';toast(e.text)
   const v=byId('pet_keeper');guide({x:v.x,z:v.z,name:'团团'});save()
  }},'轻轻安抚')
 }
 function findEvent(){
  const e=L.event
  if(e.kind==='mail'){const o=sheets.find(o=>!(e.mask&(1<<o.i)));if(o)route(o.x,o.z,'飞走的信')}
  else if(e.kind==='fox'){
   const o=e.tame&&distance(e)<10?byId('pet_keeper'):e;route(o.x,o.z,o===e?'小狐狸':'团团')
  }
 }

 function localRequest(){
  const wth=weather()
  if(wth==='风'||(wth==='雨'||wth==='暴雨')&&random()<.45)return {kind:'mail',mask:0,text:'大风吹散了三封信，沿南岸的小路找一找'}
  if((wth==='雪'||wth==='晴')&&random()<.6)return {kind:'fox',x:3.2,z:17,text:'团团的小狐狸走丢了，慢慢靠近它'}
  const jobs={雪:['baker','面包房的炉火快熄了','wood','tea'],暴雪:['doc','暴雪天出诊急缺暖物','herb','tea'],雨:['post','邮差的信袋进了水','cotton','resin'],暴雨:['captain','暴雨冲散了船缆','wood','resin'],风:['captain','船帆被风扯开了','cotton','wood'],晴:['doc','药师出诊缺几样东西','herb','milk']}
  const [id,line,a,b]=jobs[wth]||jobs.晴
  return {id,a,b,text:line+'　·　找'+label(byId(id).name)}
 }
 function climate(dt){
  day();L.next-=dt;L.tonic=max(0,L.tonic-dt)
  if(L.next<=0){
   L.next=120+random()*160
   const pools=[['雪','雪','暴雪','晴','风','极光'],['雨','暴雨','风','晴','晴','晴'],['晴','晴','暴雨','雨','风','晴'],['风','雨','暴雨','晴','晴','极光']]
   const arr=pools[season()],prevW=L.weather
   L.weather=arr[floor(random()*arr.length)]
   if(L.weather==='暴雪'&&prevW!=='暴雪')toast('❄ 暴雪降临！普通披风难以完全御寒，注意保暖并留意草地上的【冰晶花】！')
   else if(L.weather==='暴雨'&&prevW!=='暴雨'){L.daily.bottlePicked=false;spawnDailyBottle();toast('⛈ 暴雨来袭！农田自动浇灌，垂钓稀有鱼率大增，海滩冲上了新漂流瓶！')}
   else if(L.weather==='极光'&&night())toast('✨ 绚丽极光划过夜空！今夜星灯不耗油，适合与 ZZJ 共赏！')
   if(!L.event&&!watch.fighting&&here()<0){
    const k=floor(random()*4),[name,,,item,target]=V.islands[k]
    L.event=(L.weather==='晴'&&random()<.42)?{target,text:'带回'+name+'的'+item+'，酬金 48'}:localRequest()
    toast(L.event.text)
   }
  }
  const wth=weather()
  if((wth==='雨'||wth==='暴雨')&&w.farmPlots.some(o=>o.cropType&&!o.watered)){
   w.farmPlots.forEach(o=>{if(o.cropType&&!o.watered){o.watered=true;w.refreshPlotVisual(o)}})
  }
  if(wth==='暴雨'&&!inside()&&!rest){s.mood=clamp(s.mood-dt*.55)}
  if(!L.daily.night&&hour()>=19&&festive()&&!inside()){L.daily.night=true;celebrate();toast('平安夜灯会开幕了')}
  const nearHeater=!inside()&&w.heaters&&w.heaters.some(ht=>ht.active&&distance(ht)<7.5)
  const fire=(rest&&['spa','fire'].includes(rest.type))||nearHeater
  const coatBonus=L.wrap?(L.furCoat?15:8):0
  const chill=temp()+coatBonus+(L.tonic?24:0)
  const coldRate=fire?-14:chill<4?(4-chill)*(wth==='暴雪'?.16:.085):-1.35
  L.cold=clamp(L.cold+dt*coldRate)
  if(L.cold>76||s.hunger<=1)L.health=clamp(L.health-dt*.42)
  if(rest){s.energy=clamp(s.energy+dt*10);s.mood=clamp(s.mood+dt*1.4);if(fire)L.health=clamp(L.health+dt*.92)}
  else if(s.mode==='play'&&!watch.wet&&!s.sprinting&&!s.pyOff&&s.hunger>2)s.energy=clamp(s.energy+(s.speed>.1?2.1:5.1)*dt)
  if(s.mounted&&!s.ownedPets.includes('fox')&&!rented()&&s.mode==='play'){ride(false);toast('灵狐已回到团团身边')}
 }

 function step(dt,t){
  places.update(s.px,s.pz,t,inside(),festive(),L.daily)
  weatherFX(t,dt)
  if(!started)return
  if(sunriseSeq){
   sunriseSeq.t+=dt
   if(sunriseSeq.t>=sunriseSeq.dur){
    sunriseSeq=null;s.mode='play';toast('🌅 日出纪念已收录进纪念册 · 全天精力消耗减半！')
   }
  }
  trial(dt,t);orient()
  if(dt>0&&!['sleeping_anim','tailoring_3d'].includes(s.mode)){
   elapsed+=dt;autosave+=dt;idleTickTimer+=dt
   if(idleTickTimer>=45){idleTickTimer=0;syncIdleIncome(false)}
   if(autosave>=15){autosave=0;save()}
   climate(dt);town.tick();watch.tick(dt,t);encounter(dt,t)
   if(prepItem){prepItem.t-=dt;if(prepItem.t<=0){add(prepItem.out,1);toast('备料完成　'+I[prepItem.out].name);prepItem=null;s.mode='play';p.setPoseMode('stand');save()}}
  }
  p.root.userData.sprint=s.sprinting;p.root.userData.air=s.pyOff>0||watch.wet
  if(s.mode==='play'&&s.mounted&&inside())ride(false)
  const fov=s.sprinting?49:44
  cam.fov+=(fov-cam.fov)*min(1,dt*6);cam.updateProjectionMatrix()
 }

 function camera(dt,t){
  if(!started){
   cam.position.set(1.32+sin(t*.21)*.42,w.getWalkHeight(1.32,33)+2.24,33.85)
   cam.lookAt(.33,w.getWalkHeight(0,28)+1.96,26.81);return true
  }
  if(sunriseSeq){
   const k=min(1,sunriseSeq.t/sunriseSeq.dur)
   cam.position.lerp(new T.Vector3(14.0,2.85+k*.65,15.3+sin(k*PI)*1.2),.08)
   cam.lookAt(26.0,2.4,15.3);return true
  }
  if(s.mode==='dialog'&&active?.group){
   const v=active,zz=v.id==='zzj'
   const d=zz&&inside()?-.46:Math.atan2(s.px-v.x,s.pz-v.z)+.52
   if(zz)v.photo=1.3
   cam.position.lerp(new T.Vector3(v.x+sin(d)*3.35,v.y+1.64,v.z+cos(d)*3.35),.18)
   cam.lookAt(v.x,v.y+.69,v.z);return true
  }
  if(inside()&&!['cooking_3d','tailor_dock','tailoring_3d'].includes(s.mode)){
   const x=s.px,z=s.pz
   const r=min(4.7,s.camDist*.68),pitch=s.camPitch,dx=sin(s.camYaw),dz=cos(s.camYaw)
   let span=r*cos(pitch)
   for(let i=.5;i<span;i+=.15){
    const X=x+dx*i,Z=z+dz*i
    if(abs(X)>19.7||Z<-47.22||Z>-35.64||w.colliders.some(c=>c.box&&X>c.minX-.1&&X<c.maxX+.1&&Z>c.minZ-.1&&Z<c.maxZ+.1)){span=max(.6,i-.21);break}
   }
   const view=s.py+1.18+s.pyOff,eye=max(s.py+.42,view+span*Math.tan(pitch))
   cam.position.lerp(new T.Vector3(x+dx*span,eye,z+dz*span),min(1,.14+dt*8))
   cam.lookAt(x-dx*.5,view+max(0,-pitch)*2.04,z-dz*.5)
   rig.headGroup.rotation.x=min(.25,pitch*.48)
   return true
  }
  return false
 }

 function saves(){
  save();panel('存档与迁移',d=>{
   el(d,'small','第 '+s.day+' 天　'+clock()+'　·　Lv.'+s.level+'　·　'+s.coins+' 金')
   const msg=el(d,'p',saveFailed?'无法写入浏览器，请导出文件。':'游戏中每 15 秒保存，手动存档单独保留。')
   const action=f=>{try{f()}catch(e){msg.textContent='保存失败　'+e.message}}
   btn(d,'手动存档',()=>action(()=>{IsleSave.manual();saves();toast('已保存')}),'gold')
   btn(d,'导出文件',()=>action(()=>IsleSave.download()))
   const input=el(d,'input','');input.type='file';input.hidden=true;input.accept='.json'
   const confirmLoad=data=>panel('确认读取',a=>{
    el(a,'p','第 '+data.day+' 天　·　Lv.'+data.level+'　·　'+data.coins+' 金。当前进度会留在「读取前备份」。')
    btn(a,'读取并返回标题',()=>{try{IsleSave.restore(data)}catch(e){el(a,'p','读取失败，已保留当前进度。')}});btn(a,'取消',saves)
   })
   input.onchange=async()=>{try{const f=input.files[0];if(f.size>3500000)throw Error();const d=IsleSave.parse(await f.text());if(d.winter?.orders.some(a=>a&&!I[a.itemId]))throw Error();confirmLoad(d)}catch{msg.textContent='存档无效或版本不兼容，当前进度未变。'}input.value=''}
   btn(d,'导入文件',()=>input.click())
   for(const [k,name] of [['manual','手动存档'],['auto','自动备份'],['before','读取前备份'],['v7','v7 升级前存档'],['v6','v6 升级前存档'],['v5','v5 升级前存档'],['v4','旧版存档']]){
    const o=IsleSave.slot(k);if(o)btn(d,name+'　·　第 '+o.day+' 天　Lv.'+o.level+'　'+o.coins+' 金　'+(o.savedAt?new Date(o.savedAt).toLocaleString():''),()=>confirmLoad(o),'row5')
   }
  })
 }
 function settings(){
  panel('设置',d=>{
   el(d,'p','亮度 '+Math.round(100*L.light)+'%')
   const slider=el(d,'input','');Object.assign(slider,{type:'range',min:70,max:175,value:Math.round(100*L.light)})
   slider.oninput=()=>{L.light=slider.value/100;slider.previousSibling.textContent='亮度 '+slider.value+'%'};slider.onchange=save
   const row=el(d,'div','','menu-grid')
   const toggle=(name,prop,f)=>btn(row,name+' · '+(L[prop]?'开':'关'),()=>{L[prop]=!L[prop];f();save();settings()})
   toggle('角色语音','voice',()=>L.voice?speak(letter,'扬扬，欢迎回家！','greet'):speechStop())
   toggle('音乐音效','music',()=>A.toggleMute())
   toggle('动态阴影','shadow',()=>{renderer.shadowMap.enabled=L.shadow})
   btn(row,'默认亮度',()=>{L.light=1;settings()})
   el(d,'small','WASD 移动 · E 互动 · Shift 跑 · V 瞬步 · 空格跳 · X/K 战斗 · F 建造 · M 海图')
  })
 }
 function menu(){
  panel('海岛菜单 · Lv.'+s.level+' · 厨艺 Lv.'+L.chefLv,d=>{
   const top=el(d,'div','','menu-grid')
   btn(top,'💰 庄园'+(hasIdlePending()?' ●':''),()=>{close();openEstateHub('idle')},'gold')
   btn(top,'📖 速览',()=>{close();openEstateHub('guide')},'gold')
   const grid=el(d,'div','','menu-grid')
   for(const [name,f]of [
    ['旅程 J',()=>journal('story')],['支线',()=>journal('side')],
    ['岛民册',town.index],['海图 M',map],
    ['行囊 B',bag],['外卖柜',()=>openEstateHub('counter')],
    ['金库',()=>watch.openVault()],['守备 N',()=>watch.roster()],
    ['海防锻造',()=>watch.roster('sea')],['建造 F',openBuildDock],
    ['衣橱 C',openTailorDock],['图鉴',()=>book('ach')],
    ['拍照 P',()=>photoMode(true)],['骑乘 R',ride],
    ['设置',settings],['存档',saves]
   ])btn(grid,name,()=>{close();f()})
  })
 }

 const dock=$('dock5'),vit=$('vitals'),nav=$('ribbon'),hint=$('hint5')
 const icon=(name,fn)=>btn(nav,name,fn)
 icon('旅程',()=>journal('story'))
 const estateBtn=icon('庄园',()=>openEstateHub('idle'))
 icon('海图',map).title='查看海图与一键传送';icon('行囊',bag);icon('☰',menu).title='菜单与存档'
 function lanternDesired(){return L.lanternMode==='on'?true:L.lanternMode==='off'?false:(hour()>=18||hour()<6.5||weather()==='暴雪')}
 function toggleLantern(){
  const next=!lanternDesired()
  L.lanternMode=next?'on':'off'
  if(p.setLanternWanted)p.setLanternWanted(next)
  save();toast(next?'🏮 已提起暖光星灯（按 L 收起）':'🏮 已收起手提灯笼（按 L 随时提起）')
 }
 let lanternBtn=null
 function actions(){
  dock.classList.toggle('spread');dock.replaceChildren()
  if(dock.classList.contains('spread')){
   for(const [name,k]of [['挥手','wave'],['旋舞','twirl'],['鞠躬','bow'],['欢呼','cheer'],['坐下','sit'],['比心','heart']])btn(dock,name,()=>{emote(k);actions()})
   btn(dock,'×',actions)
  }else{btn(dock,'动作',actions);lanternBtn=btn(dock,lanternDesired()?'收灯':'提灯',toggleLantern);lanternBtn.title='切换手提灯笼 L';const mallet=btn(dock,'锤击',()=>watch.attack(),'tool6');art(mallet,'hammer');mallet.title='锤击 X';btn(dock,'瞬步',triggerPetalDash);btn(dock,'跳跃',triggerJump);const run=btn(dock,'跑',()=>{},'run5');run.onpointerdown=e=>{run.setPointerCapture(e.pointerId);touchRun=true};run.onpointerup=run.onlostpointercapture=()=>touchRun=false}
 }
 dock.classList.add('spread');actions()
 const line1=btn(vit,'',()=>{detail=!detail},'time5')
 const meter=el(vit,'div','','meter5'),bar=el(meter,'i',''),extra=el(vit,'div','','extra5')
 btn(extra,'',()=>{L.wrap=!L.wrap;save()})
 btn(extra,'设置',settings);btn(extra,'存档',saves)
 const statsPanel=el(extra,'div','','stats6')
 const slots=[['life','生命',()=>L.watch.hp],['energy','精力',()=>s.energy],['health','健康',()=>L.health],['cold','寒冷',()=>L.cold],['bun','饱食',()=>s.hunger],['mood','心情',()=>s.mood]].map(([k,n,read])=>{
  const row=el(statsPanel,'div','');art(row,k);el(row,'span',n);const val=el(row,'b',''),meter=el(row,'i','')
  return ()=>{const v=clamp(read());val.textContent=ceilStat(v);meter.style.width=v+'%';row.classList.toggle('low6',k==='cold'?v>65:v<20)}
 })
 const ceilStat=Math.ceil
 const summary=el(extra,'p','')
 const waypoint=btn(vit,'',()=>{
  if(saveFailed)return saves()
  if(sick()||s.hunger<20||L.watch.hp<35)return bag()
  if(L.cold>62){detail=true;return}
  if(chapters[s.chapterIdx]?.steps.every(a=>a.cur(s)>=a.target)){journal('isle');return}
  journal('story')
 },'route5')
 // Collapsible On-Screen Quest / Today's Cozy Goals Panel (任务窗口 + 明确完成指引)
 const questBox=el($('hud'),'div','','');questBox.id='quest5';questBox.hidden=true
 const qHead=el(questBox,'div','','qhead'),qTitle=el(qHead,'span','✦ 今日心愿 · 任务'),qFold=el(qHead,'span','▾')
 const qList=el(questBox,'div','','qlist')
 qHead.onclick=()=>{questBox.classList.toggle('fold');qFold.textContent=questBox.classList.contains('fold')?'▸':'▾'}
 let lastQuestSig=''
 const itemSource={wood:'砍暖木获得',crystal:'挖紫晶矿获得',fish_bream:'码头/浅湾钓鱼获得',cotton:'农田种植棉花',berry:'农田种植甜莓',tulip:'森语花田采摘',herb:'森语农庄采摘',shell:'海滩拾贝或珊瑚湾采集',pearl:'海边拾贝获得',night_shroom:'夜里在林间采摘',dish_pumpkin_soup:'在城堡厨房熬制'}
 function storyHow(){
  const j=L.stage
  if(j===0)return {how:'走到红信箱前，按 E（或点底部提示）取信',npc:''}
  if(j===1)return {how:'进城堡东翼书房，靠近 ZZJ 按 E 对话',npc:'zzj'}
  if(j===2)return {how:'砍暖木×3（已有 '+(s.bag.wood||0)+'/3）→ 靠近言初按 E 交付',npc:'carpenter'}
  if(j===3){
   const hasDish=Object.keys(s.bag).some(k=>I[k]?.cat==='dish'&&s.bag[k]>0)
   return {how:hasDish?'靠近 ZZJ 按 E 选择「分享料理」':'先去城堡厨房按 E 做一道菜，再拿给 ZZJ',npc:hasDish?'zzj':''}
  }
  if(j>=4&&j<=7){
   if(L.stamps.includes(j-4))return {how:'进城堡东翼书房，靠近电脑终端按 E 录入印记',npc:''}
   if(here()===j-4)return {how:'靠近中央石碑按 E，再按线索顺序敲响三色铃塔',npc:''}
   return {how:'到晨曦码头找船长奥文按 E 选择「出航」',npc:'captain'}
  }
  if(j===8)return {how:'ZZJ 好感需达 30（当前 '+(L.people.zzj?.aff||0)+'）→ 找他按 E 校准',npc:'zzj'}
  if(j===9)return {how:'点亮 6 盏星灯（当前 '+s.litCount+'/6），次日夜晚找 ZZJ 按 E',npc:'zzj'}
  if(j===10)return {how:'走到红信箱前按 E 写下并寄出回信',npc:''}
  if(j===11)return {how:'进书房靠近 ZZJ 按 E 听他读回信',npc:'zzj'}
  return {how:'靠近目标按 E 互动',npc:''}
 }
 function buildQuestTasks(){
  const tasks=[]
  if(santaGroup.visible&&L.santaGiftDay!==s.day){
   const h='靠近圣诞树旁的圣诞老人按 E 领午夜礼物'
   tasks.push({cls:'santa',text:'🎅 圣诞老人就在树下！',sub:h,tag:'寻路',fn:()=>route(santa.x,santa.z,'圣诞老人',h,'santa')})
  }
  const g=goal()
  if(g){
   const sh=storyHow()
   const tx=sh.npc&&byId(sh.npc)?byId(sh.npc).x:g[2],tz=sh.npc&&byId(sh.npc)?byId(sh.npc).z:g[3]
   tasks.push({cls:'main',text:'主线：'+g[0],sub:sh.how,tag:'引路',fn:()=>route(tx,tz,g[0],sh.how,sh.npc)})
  }
  const chReady=chapters[s.chapterIdx]?.steps.every(a=>a.cur(s)>=a.target)
  if(chReady)tasks.push({cls:'main',text:'经营章节已完成！',sub:'点这里打开旅程直接领取丰厚奖励',tag:'领取',fn:()=>journal('isle')})
  const activeSq=town.listSideQuests().find(q=>town.sqStatus(q.id)===1)
  if(activeSq){
   const miss=Object.entries(activeSq.req).find(([k,n])=>(s.bag[k]||0)<n)
   const npc=byId(activeSq.npc)
   const sub=miss?('还差 '+I[miss[0]].name+'（'+(s.bag[miss[0]]||0)+'/'+miss[1]+' · '+(itemSource[miss[0]]||'探索收集')+'）'):('材料已齐！靠近 '+label(npc.name)+' 按 E 交付完成')
   tasks.push({cls:'',text:'★ '+activeSq.title,sub,tag:miss?'查看':'交付',fn:()=>npc?route(npc.x,npc.z,npc.name,sub,npc.id):journal('side')})
  }
  const gst=activeGuest()
  if(gst&&!L.visitor.done&&tasks.length<4){
   const h='靠近 '+label(gst.name)+' 按 E 聊天或接待'
   tasks.push({cls:'',text:'✨ 稀客：'+label(gst.name),sub:h,tag:'拜访',fn:()=>route(gst.x,gst.z,gst.name,h,gst.id)})
  }
  if(festive()&&!L.daily.tree&&tasks.length<4){
   const h='走到圣诞树礼盒外侧，按 E 拆包裹'
   tasks.push({cls:'',text:'🎁 拆圣诞树下的礼物',sub:h,tag:'前往',fn:()=>route(3.1,27,'圣诞树下的包裹',h)})
  }
  if(!L.daily.chatzzj&&tasks.length<4){
   const zz=byId('zzj');if(zz){
    const h='靠近 ZZJ 按 E 聊聊今天或拉他一起逛街'
    tasks.push({cls:'',text:'💛 找 ZZJ 聊聊天',sub:h,tag:'找他',fn:()=>route(zz.x,zz.z,'ZZJ',h,'zzj')})
   }
  }
  if(bottleMesh.visible&&tasks.length<4){
   const h='走到发光漂流瓶旁按 E 拾取，再找 ZZJ 破译'
   tasks.push({cls:'',text:'🍾 沙滩上有发光漂流瓶',sub:h,tag:'去捡',fn:()=>route(bottleMesh.position.x,bottleMesh.position.z,'漂流瓶',h)})
  }
  if(hasIdlePending()&&tasks.length<4)tasks.push({cls:'',text:'🏡 庄园收益箱已满',sub:'点这里一键领取挂机金币与产出',tag:'领取',fn:()=>openEstateHub('idle')})
  if(tasks.length<2){
   const newSq=town.listSideQuests().find(q=>town.sqStatus(q.id)===0)
   if(newSq){const npc=byId(newSq.npc);if(npc){const h='靠近 '+label(npc.name)+' 按 E 接取支线委托';tasks.push({cls:'',text:'💬 '+label(npc.name)+' 有事找你',sub:h,tag:'聊聊',fn:()=>route(npc.x,npc.z,npc.name,h,npc.id)})}}
   else tasks.push({cls:'',text:'🍳 去城堡厨房做道热菜',sub:'进城堡靠近灶台按 E 烹饪，送礼超加好感',tag:'厨房',fn:()=>route(-3.2,-41.8,'城堡厨房','靠近灶台按 E 开始做菜')})
  }
  return tasks.slice(0,4)
 }
 function renderQuestPanel(){
  const tasks=buildQuestTasks()
  const sig=tasks.map(t=>t.cls+':'+t.text+':'+(t.sub||'')).join('|')
  if(sig===lastQuestSig)return
  lastQuestSig=sig
  qList.replaceChildren()
  for(const t of tasks){
   const b=el(qList,'button','','qitem'+(t.cls?' '+t.cls:''))
   const row=el(b,'div','','qrow')
   el(row,'span',t.text);el(row,'span',t.tag,'qtag')
   if(t.sub)el(b,'div',t.sub,'qsub')
   b.onclick=t.fn
  }
 }

 const snap=el(document.body,'div','','photo5');snap.hidden=true
 btn(snap,'比心',()=>emote('heart'));btn(snap,'拍下照片',()=>{renderer.render(scene,cam);const a=document.createElement('a');a.href=renderer.domElement.toDataURL('image/png');a.download='扬扬的海岛-'+Date.now()+'.png';a.click();L.photos=(L.photos||0)+1;save()});btn(snap,'退出',()=>photoMode(false))
 function photoMode(value){photo=value;snap.hidden=!value;document.body.classList.toggle('shot',value)}

 function hud(){
  if(!started)return
  const wantLantern=lanternDesired()
  if(p.setLanternWanted)p.setLanternWanted(wantLantern)
  if(lanternBtn)lanternBtn.textContent=wantLantern?'收灯':'提灯'
  const show=s.mode==='play';watch.hud(show);nav.hidden=dock.hidden=!show;vit.hidden=!show;extra.hidden=!detail;questBox.hidden=!show||detail
  if(show&&!detail)renderQuestPanel()
  line1.textContent=seasons[season()]+' '+(1+(s.day-L.seasonStart)%7)+'　'+clock()+'　'+weather()+' '+temp()+'°　·　'+s.coins+' 金'
  estateBtn.textContent=hasIdlePending()?'庄园 ●':'庄园'
  bar.style.width=s.energy+'%';bar.style.background=s.energy<20?'#ffc780':'#9bffda'
  if(detail)slots.forEach(f=>f())
  const ft=FORTUNES.find(f=>f.id===L.fortune),gst=activeGuest()
  summary.textContent=[
   ft?'运势 · '+ft.name:'',
   gst?'今日来客 · '+gst.name:'',
   santaGroup.visible?'🎅 圣诞老人正在圣诞树旁':'',
   zzjFollowing()?'♡ ZZJ 同行中 · 剩 '+Math.max(1,Math.ceil((L.zzjFollowUntil-now())/60))+' 时':'',
   L.tonic>5?'暖身抗寒 · 剩 '+fmtDur(L.tonic):'',
   s.activeBuff?(s.activeBuff.name+' · 剩 '+fmtDur(s.activeBuff.timer)):'',
   rented()?'灵狐租期 · 剩 '+Math.max(1,Math.ceil((L.lease-now())/60))+' 时':''
  ].filter(Boolean).join('\n')
  extra.firstChild.textContent=L.wrap?(L.furCoat?'脱下雪绒披风':'脱下冬披风'):(L.furCoat?'穿上雪绒披风':'穿上冬披风')
  const ready=chapters[s.chapterIdx]?.steps.every(a=>a.cur(s)>=a.target)
  waypoint.textContent=saveFailed?'存档失败 · 请导出':L.watch.hp<35?'受伤了 · 用药或休息':sick()?'生病了 · 喝药或泡温泉':L.cold>62?'很冷 · 暖茶/暖炉/拥抱':s.hunger<20?'肚子饿了 · 打开行囊':ready?'经营奖励待领':s.guideTimer>0&&s.guideTarget?'◇　'+s.guideTarget.name+'　'+Math.round(distance(s.guideTarget))+' m':goal()?'✧　'+goal()[0]:'✧　自由探索'
  const nearGuide=show&&s.guideTimer>0&&s.guideTarget&&distance(s.guideTarget)<5.5
  hint.textContent=prepItem?'加工中　'+Math.ceil(prepItem.t)+' 秒':nearGuide?'✨ 已到达【'+s.guideTarget.name+'】· '+(s.guideTarget.how||'靠近按 E 或点击下方提示互动'):elapsed<7&&show?'WASD 移动 · E 或点击提示互动 · L 收放灯笼':''
 }
 function key(k){
  if(sunriseSeq)return true
  if(s.mode==='dialog'){if(['Escape','KeyE','Space'].includes(k))bye();return true}
  if(['preparing'].includes(s.mode))return true
  if(s.mode==='cooking_3d'&&k==='Escape'){burn();return true}
  if(s.mode!=='play')return false
  if(!photo&&watch.key(k))return true
  if(photo&&['Escape','KeyP'].includes(k)){photoMode(false);return true}
  if(rest&&['KeyE','Space','Escape'].includes(k)){rise();return true}
  const f={Escape:menu,KeyH:actions,KeyL:toggleLantern,KeyP:()=>photoMode(true),KeyJ:()=>journal('story'),KeyT:settings,KeyG:()=>{const g=goal();if(g){const sh=storyHow();route(g[2],g[3],g[0],sh.how,sh.npc)}},F2:saves}[k]
  if(f){f();return true}
  if(['KeyC','KeyF'].includes(k))rise()
  return false
 }
 let ready=false
 function rendered(){
  if(ready)return;ready=true
  const b=$('btn-start');b.textContent='登 岛　 →';b.disabled=false
  document.querySelector('.cover footer').textContent='第 '+s.day+' 天　·　'+clock()+'　'+IsleSave.notice
 }
 function start(){
  if(started)return;started=true;IsleSave.enable();watch.resume();renderer.shadowMap.enabled=L.shadow
  if(w.setKitchenLevel)w.setKitchenLevel(L.upgrades.kitchen)
  if(!L.music&&!A.muted)A.toggleMute()
  syncIdleIncome(true)
  if(!L.stage&&here()===-1){guide({x:-2.77,z:25.45,name:'红信箱'});toast('红信箱里有一封给扬扬的信，点左侧任务栏可直接引路')}
  else if(activeGuest()){toast('今日有稀客登岛：'+activeGuest().name+'，点左侧任务栏可引路')}
  if(IsleSave.notice)toast(IsleSave.notice)
  save()
 }
 function getSolidActors(){
  const out=watch.getCombatActors?watch.getCombatActors():[]
  const g=activeGuest();if(g&&g.group?.visible)out.push(g)
  if(santaGroup.visible)out.push(santa)
  return out
 }
 return {
  snapshot,rendered,watch,town,safeBag,reserve,settle,start,pose,step,light,hud,key,scan,prompt,talk,people,tidy,prep,beginCook,cooked,heat,serve,duration,canMove,inside,camera,pace,chart,ferry,settings,bag,pet,rise,sleep,mouth,firework,rented,openSleepMenu,
  openEstateHub,renderChefLab,renderDishCounter,getUpgrade,getChefLevel,hasUnlockedRecipe,getSolidActors,
  get weather(){return weather()},
  get fortune(){return L.fortune},
  consumeSeasoned(id){if(L.seasonedDishes[id]>0){L.seasonedDishes[id]--;return true}return false},
  set saveFailed(v){saveFailed=v}
 }
}
