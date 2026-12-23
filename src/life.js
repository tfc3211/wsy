window.winterLife=function(ctx){
 'use strict'
 const {state:s,world:w,scene,camera:cam,renderer,princess:p,villagers,pets,keys,ITEMS:I,COOK_RECIPES,STORY_CHAPTERS:chapters,AUDIO:A,MODELS:M,hemiLight:hemi,sunLight:sun,ambientLight:ambient,fillLight:fill,cookLive:c,elCookQteHud:qte,elCookNeedle:needle,elCookQteZone:zone,elBtnClaimChapter:claim,openModal:modal,closeModal:close,openKitchenModal,openRegionMapModal:map,openHandbookModal:book,openTailorDock,openBuildDock,openPetShopModal,service,deliverVillagerOrder:deliver,eatItemIn3D:eat,triggerQuestGuide:guide,toggleFoxMount:ride,triggerJump,triggerPetalDash,addItem:add,addXp:xp,getHour:hour,isNightTime:night,saveProgress:save,updateLitCount,showToast:toast,spawnBurst:burst,spawnShockwave:ring,launchFirework:fire,spawnSkyLantern:sky}=ctx
 const {sin,cos,abs,hypot,min,max,floor,PI}=Math,T=THREE,$=x=>document.getElementById(x),clamp=x=>max(0,min(100,x)),V=VOYAGE,here=()=>V.index(s.px,s.pz)
 const label=x=>x.split('·').at(-1).trim(), clock=()=>[floor(hour()),floor(s.clockMinutes%60)].map(x=>String(x).padStart(2,'0')).join(':')
 const L=Object.assign({health:96,cold:0,wrap:true,voice:true,light:1,shadow:true,stage:0,storyDay:s.day,people:{},flags:{},daily:{},seasonStart:s.day,weather:'晴',next:60,history:[],visits:[],stamps:[],mail:[],lease:0,tonic:0,seed:Math.random(),music:true},s.winter?.L)
 const seasons=['冬','春','夏','秋'],season=()=>floor((s.day-L.seasonStart)/7)%4,festive=()=>season()===0
 const data=[
 ['resin','雪松脂',19,'雪谷的松脂，能封住船板缝隙。'],['bloom','樱瓣',16,'沿着樱雨原的环路拾取。'],['shell','彩贝',22,'珊瑚湾的贝壳，放在耳边还能听见潮声。'],['maple','枫糖',24,'琥珀森的甜味，适合做冬日点心。'],
 ['potion','草本药水',12,'恢复 36 生命、42 健康，驱散寒意。'],['tea','热姜茶',9,'驱寒，接下来 90 秒内保暖。'],['bun','肉桂面包',6,'恢复 32 点饱食、18 点精力。'],['rocket','星屑烟花',4,'在露天按 Z 燃放。'],['ashes','焦屑',1,'两份焦屑可以在工坊换成种子。'],['cookie','圣诞星饼',58,'枫糖、鸡蛋与面粉烤成。ZZJ 很喜欢。'],['perfume','春日香水',78,'送给岛民，或在港口出售。'],['salve','松脂暖膏',34,'驱寒 180 秒并恢复 20 点健康。']]
 for(const [id,name,sell,useText]of data)I[id]={name,sell,useText,icon:'✧',cat:['bun','tea','potion','salve'].includes(id)?'supply':id==='cookie'?'dish':'mat'}
 Object.assign(I.cookie,{hunger:42,energy:30,mood:28,buffName:'暖胃',color:0xd99154})
 COOK_RECIPES.push({id:'cookie',station:'bake',req:{maple:1,egg:1},autoFlour:1,logicDesc:'烤到边缘泛金',tossModels:['flour','egg']})
 if(!s.winter)for(const [id,n] of Object.entries({tea:2,bun:2,potion:1,rocket:3,egg:2}))add(id,n)
 Object.assign(s,{jumps:0,flip:0,landing:0,sprinting:false,camDist:7.1})
 const places=V.build(ctx,interact),byId=id=>villagers.find(x=>x.id===id)
 const rig=p.rig
 const records=[
 [w.farmPlots,'cropType stage growTimer watered'],[w.lanterns,'lit oil'],[w.appleTrees,'hasApples regrowTimer'],[w.woodNodes,'hp respawn'],[w.oreNodes,'hp respawn'],[w.pearlNodes,'ready respawn'],[w.nightMushrooms,'pickedToday'],[[w.chickenCoop],'eggReady timer fed'],[[w.dairyBarn],'milkReady timer fed'],[w.collectibles,'collected respawnTimer']]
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
 let started=false,elapsed=0,autosave=0,flow=null,active=null,rest=null,food=null,foodTime=0,exhausted=false,photo=false,trail=0,detail=false,touchRun=false,jigsaw=[],lastCook='',intro=0,weatherMix=0,quiet=false,previous=0
 let saveFailed=false
 const now=()=>s.day*1440+s.clockMinutes,rented=()=>now()<L.lease
 const sick=()=>L.health<45, inside=()=>abs(s.px)<20.1&&s.pz<-35.48&&s.pz>-47.8
 const distance=o=>hypot(s.px-o.x,s.pz-o.z)
 const trigger=()=>{if(started)save()}
 window.addEventListener('pagehide',trigger)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();trigger();speechStop()}})
 const day=()=>{if(L.daily.day!==s.day){L.daily={day:s.day};L.next=35;L.event=null}}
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
 function bag(tab='all'){
  const tabs=[['all','全部'],['supply','补给'],['dish','料理'],['crop','农产'],['fish','鱼获'],['mat','材料'],['seed','种子']].map(([id,label])=>({id,label}))
  modal('行囊　·　'+s.coins+' 金',tabs,tab,(body,cat)=>{
    const pane=el(body,'div','','split5'),list=el(pane,'div','','list5'),info=el(pane,'article','选中物品，查看用途。')
    for(const [id,n]of Object.entries(s.bag)){
      let it=I[id];if(n<1||!it||cat!=='all'&&it.cat!==cat)continue
      const entry=btn(list,'',()=>{
       list.querySelector('.sel')?.classList.remove('sel');entry.classList.add('sel')
       info.replaceChildren();art(info,id,'preview6');el(info,'small',({dish:'料理',crop:'作物',seed:'种子',supply:'补给',mat:'材料',fish:'鱼获'})[it.cat]+'　/　'+it.sell+' 金')
       el(info,'h2',it.name);el(info,'p',clean(it.useText||''));if(it.buffName)el(info,'p',it.buffName)
       const bonuses=[['bun'===id?32:it.hunger,'bun','饱食'],['bun'===id?18:it.energy,'energy','精力'],[it.mood,'mood','心情']].filter(b=>b[0])
       if(bonuses.length){const div=el(info,'div','','perks6');for(const [value,key,nm] of bonuses){const item=el(div,'span','');art(item,key);el(item,'small',nm+' +'+value)}}
       if((it.hunger||it.energy||it.cat==='supply')&&!['egg','pumpkin','night_shroom','lotus'].includes(id))btn(info,it.cat==='supply'?'使用':'品尝',()=>{close();if(it.cat==='supply')useSupply(id);else eat(id)},'gold')
       if(id==='fish_jelly')btn(info,'制成两瓶灯油',()=>{s.bag[id]--;s.flasks+=2;save();bag(cat)})
       if(id==='rocket')btn(info,'点燃烟花',()=>{close();if(firework())fire(s.px,s.py+1,s.pz)})
      })
      art(entry,id);el(entry,'span',it.name);el(entry,'b','× '+n)
    }
    if(list.firstChild)list.firstChild.click();else info.textContent='还没有收集到这一类物品。'
  })
 }
 function useSupply(id){
  if(!s.bag[id])return
  if(s.mounted)ride(false)
  s.bag[id]--
  if(id==='bun'){s.hunger=clamp(s.hunger+32);s.energy=clamp(s.energy+18)}
  else{L.health=clamp(L.health+(id==='potion'?42:id==='salve'?20:4));L.cold=0;L.tonic=max(L.tonic,id==='salve'?180:id==='tea'?90:15)}
  watch.heal(id==='potion'?36:id==='salve'?18:4);mouth(id);A.playBell();save()
 }
 function firework(){if(inside()||!s.bag.rocket){toast(inside()?'到室外再放吧':'烟花用完了');return false}s.bag.rocket--;save();return true}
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
   return part
 }
 function journal(){
  modal('旅程',[{id:'story',label:'冬日来信'},{id:'isle',label:'岛屿经营'},{id:'friends',label:'通讯录'},{id:'notes',label:'纪念册'}],'story',(body,t)=>{
    const d=el(body,'div','','paper')
    if(t==='story'){
     const g=goal();el(d,'small','印记　'+L.stamps.length+' / 4　　　来信　'+L.history.length+' / '+story.length)
     el(d,'h2',g?g[0]:'这一封信，终于送到了。')
     if(g){el(d,'p',g[1]);btn(d,'循光前往',()=>route(g[2],g[3],g[0]),'gold')}
     if(L.event?.kind&&!L.event.done)btn(d,'寻找线索',findEvent)
     if(L.event?.id&&!L.event.done)btn(d,'带我去帮忙',()=>{const v=byId(L.event.id);route(v.x,v.z,v.name)})
     if(L.event)el(d,'p',(L.event.done?'已完成　·　':'今日小事　·　')+L.event.text)
     if(L.history.length)el(d,'p','已经走过　'+L.history.join('　/　'))
    }else if(t==='isle'){
     const ch=chapters[s.chapterIdx];el(d,'h2',ch?.title||'领主日常')
     if(ch){for(const a of ch.steps)btn(d,a.label+'　'+min(a.target,a.cur(s))+' / '+a.target,()=>route(a.guide.x,a.guide.z,a.guide.name),'row5')
       if(ch.steps.every(a=>a.cur(s)>=a.target))btn(d,'领取奖励',()=>{claim.click();journal()},'gold')}
     btn(d,'查阅图鉴',()=>book('ach'))
    }else if(t==='friends'){
     btn(d,'分区岛民册　·　收集纪念物',town.index,'gold')
     for(const v of villagers.filter(v=>town.available(v)&&L.people[v.id].met)){const f=L.people[v.id];btn(d,v.name+'　♡ '+f.aff+'　'+(v.order&&f.met?'想要 '+I[v.order.itemId].name:''),()=>route(v.x,v.z,v.name),'row5',!s.regions[v.region])}
    }else{
     el(d,'p','去过的地方　'+L.visits.map(k=>V.islands[k][0]).join('、'))
     el(d,'p','完美料理　'+(L.perfect||0)+' 次　　　合影　'+(L.photos||0)+' 张')
     for(const text of L.mail)el(d,'p',text)
     if(!L.mail.length)el(d,'p','第一封信还躺在邮筒里。')
    }
  })
 }
 function route(x,z,name){
  close()
  if(V.index(x,z)!==here())return ferry()
  if(inside()&&abs(x)>8&&abs(s.px-x)>7){z=-40.55;x=Math.sign(x)*8.2;name='穿过侧门'}
  guide({x,z,name});s.guideTimer=35
 }
 const voices=IsleVoices(A)
 function speechStop(){voices.stop()}
 function speak(v,line,mode){if(L.voice)voices.chirp(v,line,mode)}
 const watch=IsleWatch(ctx,{L,btn,el,speak,panel,modal,close,save,xp,add,toast,inside,here,travel,rise,ride,burst,ring,town,route,rest:()=>rest,food:()=>foodTime,photo:()=>photo,race:()=>race})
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
 function aff(v,n){const f=L.people[v.id];f.aff=clamp(f.aff+n);v.hopTimer=.7;save()}
 const greetings={
  steward:['花园里的长椅刚擦过。要不要坐会儿？','雾大的夜里，水手只看得见岸上的灯。'],
  carpenter:['敲两下。听见没？这块木头里面是空的。','门口的木屑还没扫，走慢点。'],
  pet_keeper:['糖糖今天把我的围巾偷去垫窝了。','小家伙们睡啦，咱们轻一点。'],
  captain:['早班船还有个靠窗的位置，去吗？','我把船靠得近了些，夜里上船当心。'],
  agronomist:['你闻闻，刚翻过的泥土有点甜。','月光底下，稻子也在长。'],
  curator:['那条小鱼一看见你，就游到玻璃边上了。','闭馆后，水母才慢慢亮起来。'],
  keeper:['别急着爬塔，听一会儿海。','又一艘船进港了，灯没白点。'],
  post:['信封有点皱。我可没偷看。','最后一班邮船已经走了。'],
  doc:['让我看看你的手，是不是冻凉了？','早些睡吧，明早我还在这儿。'],
  baker:['有一盘面包刚出炉，边上最脆。','炉子熄了，明早给你留一个。'],
  zzj:['等一下，这行写完。好啦，今天去哪儿玩了？','扬扬，你来得刚好。我给你留了盏灯。']}
 function talk(v){
   const f=L.people[v.id],id=v.id,zz=id==='zzj',options=[],option=(...a)=>options.push(a)
   if(f.met!==s.day){f.met=s.day;aff(v,3)}
   let line=greetings[id]?.[night()?1:0]||'三座铃塔，一座在西，一座在北，还有一座在东。'
   if(v.town!=null)line=town.greet(v,options)
   if(f.upset){line='我的帽子还歪着呢。';option('帮忙扶正，认真道歉',()=>{const n=min(2,f.upset);f.upset=0;aff(v,n);say(v,'好啦，下回用手拍肩膀就行。')})}
   if(id==='town0_0')option('南岸守备所',()=>watch.roster())
   if(id==='town0_1')option('强化锤子',()=>watch.roster('sea'))
   if(v.isle!=null){const k=v.isle;line=['松脂要趁雪还松软的时候捡。','花瓣落地之前，铃声会把它托住。','潮水倒退的时候，记得也把颜色倒过来。','风吹过磨坊时，你会听见最轻的那声。'][k];option('挑战环岛赛',beginRace);option('问铃声',()=>say(v,'按这个顺序去敲。'+clues[k].map(i=>colors[i]).join('、')+'。蓝在西，橙在北，紫在东。'))}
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
     option('坐一会儿',()=>{sit({x:16.48,z:-41.82,data:{lift:.4,yaw:PI},type:'seat'});if(!L.daily.company){L.daily.company=true;aff(v,4)};speak(v,'就这样陪我一会儿吧。')})
     if(f.aff>=15)option('合影',()=>{s.px=14.94;s.pz=-41.56;s.py=4.24;s.camYaw=0;s.camDist=4.6;s.yaw=0;v.photo=8;emote('heart');photoMode(true)})
   }
   if(id==='carpenter'&&L.stage===2){line='收信机的底座？给我三块暖木，我帮你榫起来。';option('交出暖木 ×3',()=>{s.bag.wood-=3;advance();say(v,'木架我给他送去。你顺便做点吃的吧，他又没顾上吃饭。')},(s.bag.wood||0)<3)}
   const req=L.event
   if(req?.id===id&&!req.done){
    line=req.text.split('　')[0]+'。你方便搭把手吗？'
    for(const k of [req.a,req.b])option('送上'+I[k].name,()=>{
      if(!s.bag[k]||req.done)return
      s.bag[k]--;req.done=true;s.coins+=28;aff(v,5);add('bun',1);save()
      p.triggerAction('bow',.8);burst(v.x,v.y+1,v.z,0x83e8c3,14,.87,true);say(v,'赶上了！这块面包留给你路上吃。');toast('28 金 · 面包 ×1 · 好感 +5')
    },!s.bag[k])
   }
   if(id==='captain')option('出航',ferry)
   if(id==='pet_keeper'&&!s.ownedPets.includes('fox')&&!rented())option('租灵狐 · 25 金',()=>{s.coins-=25;L.lease=now()+360;ride(true);save();toast('租期六个游戏小时')},s.coins<25)
   const task={steward:'招募',carpenter:'扩建',pet_shop:'领养',dock_trader:'交易',agronomist:'买种子',curator:'水族馆',lighthouse_keeper:'灯塔'}[v.role]
   if(task)option(task,()=>service(v))
   if(id==='post')option('看信件',mail)
   if(id==='doc'&&(sick()||L.watch.hp<72))option('包扎和看诊 · 12 金',()=>{s.coins-=12;L.health=clamp(L.health+48);L.cold=0;watch.heal(42);save();say(v,'纱布包好了。今天早点休息。')},s.coins<12)
   if(id==='doc'||id==='baker')option('买补给',()=>shop(id),id==='baker'&&night())
   if(zz||v.town!=null||v.isle!=null||id==='pet_keeper')option('送礼',()=>gifts(v),!!L.daily['gift'+id])
   if(v.order&&!zz&&(v.town==null||L.keepsakes[v.id])&&!L.daily['order'+id])option('心愿 · '+I[v.order.itemId].name,()=>{if(deliver(v)){L.daily['order'+id]=true;aff(v,6)}},!s.bag[v.order.itemId])
   option('聊聊',()=>chat(v));say(v,line,options)
 }
 function chat(v){
   const f=L.people[v.id],zz=v.id==='zzj',a=zz?[
   ['今晚想吃什么？','番茄炒蛋','你还记得我喜欢吃这个啊。','一起去海边吃','走，今天的程序就让它自己跑。'],
   ['我给你写了个小程序。猜猜点一下会怎样？','下雪？','对了一半。还有一颗星会落在你手心。','又报错了？','这次真的没有，我试过三遍了。'],
   ['刚才我把我们的合照设成了壁纸。','哪一张？','你转过头，头发被风吹乱的那张。','给我看看','你坐近一点。'],
   ['我有时候会想，岛外的海有多大。','下次一起去','好。我负责看航线，你负责看风景。','我喜欢家里','那我把桌子搬到窗边，咱们在家里看海。']
   ]:[['你更喜欢什么时候的岛？','清晨','那就去栈桥，第一艘船会带来海鸟。','星夜','听说夜里有蘑菇会发亮。'],['风一大，我就想起第一次来这里。','后来呢？','我把行李丢在了船上，却在这儿安了家。','再去看看吧','等忙完手头这点事，我就去码头。']]
   const m=a[f.lines++%a.length]
   const answer=i=>{if(!L.daily['chat'+v.id]){L.daily['chat'+v.id]=true;aff(v,i===1?4:3)}s.mood=clamp(s.mood+4);say(v,m[i+1])}
   say(v,m[0],[[m[1],()=>answer(1)],[m[3],()=>answer(3)]])
 }
 function gifts(v){panel('挑一件礼物',d=>{
   const fav=v.id==='zzj'?['cookie','dish_apple_pie','dish_tomato_egg']:['perfume','tulip','berry']
   el(d,'p','每天可以送一次。'+label(v.name)+'喜欢'+I[fav[0]].name+'。')
   for(const k of Object.keys(s.bag))if(s.bag[k]&&I[k]&&['crop','dish','supply'].includes(I[k].cat)||k==='perfume'&&s.bag[k])btn(d,I[k].name+'　×'+s.bag[k],()=>{close();s.bag[k]--;L.daily['gift'+v.id]=true;aff(v,fav.includes(k)?10:4);say(v,fav.includes(k)?'你怎么知道我正想要这个？谢谢你。':'我会好好收下的。')})
  })}
 function shop(id){panel('今日补给　·　'+s.coins+' 金',d=>{
   for(const [k,n]of Object.entries(id==='doc'?{potion:24,tea:15,salve:46}:{bun:15,egg:25,milk:32,rocket:10})){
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
  panel('工坊　·　配方',d=>{
   for(const [k,n,req]of [['potion',1,{herb:2,milk:1}],['perfume',1,{bloom:3,shell:1}],['salve',2,{resin:2,herb:1}],['rocket',3,{wood:2,crystal:1}],['seed_tomato',2,{ashes:2}],['tea',2,{herb:1,maple:1}]]){
    const pairs=Object.entries(req)
    btn(d,I[k].name+' ×'+n+'　　 '+pairs.map(([j,q])=>I[j].name+' ×'+q).join('，'),()=>{pairs.forEach(([j,q])=>s.bag[j]-=q);add(k,n);A.playChop();save();work()},'row5',pairs.some(([j,q])=>!(s.bag[j]>=q)))
   }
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
   }else panel('ZZJ 的电脑',d=>{el(d,'p',L.stamps.length+' / 4 枚印记　·　'+(goal()?.[1]||'已收信'));btn(d,'航线',ferry);btn(d,'存档管理',saves);btn(d,'看旧信',journal)})
   return
  }
  if(t==='boat')return ferry()
  if(t==='gather'){
   if(L.daily[key])return
   L.daily[key]=true;o.node.visible=false;add(id,1);A.playCoin();p.triggerAction('bow',.65);toast(I[id].name+'　+1')
   if(L.event?.target===id&&!L.event.done){L.event.done=true;s.coins+=45;toast('采集委托完成　+45 金')}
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
   const k=here();if(k>=0&&!L.visits.includes(k))L.visits.push(k)
   $('fade5').textContent=name;$('fade5').hidden=false;clearTimeout(flow);flow=setTimeout(()=>$('fade5').hidden=true,1350)
   A.playBell();save()
 }
 function ferry(){
   if(watch.wet)return toast('先回到岸边吧')
   if(watch.fighting)return toast('南岸响起警钟，渡船暂时停航')
   panel('群岛航线　·　'+s.coins+' 金',d=>{
    el(d,'p','离岛船票 8 金，返航免费。每次航行约半小时。')
    for(let k=-1;k<4;k++){
     const [name,x,z]=V.islands[k]||['返回晨曦港',12,15.8]
     btn(d,name+(L.stamps.includes(k)?'　✧':'')+(here()===k?'　·　所在位置':''),()=>{
      if(k>=0)s.coins-=8;s.clockMinutes+=30;if(s.clockMinutes>=1440){s.day++;s.clockMinutes-=1440;day()}
      travel(x,z+(k>=0?30:0),name)
     },'row5',here()===k||k>=0&&s.coins<8)
    }
   })
 }
 // A terrain chart is sampled from the same walkable surface as player collision.
 function atlas(d){
   const k=here(),land=k<0?['家园',0,0]:V.islands[k],X=land[1],Z=land[2]
   const fold=el(d,'div','','cartography'),canvas=el(fold,'canvas','')
   canvas.width=canvas.height=360
   const pen=canvas.getContext('2d'),side=el(fold,'section','','sites')
   const pts=k<0?[['城堡',0,-32],['书房',14,-41.7],['工坊',-14,-41.2],['药师',3,-30],['营火',-4,-22],['船长',14,16],['灵狐',5,22],['邮筒',-3,25],['南岸',-1,37],['菜园',-5,32],['钓点',24,14]]:[['渡口',X,Z+32],['圆环',X,Z],['蓝铃',X-19,Z],['橙铃',X,Z-19],['紫铃',X+19,Z],['营火',X-8,Z+11],[[ '温泉','樱廊','珊瑚礁','磨坊'][k],X+9,Z-5]]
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
    const a=u(x),b=v(z);pen.fillStyle='#152f40';pen.beginPath();pen.arc(a,b,9,0,PI*2);pen.fill();pen.fillStyle='#ffe1a1';pen.fillText(i+1,a,b+1)
    btn(side,(i+1)+'  '+name,()=>route(x,z,name))
   })
   pen.fillStyle='#fff0b6';pen.fillText('北',330,24)
   pen.save();pen.translate(u(s.px),v(s.pz));pen.rotate(s.yaw+PI);pen.strokeStyle='#fff';pen.fillStyle='#eb5558';pen.lineWidth=2;pen.beginPath();pen.moveTo(0,-11);pen.lineTo(7,8);pen.lineTo(0,5);pen.lineTo(-7,8);pen.closePath();pen.fill();pen.stroke();pen.restore()
 }
 const compass=el($('hud'),'div','','compass5')
 function orient(){
   const o=s.guideTarget
   compass.hidden=watch.fighting||!(o&&s.guideTimer>0&&s.mode==='play')
   if(compass.hidden)return
   const dx=o.x-s.px,dz=o.z-s.pz,turn=Math.atan2(dx,-dz)+s.camYaw
   compass.textContent='➤';compass.style.transform='rotate('+(turn-PI*.5)+'rad)'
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
    if(bonus){s.coins+=65;xp(26);add(V.islands[k][4],2)}
    toast('完赛 '+result+' 秒　最佳 '+L.best[k]+' 秒'+(bonus?'　+65 金':''));race=null;save()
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
   atlas(d);if(watch.wet)return;if(watch.fighting){el(d,'p','南岸响起了警钟，快去守住金箱。');return}btn(d,'渡船 · 四季群岛',ferry,'gold')
   btn(d,'城堡门前',()=>travel(0,-31,'星灯城堡'))
   btn(d,'邮筒',()=>travel(-1,26,'南岸'))
   btn(d,'找岛民',journal)
 }
 function scan(check){
   inspectEvent(check)
   for(const o of places.points){
     if(o.type==='gift'&&!festive()||o.type==='gather'&&L.daily[o.data.key])continue
     const n=distance(o)
     if(n<(o.data.radius||2.04))check(n*.69,'winter',o,o.label)
   }
   for(const b of w.benches)check(distance(b),'winter',{use:()=>sit({...b,data:{yaw:b.group.rotation.y,lift:.4},type:'seat'})},'坐下')
 }
 function prompt({type:t,obj:o,label:l}){
   if(t==='coop'&&!o.eggReady||t==='barn'&&!o.milkReady)return 'E　'+(o.fed?'已喂食':'喂小麦')+' · '+Math.ceil(o.timer)+' 秒'
   const names={loom:'织造',wardrobe:'换装',bed:'睡觉',coop:'鸡舍',barn:'牛棚',aquarium:'水族馆',tavern:'酒馆',lighthouse:'灯塔',future_compass:'出航',firework_tube:'烟花',wood:'伐木',ore:'采矿',pearl:'拾贝',night_shroom:'采蘑菇',apple_tree:'摘苹果',fish_spot:'钓鱼',lantern:'点灯',region_gate:'修桥'}
   return 'E　'+(t==='npc'?label(o.name):t==='kitchen_station'?o.label:t==='pet'?label(o.name):names[t]||clean(l).replace('[E]','').split('（')[0].trim())
 }
 // A missed action loses one quality grade. Late or unattended food burns.
 const duration=r=>({fry:12,soup:20,bake:24})[r.station]
 let held={}
 function reserve(r){
   held={...r.req};if(r.autoFlour)held[s.bag.flour?'flour':'wheat']=1
   if(r.autoButter)held[s.bag.butter?'butter':'milk']=1
 }
 function settle(){held={}}
 function safeBag(out){
   if(prepItem)out[prepItem.inId]=(out[prepItem.inId]||0)+1
   for(const [id,n] of Object.entries(held))out[id]=(out[id]||0)+n
 }
 function beginCook(r){Object.assign(c,{hits:0,miss:0,round:0,next:0,length:duration(r),perfect:false,needlePos:0});zone.textContent='最佳';$('cook-qte-btn').disabled=false}
 function burn(){
  if(!c.active)return
  settle();c.active=false;c.phase='done';qte.classList.add('hidden');s.mode='play';p.setPoseMode('stand');add('ashes',1);s.mood=clamp(s.mood-7);toast('糊锅了　·　焦屑可在西翼回收');save()
 }
 function heat(){
   const r=c.timer/c.length
   if(r>=1){burn();return}
   const a=floor(r*3),u=(r*3-a)*100
   if(a>c.round){if(c.next<=c.round)c.miss++;c.round=a}
   c.needlePos=u;needle.style.left=u+'%'
   const word={fry:['翻炒','翻面','起锅'],soup:['撇沫','搅拌','盛汤'],bake:['入炉','转盘','出炉']}[c.rec.station][a]
   $('cook-qte-title').textContent=I[c.rec.id].name+'　'+(a+1)+'/3　余 '+Math.ceil(c.length-c.timer)+' 秒'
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
 function cooked(perfect){if(perfect)L.perfect=(L.perfect||0)+1;save()}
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
 function canMove(n){return !watch.wet&&!rest&&!sick()&&s.energy>=n&&!foodTime}
 function pace(dt){
  if(watch.wet)return 2.3
  if(s.energy<1)exhausted=true
  if(s.energy>20)exhausted=false
  const run=(keys.has('ShiftLeft')||keys.has('ShiftRight')||touchRun)&&!sick()&&!exhausted&&s.hunger>4&&!foodTime&&s.mode==='play'
  s.sprinting=!!run;if(run)s.energy=clamp(s.energy-dt*(s.mounted?3:8.4))
  return sick()?2.2:run?7.85:s.hunger<5?2.8:4.36
 }
 const cape=new T.Group();rig.bodyPivot.add(cape);cape.position.set(0,.91,-.21)
 const fabric=new T.Mesh(new T.CylinderGeometry(.26,.43,.75,18,1,true,PI-.99,1.98),new T.MeshStandardMaterial({color:0xa82747,side:T.DoubleSide}))
 fabric.position.set(0,-.36,.113);cape.add(fabric)
 const scarf=new T.Mesh(new T.TorusGeometry(.289,.071,9,28),new T.MeshStandardMaterial({color:0xe34c58}));scarf.position.y=.95;scarf.rotation.x=PI/2;rig.bodyPivot.add(scarf)
 let act='',at=0
 function mouth(k){
  if(food)rig.rightArm.remove(food);food=M.createItemMesh3D(['tea','potion','salve'].includes(k)?'milk':k==='bun'?'pumpkin':k,.58)
  food.position.set(0,-.41,.08);rig.rightArm.add(food);foodTime=1.68;p.setHeldTool('none')
 }
 function emote(k){
  if(s.mode!=='play'||s.pyOff>0||watch.wet)return
  if(s.mounted)ride(false);rise();s.yaw=s.camYaw
  if(k==='sit')return sit({type:'mat',x:s.px,z:s.pz,data:{}})
  act=k;at=k==='twirl'?2.3:1.86;p.triggerAction(k,at)
  if(k==='heart'){burst(s.px,s.py+1.45,s.pz,0xff668c,15,.66,true);p.setExpression('delight')}
 }
 function pose(dt,t){
   const {bodyPivot:b,leftArm:a,rightArm:r,leftLeg:l,rightLeg:q,hairTails:tails,headGroup:head}=rig
   cape.visible=scarf.visible=L.wrap;cape.rotation.x=.21+.1*sin(t*4)+(s.sprinting?.77+.16*sin(t*16):s.speed*.22)
   if(s.sprinting&&!s.mounted){b.rotation.x=.275;a.rotation.x=-l.rotation.x*1.18;r.rotation.x=-q.rotation.x*1.15;l.rotation.x*=1.24;q.rotation.x*=1.24
     tails.forEach((h,i)=>h.rotation.x=.84+sin(t*15+i)*.22)
   }
   if(s.flip>0){s.flip=max(0,s.flip-dt);const angle=2*PI*(1-s.flip/.57);b.rotation.x=angle;b.position.y+=.8*(1-cos(angle));b.position.z=-.8*sin(angle);l.rotation.x=q.rotation.x=-.89}
   if(s.landing>0){s.landing=max(0,s.landing-dt);const m=sin(s.landing/.25*PI);b.position.y-=m*.165;b.rotation.x+=m*.46;l.rotation.x=q.rotation.x=-m*.68}
   if(rest){b.position.set(0,(rest.data.lift||0)-.254+.012*sin(t*2),0);b.rotation.x=-.085;l.rotation.x=q.rotation.x=-1.32;a.rotation.x=r.rotation.x=-.75;head.rotation.z=sin(t)*.065}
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
   for(const v of villagers){
    const g=v.group,zz=v.id==='zzj',d=distance(v),{arms,neck,legs}=g.userData.rig
    g.visible=town.available(v)&&d<49;if(!g.visible)continue
    const face=d<3.8,walk=!face&&!zz&&!night()&&!inside()&&L.weather!=='雨'
    if(!zz){
     const X=v.homeX+(walk?sin(hour()*2+v.phase)*1.5:0),Z=v.homeZ+(walk?cos(hour()*2+v.phase)*.85:0)
     const x=v.x+(X-v.x)*min(1,dt*2),z=v.z+(Z-v.z)*min(1,dt*2)
     if(!face&&(v.town==null?w.getWalkHeight(x,z)>.4:town.clear(x,z))){v.x=x;v.z=z;v.y=w.getWalkHeight(x,z)}
    }
    if(face&&!v.close)v.wave=1.4
    v.close=face;v.wave=max(0,(v.wave||0)-dt);v.photo=max(0,(v.photo||0)-dt);v.hopTimer=max(0,v.hopTimer-dt)
    const dir=v.photo?0:zz?PI:face?Math.atan2(s.px-v.x,s.pz-v.z):walk?Math.atan2(1.5*cos(hour()*2+v.phase),-.85*sin(hour()*2+v.phase)):v.homeRot
    g.rotation.y+=Math.atan2(sin(dir-g.rotation.y),cos(dir-g.rotation.y))*min(1,.08+dt*6)
    g.position.set(v.x,v.y+abs(sin(v.hopTimer*8))*.14+.011*sin(t*2+v.phase),v.z)
    neck.rotation.x=active===v?.19*sin(t*6):zz?.13:.03*sin(t*2)
    neck.rotation.y=zz&&face&&!v.photo?-.65:0
    for(let j=0;j<2;j++){
     const wave=(v.wave||v.photo)&&j===1,step=walk?sin(t*4+j*PI)*.16:0
     arms[j].rotation.set(wave?-2.59:zz?-1.38+sin(t*17+j*PI)*.084:step,0,wave?.54*sin(t*12):0)
     legs[j].position.z=zz?.23:.074-step*.5
     legs[j].position.y=zz?-.11:.085+abs(step)*.21
    }
    watch.react(v,dt,t)
   }
 }

 const snow=new T.BufferGeometry(),drops=new Float32Array(800*3)
 snow.setAttribute('position',new T.BufferAttribute(drops,3))
 const flakes=new T.Points(snow,new T.PointsMaterial({color:0xffffff,size:.065,transparent:true,opacity:.9,depthWrite:false}))
 flakes.frustumCulled=false;scene.add(flakes)
 const rainGeo=new T.BufferGeometry(),rainPos=new Float32Array(800*6);rainGeo.setAttribute('position',new T.BufferAttribute(rainPos,3))
 const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xc8efff,transparent:true,opacity:.55,depthWrite:false}));scene.add(rain);rain.frustumCulled=false
 const gusts=[]
 for(let i=0;i<24;i++){
  const m=new T.Mesh(new T.PlaneGeometry(.08,.16),new T.MeshBasicMaterial({color:i%3?0xffc3cc:0xfff3c9,side:T.DoubleSide,transparent:true}));scene.add(m);m.visible=false;gusts.push(m)
 }
 const weather=()=>here()===0?'雪':here()===2&&L.weather==='雪'?'风':L.weather
 function temp(){return inside()?21:([4,15,27,13][season()]+(night()?-6:2)+({雪:-6,雨:-4,风:-5,晴:0})[weather()]+(here()===0?-7:here()===2?8:0))}
 function weatherFX(t,dt){
   const sky=started?weather():'雪',show=!inside()||!started
   flakes.visible=show&&sky==='雪';rain.visible=show&&(sky==='雨'||sky==='风')
   if(flakes.visible||rain.visible){
    const wind=sky==='风',fast=sky==='雨',n=wind?110:800
    rainGeo.setDrawRange(0,n*2)
    for(let i=0;i<n;i++){
     const x=((i*17.273+t*(wind?9:1.32))%26)-13+(started?s.px:0),y=15-(i*1.751+t*(fast?13:wind?.25:1.45))%16+s.py,z=(i*71.441)%26-13+(started?s.pz:28)
     if(flakes.visible){drops[i*3]=x+sin(i*7+t)*.6;drops[i*3+1]=y;drops[i*3+2]=z}
     else{rainPos.set([x,y,z,x+(wind?1:.08),y-(wind?.02:.46),z],i*6)}
    }
    snow.attributes.position.needsUpdate=rainGeo.attributes.position.needsUpdate=true
   }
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
   const room=started&&inside(),storm=started&&!room&&['雨','雪'].includes(weather())
   for(const o of lights)o.castShadow=false
   renderer.toneMappingExposure=L.light*(room?1.19:1.07+n*.09)
   ambient.intensity=room?1.05:.56-.16*n
   hemi.intensity=room?1.39:1.21-.49*n
   sun.intensity*=room?.46:storm?1.05:1.47
   fill.intensity=room?.8:.52
   keyLight.position.set(s.px+4,s.py+7,s.pz+4);keyLight.target.position.set(s.px,s.py+1,s.pz)
   keyLight.intensity=room?1.7:.63-.21*n
   scene.fog.density=storm?.017:here()>=0?.012:.006
   if(storm){w.skyUniforms.uTopColor.value.lerp(scene.fog.color,.7);w.skyUniforms.uMidColor.value.lerp(scene.fog.color,.61);w.rainbowGroup.visible=false}
 }
 function sleep(){
  day();watch.heal(38);watch.payroll();L.cold=0;L.health=clamp(L.health+26);s.hunger=clamp(s.hunger-9);L.tonic=0
 }
 // Two outdoor encounters. Their progress lives with the day's journal entry.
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
  const goal=byId('pet_keeper')
  if(ev.tame&&s.mode==='play'){
   if(d>1&&d<12){
    const f=min(1,3.96*dt/d),x=ev.x+f*(s.px-ev.x),z=ev.z+f*(s.pz-ev.z)
    if(w.getWalkHeight(x,z)>.4){ev.x=x;ev.z=z}
   }
   if(hypot(ev.x-goal.x,ev.z-goal.z)<3.2)return finishEncounter('pet_keeper','小狐狸钻回了团团的怀里')
  }
  littleFox.position.set(ev.x,w.getWalkHeight(ev.x,ev.z)+.043*abs(sin(t*8)),ev.z)
  littleFox.rotation.y=Math.atan2(s.px-ev.x,s.pz-ev.z);tail.rotation.y=sin(t*6)*.48
 }
 function finishEncounter(id,text){
  const e=L.event;if(e.done)return
  e.done=true;s.coins+=36;add('tea',1);aff(byId(id),5);s.guideTimer=0
  ring(s.px,s.py,s.pz,0xffde73,2.4);A.playFanfare();toast(text+'　·　36 金和热姜茶');save()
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
   if(L.weather==='风'||L.weather==='雨'&&Math.random()<.45)return {kind:'mail',mask:0,text:'风吹散了三封信，沿南岸的小路找一找'}
   if((L.weather==='雪'||L.weather==='晴')&&Math.random()<.65)return {kind:'fox',x:3.2,z:17,text:'团团的小狐狸走丢了，慢慢靠近它'}
   const jobs={雪:['baker','面包房的炉火快熄了','wood','tea'],雨:['post','邮差的信袋进了水','cotton','resin'],风:['captain','船帆被风扯开了','cotton','wood'],晴:['doc','药师出诊缺几样东西','herb','milk']}
   const [id,line,a,b]=jobs[L.weather]||jobs.晴
   return {id,a,b,text:line+'　·　找'+label(byId(id).name)}
 }
 function climate(dt){
   day();L.next-=dt;L.tonic=max(0,L.tonic-dt)
   if(L.next<=0){
     L.next=78+Math.random()*145;const a=['雪雪晴风晴','雨风雨晴晴','晴雨晴晴风','风雨晴晴风'][season()]
     L.weather=a[floor(Math.random()*a.length)]
     if(!L.event&&!watch.fighting&&here()<0){let k=floor(Math.random()*4),[name,,,item,target]=V.islands[k];L.event=(L.weather==='晴'&&Math.random()<.48)?{target,text:'带回'+name+'的'+item+'，酬金 45'}:localRequest();toast(L.event.text)}
   }
   if(L.weather==='雨'&&w.farmPlots.some(o=>o.cropType&&!o.watered))w.farmPlots.forEach(o=>{if(o.cropType&&!o.watered){o.watered=true;w.refreshPlotVisual(o)}})
   if(!L.daily.night&&hour()>=19&&festive()&&!inside()){L.daily.night=true;celebrate();toast('平安夜灯会开幕了')}
   const fire=rest&&['spa','fire'].includes(rest.type),chill=temp()+(L.wrap?12:0)+(L.tonic?30:0)
   L.cold=clamp(L.cold+dt*(fire?-12:chill<4?(4-chill)*.057:-1.1))
   if(L.cold>72||s.hunger<=1)L.health=clamp(L.health-dt*.39)
   if(rest){s.energy=clamp(s.energy+dt*10);s.mood=clamp(s.mood+dt*1.4);if(fire)L.health=clamp(L.health+dt*.88)}
   else if(s.mode==='play'&&!watch.wet&&!s.sprinting&&!s.pyOff&&s.hunger>2)s.energy=clamp(s.energy+(s.speed>.1?2.1:5.1)*dt)
   if(s.mounted&&!s.ownedPets.includes('fox')&&!rented()&&s.mode==='play'){ride(false);toast('灵狐已回到团团身边')}
 }
 function step(dt,t){
   places.update(s.px,s.pz,t,inside(),festive(),L.daily)
   weatherFX(t,dt)
   if(!started)return
   trial(dt,t);orient()
   if(dt>0&&!['sleeping_anim','tailoring_3d'].includes(s.mode)){
    elapsed+=dt;autosave+=dt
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
   if(s.mode==='dialog'&&active?.group){
    const v=active,zz=v.id==='zzj'
    const d=zz?-.46:Math.atan2(s.px-v.x,s.pz-v.z)+.52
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
    input.onchange=async()=>{try{const f=input.files[0];if(f.size>3000000)throw Error();const d=IsleSave.parse(await f.text());if(d.winter?.orders.some(a=>a&&!I[a.itemId]))throw Error();confirmLoad(d)}catch{msg.textContent='存档无效或版本不兼容，当前进度未变。'}input.value=''}
    btn(d,'导入文件',()=>input.click())
    for(const [k,name] of [['manual','手动存档'],['auto','自动备份'],['before','读取前备份'],['v5','升级前存档'],['v4','旧版存档']]){
     const o=IsleSave.slot(k);if(o)btn(d,name+'　·　第 '+o.day+' 天　Lv.'+o.level+'　'+o.coins+' 金　'+(o.savedAt?new Date(o.savedAt).toLocaleString():''),()=>confirmLoad(o),'row5')
    }
   })
 }
 function settings(){
   panel('声音与画面',d=>{
    el(d,'p','亮度　'+Math.round(100*L.light)+'%')
    const slider=el(d,'input','');Object.assign(slider,{type:'range',min:70,max:175,value:Math.round(100*L.light)})
    slider.oninput=()=>{L.light=slider.value/100;slider.previousSibling.textContent='亮度　'+slider.value+'%'};slider.onchange=save
    const toggle=(name,prop,f)=>btn(d,name+' · '+(L[prop]?'开':'关'),()=>{L[prop]=!L[prop];f();save();settings()})
    toggle('岛语拟声','voice',()=>L.voice?speak(letter,'扬扬，欢迎回家。'):speechStop())
    toggle('音乐音效','music',()=>A.toggleMute())
    toggle('动态阴影','shadow',()=>{renderer.shadowMap.enabled=L.shadow})
    btn(d,'恢复默认亮度',()=>{L.light=1;settings()})
    el(d,'p','WASD 移动　拖动转向　滚轮调远近　Shift 跑　V 瞬步　空格二段跳　E 互动　R 骑乘　H 动作　P 拍照　X 锤击　K 震地　N 招募　U 落水求救　Esc 菜单')
    el(d,'small','第 '+s.day+' 天 · '+clock()+'　'+(inside()?'室内':'室外')+'　'+(night()?'夜间':'白昼')+'　/　6.0')
   })
 }
 function menu(){
  panel('扬扬的海岛',d=>{
   for(const [name,f]of [['旅程  J',journal],['岛民册',town.index],['招募  N',()=>watch.roster()],['海防演练',()=>watch.roster('sea')],['海图  M',map],['行囊  B',bag],['图鉴',()=>book('ach')],['衣橱  C',openTailorDock],['建造  F',openBuildDock],['动作  H',actions],['拍照  P',()=>photoMode(true)],['骑乘  R',ride],['声音与画面',settings],['存档与迁移',saves]])btn(d,name,()=>{close();f()})
   el(d,'p','声望 '+s.level+'　·　星灯 '+s.litCount+'　·　灯油 '+floor(s.oil*100)+'%　·　油瓶 '+s.flasks+'　·　萤火虫 '+s.fireflies)
  })
 }
 const dock=$('dock5'),vit=$('vitals'),nav=$('ribbon'),hint=$('hint5')
 const icon=(name,fn)=>btn(nav,name,fn)
 icon('旅程',journal);icon('海图',map);icon('行囊',bag);icon('☰',menu).title='菜单与存档'
 function actions(){
  dock.classList.toggle('spread');dock.replaceChildren()
  if(dock.classList.contains('spread')){
   for(const [name,k]of [['挥手','wave'],['旋舞','twirl'],['鞠躬','bow'],['欢呼','cheer'],['坐下','sit'],['比心','heart']])btn(dock,name,()=>{emote(k);actions()})
   btn(dock,'×',actions)
  }else{btn(dock,'动作',actions);const mallet=btn(dock,'锤击',()=>watch.attack(),'tool6');art(mallet,'hammer');mallet.title='锤击 X';btn(dock,'瞬步',triggerPetalDash);btn(dock,'跳跃',triggerJump);const run=btn(dock,'跑',()=>{},'run5');run.onpointerdown=e=>{run.setPointerCapture(e.pointerId);touchRun=true};run.onpointerup=run.onlostpointercapture=()=>touchRun=false}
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
   if(chapters[s.chapterIdx]?.steps.every(a=>a.cur(s)>=a.target)){journal();$('modal-tabs').children[1]?.click();return}
   journal()
 },'route5')
 const snap=el(document.body,'div','','photo5');snap.hidden=true
 btn(snap,'比心',()=>emote('heart'));btn(snap,'拍下照片',()=>{renderer.render(scene,cam);const a=document.createElement('a');a.href=renderer.domElement.toDataURL('image/png');a.download='扬扬的海岛-'+Date.now()+'.png';a.click();L.photos=(L.photos||0)+1;save()});btn(snap,'退出',()=>photoMode(false))
 function photoMode(value){photo=value;snap.hidden=!value;document.body.classList.toggle('shot',value)}
 function hud(){
   if(!started)return
   const show=s.mode==='play';watch.hud(show);nav.hidden=dock.hidden=!show;vit.hidden=!show;extra.hidden=!detail
   line1.textContent=seasons[season()]+' '+(1+(s.day-L.seasonStart)%7)+'　'+clock()+'　'+weather()+' '+temp()+'°　·　'+s.coins+' 金'
   bar.style.width=s.energy+'%';bar.style.background=s.energy<20?'#ffc780':'#9bffda'
   if(detail)slots.forEach(f=>f())
   summary.textContent=[s.activeBuff?.name,rented()?'灵狐剩余 '+Math.ceil(L.lease-now())+' 分钟':''].filter(Boolean).join('\n')
   extra.firstChild.textContent=L.wrap?'脱下冬披风':'穿上冬披风'
   const ready=chapters[s.chapterIdx]?.steps.every(a=>a.cur(s)>=a.target)
   waypoint.textContent=saveFailed?'存档失败 · 请导出':L.watch.hp<35?'受伤了 · 用药或休息':sick()?'生病了 · 喝药或泡温泉':L.cold>62?'很冷 · 穿披风或喝茶':s.hunger<20?'肚子饿了 · 打开行囊':ready?'经营奖励待领':s.guideTimer>0&&s.guideTarget?'◇　'+s.guideTarget.name+'　'+Math.round(distance(s.guideTarget))+' m':goal()?'✧　'+goal()[0]:'✧　自由探索'
   hint.textContent=prepItem?'加工中　'+Math.ceil(prepItem.t)+' 秒':elapsed<7&&show?'WASD 移动　·　Shift 跑　·　E 互动　·　Esc 菜单':''
 }
 function key(k){
   if(s.mode==='dialog'){if(['Escape','KeyE','Space'].includes(k))bye();return true}
   if(['preparing'].includes(s.mode))return true
   if(s.mode==='cooking_3d'&&k==='Escape'){burn();return true}
   if(s.mode!=='play')return false
   if(!photo&&watch.key(k))return true
   if(photo&&['Escape','KeyP'].includes(k)){photoMode(false);return true}
   if(rest&&['KeyE','Space','Escape'].includes(k)){rise();return true}
   const f={Escape:menu,KeyH:actions,KeyP:()=>photoMode(true),KeyJ:journal,KeyT:settings,KeyG:()=>{const g=goal();if(g)route(g[2],g[3],g[0])},F2:saves}[k]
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
  if(!L.music&&!A.muted)A.toggleMute()
  if(!L.stage&&here()===-1){guide({x:-2.77,z:25.45,name:'红信箱'});toast('红信箱里有一封给扬扬的信')}
  if(IsleSave.notice)toast(IsleSave.notice)
  save()
 }
 return {snapshot,rendered,watch,town,safeBag,reserve,settle,start,pose,step,light,hud,key,scan,prompt,talk,people,tidy,prep,beginCook,cooked,heat,serve,duration,canMove,inside,camera,pace,chart,ferry,settings,bag,pet,rise,sleep,mouth,firework,rented,set saveFailed(v){saveFailed=v}}
}
