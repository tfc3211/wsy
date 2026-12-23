window.IsleWatch=function(ctx,h){
 'use strict'
 const {state:s,world:w,scene,camera,princess:p,villagers,servants,keys,AUDIO:A,addCamShake:shake,spawnFloatingText:float,evaluateAchievements,MODELS:M}=ctx
 const {L,btn,el,speak,panel,modal,close,save,xp,add,toast,inside,here,travel,rise,ride,burst,ring,town}=h
 const {min,max,ceil,abs,hypot,sin,cos,PI,atan2,random}=Math,G=IsleGear
 const D=L.watch=Object.assign({crew:{},hp:100,day:s.day,wait:440+random()*240,wins:0,drills:0,hunger:0,ill:0,coldTick:0,drownTick:0,forge:0,vaultLv:1},L.watch)
 if(!D.vaultLv||D.vaultLv<1)D.vaultLv=1
 const me={get x(){return s.px},get z(){return s.pz},get y(){return s.py},get hp(){return D.hp},max:100}
 const dist=(a,b=me)=>hypot(a.x-b.x,a.z-b.z),angle=(a,b)=>atan2(b.x-a.x,b.z-a.z)
 const nearest=(arr,a=me,r=Infinity)=>{let best;for(const b of arr){const d=dist(a,b);if(d<r){best=b;r=d}}return best}
 const coast={x:-1,z:37},boat={x:-1,z:47},vault=w.vaultPos||{x:6.0,z:-32.2}
 const raidPath=[{x:-0.8,z:30},{x:0.5,z:12},{x:0.5,z:-6},{x:2.6,z:-21},vault]
 const party=[],guards=[],enemies=[],shots=[],bombs=[],pool={}
 const hammer=G.hammer(p.rig.rightArm),arc=G.arc(scene),boatMesh=G.ship(scene),chest=G.chest(scene)
 let vaultMesh=null
 function rebuildVaultMesh(){
  if(vaultMesh)vaultMesh.removeFromParent()
  vaultMesh=M.createVault3D(D.vaultLv)
  vaultMesh.position.set(vault.x,w.getWalkHeight(vault.x,vault.z),vault.z)
  scene.add(vaultMesh)
 }
 rebuildVaultMesh()
 const body=document.body,caption=el(body,'div','','caption6'),banner=el(body,'div','','watch6')
 const status=el(banner,'span',''),ok=btn(banner,'上岸 U',shoreUp),direction=el(banner,'i','➤'),leave=btn(banner,'结束演练',()=>finish('practice')),pulse=btn(banner,'震地',()=>attack(true))
 const heart=el(document.getElementById('vitals'),'div','','heart6'),fill=el(heart,'i','')
 caption.hidden=banner.hidden=heart.hidden=true
 let raid=null,warn=0,hero=null,shield=0,captionTime=0,wet=false,air=16,shore=null,foam=0,skill=0,combo=0,chain=0,swing=null,hurt=0,grace=0
 function voice(v,line,mode,speakerOverride){
  caption.replaceChildren();el(caption,'small',speakerOverride||(v.id==='zzj'?'ZZJ':v.name.split('·').at(-1).trim()));el(caption,'span',line)
  caption.hidden=false;captionTime=3.4;if(v)speak(v,line,mode)
 }
 function figure(role,i,coat,hat,style='cap'){
  const g=ISLE_PRINCESS.buildChibiPerson(coat,hat,0x352839,style)
  scene.add(g);g.visible=false
  return {group:g,role,kit:G.person(g,role,i),phase:i*2.4}
 }
 const jobs=[
  ['farmer','农夫','阿穗 青团 田七',35,42,0x589a65,'浇水、收菜和照看牧场'],
  ['miner','矿木工','铁柱 山竹 岩松',46,50,0x965b46,'采集暖木和紫晶'],
  ['lighter','巡灯人','阿星 纪月 满舟',38,44,0x475589,'傍晚添油，夜里捕萤'],
  ['chef','侍者','小桃 橙心 冬梨',48,40,0xb75754,'放宽火候，夜市只出售多余的菜'],
  ['shield','盾卫','折锋 朔风 银川',48,145,0x305882,'前排拦截，盾牌减伤'],
  ['archer','弓手','流羽 林鸢 鹿鸣',58,82,0x327b65,'优先瞄准背着钱袋的盗贼'],
  ['medic','医师','晚晴 甘草 清和',50,76,0xf3ebe0,'每四秒为伤势最重的队友治疗']
 ]
 const forgeTiers=[
  {coins:60,wood:2,crystal:2,ingot:0,dmg:4,note:'顺手精铁锤'},
  {coins:120,wood:3,crystal:3,ingot:0,dmg:8,note:'淬火重锤'},
  {coins:220,wood:4,crystal:4,ingot:0,dmg:12,note:'紫晶共振锤'},
  {coins:360,wood:0,crystal:4,ingot:1,dmg:17,note:'星纹破盾锤 · 震地范围加大'},
  {coins:580,wood:0,crystal:6,ingot:2,dmg:23,note:'星穹秘银战锤 · 破盾重创'}
 ]
 const vaultTiers=[
  {name:'Lv.1 橡木金库',rate:0.20,lockSec:5.0,interest:0,cap:0},
  {name:'Lv.2 铁箍金库',rate:0.14,lockSec:7.5,interest:0.02,cap:60,coins:260,crystal:4,ingot:0},
  {name:'Lv.3 星辉秘银金库',rate:0.08,lockSec:10.0,interest:0.04,cap:120,coins:580,crystal:6,ingot:2}
 ]
 function vaultInterest(){
  const vt=vaultTiers[min(2,D.vaultLv-1)]
  return vt.interest?min(vt.cap,Math.floor(s.coins*vt.interest)):0
 }
 function openVault(){
  const cur=vaultTiers[min(2,D.vaultLv-1)],next=vaultTiers[D.vaultLv]
  panel('皇家金库 · '+cur.name,d=>{
   el(d,'p','持有 '+s.coins+' 金 · 被抢率 '+Math.round(cur.rate*100)+'% · 撬锁 '+cur.lockSec+' 秒'+(cur.interest?' · 日息 '+Math.round(cur.interest*100)+'%（预计 +'+vaultInterest()+' 金）':''))
   const broken=w.placedSandboxItems.filter(it=>it.damaged)
   if(broken.length)el(d,'small','⚠ '+broken.length+' 件设施受损（靠近按 E 修缮，或找 ZZJ 免费修）')
   if(next){
    const ok=s.coins>=next.coins&&(s.bag.crystal||0)>=next.crystal&&(s.bag.star_ingot||0)>=next.ingot
    const req=[next.coins+' 金',next.crystal+' 紫晶',next.ingot?next.ingot+' 星纹钢锭':''].filter(Boolean).join(' + ')
    btn(d,'加固至 '+next.name+' · '+req,()=>{
     if(!ok)return
     s.coins-=next.coins;s.bag.crystal-=next.crystal;if(next.ingot)s.bag.star_ingot-=next.ingot
     D.vaultLv++;rebuildVaultMesh();A.playFanfare();ring(vault.x,w.getWalkHeight(vault.x,vault.z),vault.z,0xffd56b,4.2)
     toast('金库已升级至 '+next.name+'！');save();openVault()
    },'gold',!ok)
    el(d,'small','下级：被抢 '+Math.round(next.rate*100)+'% · 撬锁 '+next.lockSec+'s · 日息 '+Math.round(next.interest*100)+'%')
   }else el(d,'small','已达最高级星辉秘银金库')
  })
 }
 const record=u=>D.crew[u.id],paid=u=>record(u)?.legacy||record(u)?.until>s.day
 const active=u=>paid(u)&&u.hp>0&&!record(u).off
 const hasChef=()=>party.some(u=>u.role==='chef'&&active(u))
 const unlocked=u=>u.i===0||u.i===1&&[1,2,3].some(town.unlock)||u.i===2&&L.visits.length>0
 jobs.forEach(([role,title,names,pay,maxHP,color,desc],j)=>{
  const job='srv_'+role,base=servants.find(v=>v.id===job)
  names.split(' ').forEach((name,i)=>{
   const id=job+(i?'_'+(i+1):''),civil=j<4
   const u=base&&!i?base:figure(role,i,color,[0xcc944c,0x84b4c2,0xe1977b][i],base?.hatStyle||'cap')
   if(civil&&i){
    const x=base.homeX+i*.81,z=base.homeZ+i*.33
    Object.assign(u,{x,z,homeX:x,homeZ:z,targetX:x,targetZ:z,workTimer:2+i*1.4,y:w.getWalkHeight(x,z)})
    servants.push(u)
   }
   if(!civil)guards.push(u)
   if(!D.crew[id]&&s.hiredServants.includes(id))D.crew[id]={legacy:true,hp:maxHP}
   Object.assign(u,{id,job,name:title+' · '+name,desc,role,pay,civil,i,j,max:maxHP,bar:G.bar(u.group,1.74,0x7bf4d5)})
   Object.defineProperty(u,'hp',{get(){return record(u)?.hp||0},set(v){record(u).hp=v}})
   u.bar(-1,camera);party.push(u)
  })
 })
 function payroll(){
  const days=max(0,s.day-D.day)
  let total=0,stopped=0
  for(const u of party){
   const a=record(u)
   if(days&&a){
    u.hp=min(u.max,u.hp+ceil(u.max*.52)*days)
    if(!a.legacy&&a.until<=s.day&&a.until>D.day){
     if(a.renew&&s.coins>=u.pay){s.coins-=u.pay;total+=u.pay;a.until=s.day+7}
     else stopped++
    }
   }
   u.hired=!!paid(u);u.working=!!active(u)
   if(!active(u)){u.group.visible=false;u.bar(-1,camera)}
  }
  D.day=s.day
  if(total||stopped){toast('周薪支付 '+total+' 金　·　到期休班 '+stopped+' 人');save()}
 }
 payroll()
 function hire(u){
  if(paid(u)||s.coins<u.pay||!unlocked(u))return
  s.coins-=u.pay;D.crew[u.id]={until:s.day+7,hp:record(u)?.hp??u.max,renew:false}
  if(!s.hiredServants.includes(u.id))s.hiredServants.push(u.id)
  payroll();A.playCoin();evaluateAchievements();save()
 }
 function roster(tab='def'){
  modal('海岛守备所　·　'+s.coins+' 金',[{id:'def',label:'守备'},{id:'work',label:'庄园'},{id:'list',label:'在册'},{id:'sea',label:'海防与锻造'}],tab,(parent,t)=>{
   const d=el(parent,'div','','paper')
   if(t==='sea'){
    el(d,'h3','海防演练 · 演练 '+D.drills+' 胜 · 实战 '+D.wins+' 胜')
    el(d,'small','X 连锤 · K 震地破盾 · V 瞬步躲炸弹 · ZZJ 同行或附近时自动参战')
    btn(d,dist(coast)>8?'给南岸引路':'开始演练',()=>{close();if(dist(coast)>8)h.route(-1,37,'南岸演练场');else start(true)},'gold',!!raid||!!warn||wet||h.race())
    btn(d,'皇家金库 Lv.'+D.vaultLv,()=>{close();openVault()})
    if(D.forge<forgeTiers.length){
     const ft=forgeTiers[D.forge]
     const ok=s.coins>=ft.coins&&(s.bag.wood||0)>=ft.wood&&(s.bag.crystal||0)>=ft.crystal&&(s.bag.star_ingot||0)>=ft.ingot
     const req=[ft.coins+' 金',ft.wood?ft.wood+' 暖木':'',ft.crystal?ft.crystal+' 紫晶':'',ft.ingot?ft.ingot+' 星纹钢锭':''].filter(Boolean).join(' + ')
     btn(d,'锤子 +'+(D.forge+1)+'（'+ft.note+'）· '+req,()=>{
      if(!ok)return
      s.coins-=ft.coins;if(ft.wood)s.bag.wood-=ft.wood;if(ft.crystal)s.bag.crystal-=ft.crystal;if(ft.ingot)s.bag.star_ingot-=ft.ingot
      D.forge++;A.playFanfare();save();roster(t)
     },'gold',!ok)
    }
    const curBonus=D.forge>0?forgeTiers[D.forge-1].dmg:0
    el(d,'small','战锤 +'+D.forge+'（伤害 +'+curBonus+'） · 强敌舰队掉星纹钢锭与藏宝图')
    return
   }
   if(t==='list'){
    const on=party.filter(paid)
    el(d,'p',on.length+' 人在册　·　自动续聘周薪合计 '+on.reduce((a,u)=>a+(record(u).renew?u.pay:0),0)+' 金')
    for(const u of on)btn(d,u.name+'　'+u.hp+' / '+u.max+'　'+(active(u)?'在岗':u.hp?'休班':'养伤'),()=>person(u,t),'row5')
    return
   }
   el(d,'p','先付七天薪水，默认不续聘。第一次扩建、第一次远航各增加一个名额。')
   for(const [j,[role,title,,pay,,,desc]] of jobs.entries()){
    if((j<4)!==(t==='work'))continue
    const members=party.filter(u=>u.role===role)
    btn(d,title+'　'+members.filter(paid).length+' / '+members.filter(unlocked).length+'　·　每人 '+pay+' 金',()=>group(j,t),'row5')
    el(d,'small',desc)
   }
  })
 }
 function group(j,t){
  panel(jobs[j][1]+'　·　挑选伙伴',d=>{
   btn(d,'返回',()=>roster(t))
   for(const u of party.filter(u=>u.j===j))btn(d,u.name+'　'+(paid(u)?u.hp+' / '+u.max:unlocked(u)?'聘用 · '+u.pay+' 金':u.i===1?'等待扩建':'等待远航'),()=>person(u,t),'row5',!unlocked(u)&&!paid(u))
  })
 }
 function person(u,t){
  panel(u.name,d=>{
   btn(d,'返回',()=>t==='list'?roster(t):group(u.j,t))
   el(d,'p',u.desc+'　·　生命上限 '+u.max)
   const a=record(u)
   if(!paid(u))return btn(d,'预付七天 · '+u.pay+' 金',()=>{hire(u);person(u,t)},'gold',s.coins<u.pay||!!raid)
   const refresh=()=>{payroll();save();person(u,t)}
   el(d,'p','生命 '+u.hp+' / '+u.max+'　·　'+(a.legacy?'终身聘用':('第 '+a.until+' 天到期')))
   if(!a.legacy)btn(d,a.renew?'取消续聘':'自动续聘 · '+u.pay+' 金',()=>{a.renew=!a.renew;refresh()})
   btn(d,a.off?'回到岗位':'暂停工作',()=>{a.off=!a.off;refresh()},'',!!raid)
   if(u.hp<u.max)btn(d,'药水治疗 +50',()=>{s.bag.potion--;u.hp=min(u.max,u.hp+50);refresh()},'',!s.bag.potion||!!raid)
   el(d,'p','清晨恢复一半生命。休班期间合约照常计时，到期余额不足会停工。')
  })
 }
 const live=()=>enemies.filter(u=>u.hp>0)
 function init(u,x,z){
  Object.assign(u,{x,z,y:w.getWalkHeight(x,z),moving:false,wind:0,swing:0,cd:.6,stun:0,target:null,looting:0,carrying:false,wp:0})
  if(u.kit?.bag)u.kit.bag.visible=false
  u.group.position.set(x,u.y,z);u.group.visible=true
  return u
 }
 function getEnemyModel(role,idx){
  const key=role+'_'+idx
  if(!pool[key]){
   const coat=role==='chief'?0x7a293f:role==='shield_pirate'?0x364a63:role==='bomber'?0x8a3a2f:0x5d3842
   const u=pool[key]=figure(role,idx,coat,0x35293d,'top')
   u.bar=G.bar(u.group,1.82,0xff6d57);u.arc=G.arc(scene);u.arc.material.color.setHex(0xff7659)
   const hpMap={raider:72,thief:58,slinger:56,shield_pirate:108,bomber:64,chief:165}
   u.max=hpMap[role]||70
   u.group.scale.setScalar(role==='chief'?1.22:role==='shield_pirate'?1.09:1.04)
  }
  return pool[key]
 }
 function chooseWave(drill,rank){
  if(drill)return {type:'drill',label:'南岸演练',roles:['raider','thief']}
  const r=random()
  const bossChance=D.wins===0?0.16:rank>=2?0.36:0.26
  if(r<bossChance){
   const roles=['chief','shield_pirate','thief','bomber',...(rank>=2?['slinger']:[])]
   return {type:'fleet',label:'精英铁锚舰队（含头目）',roles,hasBoss:true}
  }
  if(r<0.66){
   const roles=['shield_pirate','thief','bomber',...(rank>=1?['raider']:[])]
   return {type:'siege',label:'铁盾爆破劫掠队',roles,hasBoss:false}
  }
  const roles=['raider','thief','slinger',...(rank>=2?['raider']:[])]
  return {type:'skirmish',label:'轻骑海盗突袭队',roles,hasBoss:false}
 }
 function start(drill=false,resume=null){
  if(raid||drill&&(wet||h.race()))return
  warn=0
  const rank=resume?resume.rank:drill?0:min(3,Math.floor(D.wins/2)+Number(L.visits.length>1))
  const wave=resume&&resume.roles?{type:resume.wtype||'skirmish',label:resume.wlabel||'海盗突袭',roles:resume.roles,hasBoss:resume.roles.includes('chief')}:chooseWave(drill,rank)
  raid={drill,time:drill?85:140,kills:0,rank,wtype:wave.type,wlabel:wave.label,roles:wave.roles,hasBoss:!!wave.hasBoss}
  if(!drill)D.wait=600+random()*420
  enemies.length=0
  wave.roles.forEach((role,i)=>{
   const u=getEnemyModel(role,i)
   u.hp=u.max;enemies.push(init(u,[-4,-1,2,-6,4][i%5],45+(i%2)));u.group.rotation.y=PI
  })
  const activeGuards=guards.filter(active)
  activeGuards.forEach((u,i)=>{
   if(drill)init(u,-3+i%5,36-Math.floor(i/5))
   else init(u,(i%3-1)*3.2,24-Math.floor(i/3)*12)
  })
  if(drill){
   chest.position.set(coast.x,w.getWalkHeight(coast.x,coast.z),coast.z);chest.visible=true
  }else chest.visible=false
  boatMesh.visible=true
  if(resume){
   Object.assign(raid,{time:resume.time,kills:resume.kills})
   enemies.forEach((u,i)=>{
    const e=resume.foes[i];if(!e)return
    Object.assign(u,{x:e.x,z:e.z,hp:e.hp,carrying:e.carrying,looting:e.looting,wp:e.wp||0})
    u.group.visible=u.hp>0;if(u.kit.bag)u.kit.bag.visible=u.carrying
   })
   for(const u of activeGuards)if(resume.team[u.id])init(u,...resume.team[u.id])
   if(resume.hero)summon(...resume.hero)
  }else if(h.zzjFollowing&&h.zzjFollowing()){
   const zz=villagers.find(v=>v.id==='zzj')
   const sx=zz&&zz.group.visible?zz.x:s.px+1.1,sz=zz&&zz.group.visible?zz.z:s.pz+.7
   summon(sx,sz)
   voice(hero,drill?'陪你一起练练手！':'别怕，我就在你身边，一起打退他们！','rescue')
  }
  toast(drill?'演练开始 · 拦住盗贼':'【'+wave.label+'】登岛了！守住城堡金库！');A.playBell();save()
 }
 function snapshot(){
  D.warning=warn
  D.battle=raid&&!raid.drill?{rank:raid.rank,time:raid.time,kills:raid.kills,wtype:raid.wtype,wlabel:raid.wlabel,roles:raid.roles,
   foes:enemies.map(({x,z,hp,carrying,looting,wp})=>({x,z,hp,carrying,looting,wp:wp||0})),
   team:Object.fromEntries(guards.filter(active).map(u=>[u.id,[u.x,u.z]])),
   hero:hero?.group.visible?[hero.x,hero.z]:null}:null
 }
 function resume(){
  if(D.battle)start(false,D.battle)
  else if(D.warning)warn=D.warning
 }
 function damageRandomBuildings(){
  const intact=w.placedSandboxItems.filter(it=>!it.damaged&&Math.abs(it.x)<40&&Math.abs(it.z)<46)
  if(!intact.length)return 0
  const count=min(intact.length,random()<0.55?1:2)
  for(let k=0;k<count;k++){
   const pickIdx=Math.floor(random()*intact.length)
   const it=intact.splice(pickIdx,1)[0]
   w.setSandboxDamaged(it,true)
   burst(it.x,it.y+.8,it.z,0xff8254,14,.9,false)
  }
  return count
 }
 function repairOne(entry){
  if(!entry||!entry.damaged)return false
  if(s.coins<12||(s.bag.wood||0)<1){toast('修缮需要 12 金 + 1 暖木（或每天找 ZZJ 免费帮修一次）');return false}
  s.coins-=12;s.bag.wood-=1
  w.setSandboxDamaged(entry,false)
  A.playChop();ring(entry.x,entry.y,entry.z,0x7bf4c2,2.4);burst(entry.x,entry.y+.8,entry.z,0xffdf80,14,.8,true)
  toast('设施已修缮完好！');save();return true
 }
 function repairAllFree(){
  const broken=w.placedSandboxItems.filter(it=>it.damaged)
  if(!broken.length)return 0
  broken.forEach(it=>{w.setSandboxDamaged(it,false);ring(it.x,it.y,it.z,0x7bf4c2,2.2)})
  save();return broken.length
 }
 function finish(reason){
  const r=raid
  if(!r&&!warn)return
  if(!r||!r.drill)D.wait=600+random()*420
  for(const u of enemies){u.group.visible=u.arc.visible=false}
  for(const a of shots)a.mesh.visible=false
  for(const b of bombs){b.mesh.visible=b.ring.visible=false}
  for(const u of party){u.bar(-1,camera);u.wind=u.swing=u.stun=0}
  const hadHero=!!hero?.group.visible
  if(hero){
   if(hadHero){
    const zz=villagers.find(v=>v.id==='zzj')
    if(zz){zz.x=hero.x;zz.z=hero.z;zz.y=w.getWalkHeight(zz.x,zz.z);zz.group.visible=true}
   }
   hero.group.visible=false
  }
  enemies.length=0;chest.visible=boatMesh.visible=false;warn=0;raid=null
  if(reason==='win'&&r){
   if(hadHero){const zz=villagers.find(v=>v.id==='zzj');if(zz)voice(zz,'搞定！有我在，谁也别想欺负你。','laugh')}
   if(r.drill){D.drills++;toast('演练成功'+(D.drills===1?'　·　首次奖励药水 ×1':''));if(D.drills===1)add('potion',1)}
   else{
    const reward=38+r.kills*12+(r.hasBoss?45:0);D.wins++;s.coins+=reward;xp(24+r.kills*5);add('potion',1)
    let extraTxt=''
    if(r.hasBoss){
     add('star_ingot',1);add('treasure_map',1)
     extraTxt='　★星纹钢锭 ×1　海盗藏宝图 ×1'
    }else if(r.wtype==='siege'){
     add('crystal',2);extraTxt='　紫晶 ×2'
    }else{
     add('wood',2);extraTxt='　暖木 ×2'
    }
    toast('守住皇家金库！ +'+reward+' 金　药水 ×1'+extraTxt)
   }
   A.playFanfare()
  }else if((reason==='stolen'||reason==='timeout')&&r){
   if(r.drill){
    toast('演练结束　·　盗贼逃走了')
   }else{
    const vt=vaultTiers[min(2,D.vaultLv-1)]
    const stealable=max(0,s.coins-20)
    const loss=min(stealable,Math.round(s.coins*vt.rate))
    s.coins-=loss
    const brokenCount=damageRandomBuildings()
    toast('海盗撤离，金库损失 '+loss+' 金'+(brokenCount?'，损坏 '+brokenCount+' 件户外设施（可修缮或找ZZJ帮忙）':''))
   }
  }else if(reason!=='down')toast('黑帆消失在了海雾里')
  payroll();save()
 }
 let knight
 function saveMe(){
  if(!raid||raid.drill||D.hp>30||L.people.zzj.aff<40||hero?.group.visible||D.saved===s.day)return
  D.saved=s.day
  summon(s.px+.85,s.pz+.65)
  shield=6;heal(35);hero.cd=.1
  ring(hero.x,hero.y,hero.z,0x99eaff,5.3);burst(hero.x,hero.y+1,hero.z,0xb1faff,34,1.6,true)
  voice(hero,'扬扬，站我身后！','rescue');A.playFanfare()
 }
 function summon(x,z){
  knight??=figure('hero',0,0x1f355e,0x84c6ef,'top')
  if(!knight.styled){G.portrait(knight.group,true);knight.styled=true}
  hero=init(knight,x,z);hero.group.scale.setScalar(1.21);hero.hp=hero.max=999;hero.id='zzj';hero.name='ZZJ'
 }
 function heal(n){D.hp=min(100,D.hp+n)}
 function damage(n,danger=false,reason=''){
  if(grace||raid?.drill&&!danger||(!danger&&(shield||hurt||s.dashTimer>0)))return
  const amt=max(5,Math.round(n/5)*5)
  D.hp=max(0,D.hp-amt);hurt=.67;shake(.082)
  float(s.px,s.py+1.6,s.pz,'−'+amt+(reason?' '+reason:''),amt>=15)
  if(raid&&!danger)saveMe()
  if(!D.hp){
   const fee=min(s.coins,20);s.coins-=fee;s.energy=45;s.hunger=max(40,s.hunger);s.mood=max(0,s.mood-8)
   L.health=max(58,L.health);L.cold=0;D.hp=65;grace=12;wet=false;air=16;D.hunger=D.ill=D.coldTick=D.drownTick=0;swing=null
   if(raid?.drill)finish('practice');travel(3,-29,'白芷送你回到了城堡');toast('休养一会儿吧　·　诊金 '+fee+' 金')
  }
 }
 function strike(u,n,enemy=false,breakShield=false){
  if(!u||u.hp<=0||u===hero||u.id==='zzj')return
  if(u===me){damage(n);return}
  if(!enemy&&raid?.drill)return
  if(u.role==='shield')n=max(5,Math.round(n*.6/5)*5)
  if(u.role==='shield_pirate'&&!breakShield&&!u.stun)n=max(5,ceil(n*.5))
  u.hp=max(0,u.hp-n);u.stun=max(u.stun||0,.17)
  burst(u.x,u.y+.83,u.z,enemy?0xffbc59:0xff937e,8,.44,true)
  float(u.x,u.y+1.47,u.z,'−'+n+(u.role==='shield_pirate'&&!breakShield?' 盾减伤':''),n>=30)
  if(!u.hp){
   u.group.visible=false;if(u.arc)u.arc.visible=false
   if(enemy){raid.kills++;ring(u.x,u.y,u.z,0xffdfaa,1.4)}
   else{u.working=false;toast(u.name+' 负伤休养，明早恢复')}
  }
 }
 function tease(u){
  if(!u||dist(u)>2.75||!u.group.visible)return
  if(u.id==='zzj'){
   u.refuse=1.35;u.photo=1.4
   voice(u,'不可以拿锤子敲我哦','refuse');return
  }
  const f=L.people[u.id]
  u.hopTimer=.77;u.bonk=.86
  const k='tap'+u.id
  const taps=L.daily[k]=(L.daily[k]||0)+1
  if(f&&taps===2){
   const loss=min(f.aff,3);f.aff-=loss;f.upset=loss
   voice(u,'再敲我可要生气啦！'+(loss?'　♡ −'+loss:''),'bonk');save()
  }else voice(u,taps>2?'先把锤子放下嘛。':['哎哟，我的帽子！','听起来像个熟瓜吗？','铛！换我啦？','刚才是谁敲门？'][Math.floor(random()*4)],'bonk')
  burst(u.x,u.y+1.5,u.z,0xffdd68,7,.44,true)
 }
 function react(u,dt,t){
  if(u.id==='zzj'&&hero?.group.visible&&u!==hero){u.group.visible=false;return}
  const g=u.group,{arms,neck}=g.userData.rig
  neck.rotation.z=0
  if(u.refuse>0){
   u.refuse=max(0,u.refuse-dt);neck.rotation.y=sin(u.refuse*13)*.44
   arms[1].rotation.set(-2.05,-.38,.57);arms[0].rotation.set(-1.91,.36,-.52)
  }else if(u.bonk>0){
   u.bonk=max(0,u.bonk-dt);neck.rotation.z=.28*sin(18*u.bonk);arms[0].rotation.x=arms[1].rotation.x=-2.45
  }
 }
 function attack(power=false){
  if(s.mode!=='play'||swing||wet||h.food()||h.photo()||s.pyOff>.08||s.dashTimer>0)return
  if(power&&(skill||s.energy<14)){if(!skill)toast('震地需要 14 精力');return}
  if(s.mounted)ride(false);rise()
  if(power){s.energy-=14;skill=5}
  const enemy=nearest(live(),me,3.8)
  const friends=[...villagers,...party,...(hero?[hero]:[])].filter(v=>v.group.visible&&abs(v.y-s.py)<1.85)
  const target=enemy||nearest(friends.filter(v=>!raid||v.id==='zzj'),me,2.6)
  if(target)s.yaw=angle(me,target)
  combo=chain?(combo+1)%3:0;chain=1.24
  swing={t:0,length:power?.82:combo===2?.64:.48,power,target,enemy,dir:s.yaw,hit:false}
  A.playChop()
 }
 function hammerTick(dt){
  if(!swing)return
  const a=swing;a.t+=dt
  if(!a.hit&&a.t>=a.length*.46){
   a.hit=true
   const bonus=D.forge>0?forgeTiers[min(forgeTiers.length-1,D.forge-1)].dmg:0
   const heavy=a.power||combo===2,range=a.power?(D.forge>=4?5.4:4.6):2.8
   const targets=live().filter(u=>dist(u)<range&&(a.power||cos(angle(me,u)-a.dir)>.15))
   if(a.target?.id==='zzj'){tease(a.target);keys.delete('KeyX')}
   if(a.power)ring(s.px,s.py+.15,s.pz,0xffc964,range)
   if(targets.length){
    for(const u of targets){
     const breakSh=a.power||D.forge>=5||(heavy&&cos(angle(u,me)-u.group.rotation.y)<0)
     strike(u,(a.power?32:heavy?26:16)+bonus,true,breakSh)
     if(heavy){u.stun=a.power?1.1:.58;u.wind=0;const ang=angle(me,u);const nx=u.x+.58*sin(ang),nz=u.z+.58*cos(ang);if(w.getWalkHeight(nx,nz)>=.38){u.x=nx;u.z=nz}}
    }
    shake(heavy?.14:.055);A.playMineHit()
   }else if(!a.enemy&&a.target&&a.target.id!=='zzj'){tease(a.target);keys.delete('KeyX')}
  }
  if(a.t>a.length)swing=null
 }
 let restore=false
 function pose(t){
  const {rightArm:r,leftArm:l,bodyPivot:b,lanternPivot:lamp}=p.rig
  hammer.visible=arc.visible=false
  if(restore&&!wet&&!swing){if(!h.food()&&p.getPoseMode()==='stand')p.setHeldTool('lantern');restore=false}
  if(wet){
   b.rotation.x=.68;b.position.y+=.075*sin(t*4);lamp.visible=false;restore=true
   r.rotation.set(-1.7+.6*sin(t*5),0,-.69-.53*cos(t*5));l.rotation.set(-1.7+.6*sin(t*5),0,.69+.53*cos(t*5));return
  }
  if(swing&&s.mode==='play'){
   hammer.visible=true;lamp.visible=false;restore=true
   const a=swing,k=a.t/a.length,side=combo===1?-1:1,wind=min(1,k/.34),fall=min(1,max(0,(k-.34)/.22)),end=min(1,(1-k)/.38)
   r.rotation.set((-.54-2.34*wind+2.28*fall)*end,side*(.6-1.2*fall)*end,-.29)
   l.rotation.x=-.75*wind;b.rotation.y=side*(.55-1.01*fall)*end;b.rotation.x=(-.17+.55*fall)*end
   b.position.y-=.17*sin(PI*k);p.root.rotation.y=a.dir
   if(k>.31&&k<.73){
    arc.visible=true;arc.position.set(s.px,s.py+.88,s.pz)
    arc.rotation.set(-PI/2+.23*side,a.dir-PI/2+.8*(k-.49),0,'YXZ')
    arc.material.opacity=.79*sin((k-.31)/.42*PI);arc.scale.setScalar(a.power?3.2:1.66+k)
   }
  }else if(hurt)b.rotation.x=-.29*hurt
 }
 function walk(u,v,dt,speed,r){
  const d=dist(u,v)
  u.group.rotation.y=angle(u,v)
  if(d<=r)return false
  const a=min(d-r,speed*dt)/d
  let nx=u.x+(v.x-u.x)*a,nz=u.z+(v.z-u.z)*a
  if(h.pushClear)[nx,nz]=h.pushClear(nx,nz)
  if(w.getWalkHeight(nx,nz)<.38)return true
  u.x=nx;u.z=nz;u.moving=true
  return true
 }
 function animate(u,dt,t,foe=false){
  const {group:g,kit}=u,{neck,arms,legs}=g.userData.rig
  u.y=w.getWalkHeight(u.x,u.z)
  const step=u.moving?sin(t*10+u.phase)*.54:0
  const lift=u.wind>0?1:Math.max(0,u.swing/.31)
  g.visible=true;g.position.set(u.x,u.y+abs(step)*.19+.015*sin(2*t),u.z)
  neck.rotation.x=u.stun?-.38:lift*.19;g.rotation.z=u.stun?.19:step*.07
  for(let i=0;i<2;i++){
   legs[i].position.z=.074+step*(i?-.28:.28)
   arms[i].rotation.set((i?step:-step)*.74-.34,0,0)
  }
  if(u.role==='archer'||u.role==='slinger'){
   arms[0].rotation.x=-1.33;arms[1].rotation.set(-1.42-lift*.53,-.53,.62*lift)
   kit.left.rotation.x=1.33
  }else{
   arms[1].rotation.set(u.wind?-2.68:u.swing?-.69-lift*.82:-.64+.28*step,0,-.3*lift)
   arms[0].rotation.x=u.role==='shield'||u.role==='shield_pirate'||u===hero?-1.12:-.32-step
  }
  if(kit?.cape)kit.cape.rotation.x=.25+.32*abs(step)+.12*sin(t*4)
  react(u,dt,t)
  if(u.bar)u.bar(raid?u.hp/u.max:-1,camera)
  if(foe){
   u.arc.visible=!!u.wind||u.swing>.15
   if(u.arc.visible){
    u.arc.position.set(u.x,u.y+(u.wind?.13:.72),u.z)
    u.arc.rotation.set(-PI/2,g.rotation.y-PI/2,0,'YXZ');u.arc.scale.setScalar(u.role==='slinger'||u.role==='bomber'?1.15:u.role==='chief'?2.7:2.2)
    u.arc.material.opacity=u.wind?.38+.19*sin(24*t):.88
   }
  }
 }
 function shoot(u,v,hostile,dmgOverride){
  let a=shots.find(a=>!a.mesh.visible)
  if(!a){a={mesh:G.arrow(scene)};shots.push(a)}
  Object.assign(a,{v,hostile,dmg:dmgOverride||(hostile?10:16),t:0,duration:max(.19,dist(u,v)/13),x:u.x,y:u.y+.95,z:u.z,tx:v.x,ty:v.y+.7,tz:v.z})
  a.mesh.visible=true;a.mesh.position.set(a.x,a.y,a.z);a.mesh.lookAt(a.tx,a.ty+1,a.tz)
 }
 function lobBomb(u,v){
  let b=bombs.find(o=>!o.mesh.visible)
  if(!b){
   const rMesh=new THREE.Mesh(new THREE.RingGeometry(1.75,2.05,28),new THREE.MeshBasicMaterial({color:0xff5942,transparent:true,opacity:.78,side:THREE.DoubleSide,depthWrite:false}))
   rMesh.rotation.x=-PI/2;rMesh.visible=false;scene.add(rMesh)
   b={mesh:G.bomb(scene),ring:rMesh}
   bombs.push(b)
  }
  const ty=w.getWalkHeight(v.x,v.z)
  Object.assign(b,{t:0,duration:1.15,x:u.x,y:u.y+1.0,z:u.z,tx:v.x,ty,tz:v.z})
  b.mesh.visible=b.ring.visible=true
  b.ring.position.set(v.x,ty+.08,v.z)
 }
 function flight(dt){
  for(const a of shots)if(a.mesh.visible&&raid){
   const k=min(1,(a.t+=dt)/a.duration),{v,mesh:m}=a
   const x=a.x+(a.tx-a.x)*k,y=a.y+(a.ty-a.y)*k+3*k*(1-k),z=a.z+(a.tz-a.z)*k
   m.lookAt(x,y,z);m.position.set(x,y,z)
   if(k===1){
    m.visible=false
    if(v.hp&&dist(v,m.position)<1.5&&(v!==me||s.pyOff<.88))strike(v,a.dmg,!a.hostile)
   }
  }
  for(const b of bombs)if(b.mesh.visible&&raid){
   const k=min(1,(b.t+=dt)/b.duration)
   const x=b.x+(b.tx-b.x)*k,y=b.y+(b.ty-b.y)*k+4.2*k*(1-k),z=b.z+(b.tz-b.z)*k
   b.mesh.position.set(x,y,z);b.mesh.rotation.x+=dt*8
   b.ring.scale.setScalar(.55+.45*k)
   if(k===1){
    b.mesh.visible=b.ring.visible=false
    ring(b.tx,b.ty+.1,b.tz,0xff6a3d,2.4);burst(b.tx,b.ty+.5,b.tz,0xff9642,16,1.2,true);A.playFirework();shake(.12)
    if(dist(me,{x:b.tx,z:b.tz})<2.2&&s.pyOff<.9)damage(15)
    for(const g of guards.filter(active))if(dist(g,{x:b.tx,z:b.tz})<2.2)strike(g,15,false)
   }
  }
 }
 function fight(u,targets,dt,hostile=false){
  const ranger=u.role==='archer'||u.role==='slinger',bomber=u.role==='bomber',med=u.role==='medic',boss=u.role==='chief'
  const radius=ranger?9.5:bomber?7.5:med?5.5:u===hero?3.1:boss?2.1:1.68
  if(u.wind){
   u.wind=max(0,u.wind-dt)
   if(!u.wind){
    u.swing=.31;u.cd=u===hero?.48:med?4:bomber?2.6:u.civil?2.6:hostile?1.6:1.05
    const v=u.target
    if(!v?.hp||!targets.includes(v))return
    if(med){
     if(v===me)heal(15);else v.hp=min(v.max,v.hp+18)
     ring(v.x,v.y,v.z,0x8af9cb,1.6);return
    }
    if(bomber)return lobBomb(u,v)
    if(ranger)return shoot(u,v,hostile)
    if(dist(u,v)>radius+.68||cos(angle(u,v)-u.group.rotation.y)<.25||v===me&&s.pyOff>.88)return
    if(u===hero){
     ring(u.x,u.y,u.z,0x73e5ff,3.6)
     for(const e of targets)if(dist(u,e)<3.6)strike(e,46,true,true)
    }else strike(v,hostile?(boss?20:10):(u.civil?5:14),!hostile)
   }
   return
  }
  const v=med?targets.filter(o=>o.hp<o.max).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]:
   (ranger&&!hostile&&targets.find(e=>e.carrying))||nearest(targets,u)
  if(!v)return
  if(walk(u,v,dt,u===hero?6.2:u.civil?1.9:hostile?(boss?1.85:2.05):3.0,radius)||u.cd>0)return
  u.target=v;u.wind=hostile?(boss?1.05:bomber?.95:.72):u===hero?.24:.36
 }
 function moveUnit(u,dt){
  u.moving=false
  for(const key of ['swing','cd','stun'])u[key]=max(0,(u[key]||0)-dt)
 }
 function defend(dt,t){
  // ZZJ automatically joins combat whenever following the player OR nearby the fight!
  if(!hero?.group.visible){
   const zz=villagers.find(v=>v.id==='zzj')
   const zzFollow=!!(h.zzjFollowing&&h.zzjFollowing())
   const zzNear=zz&&zz.group.visible&&(dist(zz,me)<22||live().some(e=>dist(zz,e)<20))
   if(zzFollow||(!raid.drill&&zzNear)){
    const sx=zz&&zz.group.visible?zz.x:s.px+1.1,sz=zz&&zz.group.visible?zz.z:s.pz+.7
    summon(sx,sz)
    ring(hero.x,hero.y,hero.z,0x99eaff,3.6);burst(hero.x,hero.y+1,hero.z,0xb1faff,20,1.2,true)
    voice(hero,raid.drill?'我也来一起练手！':'扬扬别怕，交给我一起打！','rescue')
   }
  }
  const allies=guards.filter(active)
  if(hero?.group.visible)allies.push(hero)
  const targetObj=raid.drill?coast:vault
  const nearFight=live().some(e=>dist(e)<18)||dist(targetObj)<18
  const present=nearFight&&!wet&&!inside()
  if(present)saveMe()
  for(const u of servants)if(active(u)&&!raid.drill&&live().some(e=>dist(u,e)<8))allies.push(u)
  for(const u of allies){
   moveUnit(u,dt)
   if(!u.stun){
    if(u.civil&&u.hp<u.max*.5)walk(u,{x:u.x,z:-24},dt,2.7,.4)
    else fight(u,u.role==='medic'?(present?[me,...allies]:allies):live(),dt)
   }
   animate(u,dt,t)
  }
  if(!raid.drill&&w.turrets){
   for(const tr of w.turrets){
    if(!tr.active)continue
    tr.cd=max(0,(tr.cd||0)-dt)
    const foe=nearest(live(),tr,15.5)
    if(foe&&tr.group?.userData.turretHead){
     tr.group.userData.turretHead.rotation.y=angle(tr,foe)
     if(tr.cd<=0){
      tr.cd=2.15
      shoot({x:tr.x,y:tr.y+1.4,z:tr.z},foe,false,15)
      A.playDash()
     }
    }
   }
  }
  const vt=vaultTiers[min(2,D.vaultLv-1)]
  const lockDur=raid.drill?4:vt.lockSec
  for(const u of live()){
   moveUnit(u,dt)
   if(!u.stun){
    if(u.role==='thief'){
     if(u.carrying){
      if(raid.drill){
       if(!walk(u,boat,dt,1.35,.5))return finish('stolen')
      }else{
       const backWp=u.wp>0?raidPath[u.wp-1]:boat
       if(!walk(u,backWp,dt,1.65,1.2)){
        if(u.wp>0)u.wp--
        else return finish('stolen')
       }
      }
     }else{
      const goalPt=raid.drill?coast:raidPath[min(raidPath.length-1,u.wp||0)]
      if(!walk(u,goalPt,dt,raid.drill?1.3:1.85,goalPt===targetObj?.95:1.6)){
       if(!raid.drill&&u.wp<raidPath.length-1){u.wp++}
       else{
        u.looting+=dt;u.group.rotation.y=t*3
        if(u.looting>=lockDur){u.carrying=true;u.kit.bag.visible=true;toast('金库被撬开了！快在盗贼逃回南岸船前截住他！');A.playBell()}
       }
      }
     }
    }else{
     const targets=allies.filter(o=>o.hp>0&&dist(u,o)<14)
     if(present&&dist(u)<14)targets.push(me)
     if(!targets.length){
      u.wind=0
      const goalPt=raid.drill?coast:raidPath[min(raidPath.length-1,u.wp||0)]
      if(!walk(u,goalPt,dt,2.05,1.8)&&!raid.drill&&u.wp<raidPath.length-1)u.wp++
     }else fight(u,targets,dt,true)
     if(!raid)return
    }
   }
   animate(u,dt,t,true)
  }
  flight(dt)
  if(!raid)return
  if(!live().length)return finish('win')
  if((raid.time-=dt)<=0)finish(live().some(u=>u.carrying)||!raid.drill?'stolen':'timeout')
 }
 function swim(x,z){
  if(s.mode!=='play'||s.mounted||s.pyOff>0||s.dashTimer>0||swing||h.food()||h.race())return false
  const k=here()
  if(k<0?(z<44||z>58||x<-10||x>5):hypot(x-VOYAGE.islands[k][1],z-VOYAGE.islands[k][2])>49)return false
  if(!wet){shore={x:s.px,z:s.pz};rise();wet=true;s.sprinting=false;toast('下水了　·　按 U 返回岸边')}
  s.px=x;s.pz=z;s.py=-.72
  return true
 }
 function shoreUp(){
  if(!wet||!shore)return
  wet=false;grace=2;travel(shore.x,shore.z,'回到岸边');s.energy=max(5,s.energy-6)
 }
 function exposure(dt,t){
  if(s.py>=.38)wet=false
  if(wet){
   air=max(0,air-dt);s.energy=max(0,s.energy-6*dt);L.cold=min(100,L.cold+dt*1.55)
   if((foam-=dt)<0){foam=.56;ring(s.px,.06,s.pz,0xa5edff,1.2)}
  }else air=min(16,air+dt*4)
  if(!air&&wet){D.drownTick=(D.drownTick||0)+dt}else D.drownTick=0
  D.hunger=s.hunger<=1?D.hunger+dt:0
  D.ill=L.health<24?D.ill+dt:0
  D.coldTick=L.cold>=88?((D.coldTick||0)+dt):0
  if(!hurt){
   if(D.drownTick>=2.0){D.drownTick=0;damage(5,true,'溺水')}
   else if(D.coldTick>=4.0){D.coldTick=0;damage(5,true,'严寒')}
   else if(D.hunger>=28){D.hunger=24;damage(5,true,'饥饿')}
   else if(D.ill>=24){D.ill=20;damage(5,true,'重病')}
   else if(!wet&&!raid&&h.rest()&&s.hunger>5&&L.health>=24&&L.cold<80)heal(dt*(h.rest().type==='spa'?3.2:1.4))
  }
 }
 function tick(dt,t){
  if(D.day!==s.day)payroll()
  if(vaultMesh?.userData.crest){vaultMesh.userData.crest.rotation.y=t*1.6}
  if(dt<=0||s.mode!=='play')return
  for(const u of guards)if(!raid&&active(u)){
   if(here()>=0){u.group.visible=false;continue}
   const x=(u.j-5)*4.5+u.i*2.6+sin(t*.45+u.j),z=u.i===0?-22:26+(u.j-4)*2.0
   if(!u.group.visible||dist(u,{x,z})>26)init(u,x,z)
   moveUnit(u,dt);walk(u,{x,z},dt,.65,.06);animate(u,dt,t)
  }
  if((captionTime-=dt)<=0)caption.hidden=true
  chain=max(0,chain-dt);skill=max(0,skill-dt);hurt=max(0,hurt-dt);shield=max(0,shield-dt);grace=max(0,grace-dt)
  exposure(dt,t)
  if(keys.has('KeyX')&&raid)attack()
  hammerTick(dt)
  if(raid||warn){
   boatMesh.visible=true;boatMesh.position.set(-1,.3+.11*sin(t*2),53+warn*.44);boatMesh.rotation.z=.035*sin(t)
  }
  if(raid)defend(dt,t)
  else if(warn>0){const old=ceil(warn);warn=max(0,warn-dt);if(old!==ceil(warn)&&[10,5,3,2,1].includes(ceil(warn)))A.playBell();if(!warn)start()}
  else if(!inside()&&here()<0&&!wet&&!h.rest()&&!h.race()&&!h.photo()&&D.hp>45&&(D.wait-=dt)<=0){
   warn=26+ceil(dist(coast)/4.2);A.playBell();voice(villagers.find(v=>v.id==='town0_0'),'黑帆靠近！他们直奔城堡门口的皇家金库来了！','rescue')
  }
 }
 function hud(show){
  caption.hidden=!(show&&captionTime>0)
  heart.hidden=!show;fill.style.width=D.hp+'%';heart.title='生命 '+ceil(D.hp)+' / 100'
  banner.hidden=!show||!(wet||raid||warn)
  if(banner.hidden)return
  const thief=live().find(u=>u.role==='thief')
  const lead=thief||live()[0]||(raid?.drill?coast:vault)
  const lockDur=raid?.drill?4:vaultTiers[min(2,D.vaultLv-1)].lockSec
  status.textContent=wet?'气息 '+ceil(air)+' 秒　♥ '+ceil(D.hp):warn?'黑帆靠近　'+ceil(warn)+' 秒':
   (raid.drill?'演练':raid.wlabel)+'　余 '+live().length+' 人　♥ '+ceil(D.hp)+(thief?.carrying?'　盗贼携款逃跑中！':thief?.looting?'　撬金库 '+Math.min(100,Math.floor(thief.looting/lockDur*100))+'%':'')
  ok.hidden=!wet;leave.hidden=!raid?.drill
  direction.hidden=wet||dist(lead)<5
  if(!direction.hidden){
   status.textContent+='　目标 '+ceil(dist(lead))+' m'
   direction.style.transform='rotate('+(atan2(lead.x-s.px,s.pz-lead.z)+s.camYaw-PI/2)+'rad)'
  }
  pulse.hidden=wet||!raid;pulse.disabled=skill>0||s.energy<14;pulse.textContent=skill?'震地 '+ceil(skill):'震地 K'
 }
 function key(k){
  if(k==='KeyU'&&wet){shoreUp();return true}
  if(k==='KeyN'){roster();return true}
  if(wet&&['KeyR','KeyE','KeyH','KeyC','KeyF','KeyV','Space','KeyX','KeyK'].includes(k))return true
  if(k==='KeyX'){if(raid)keys.add(k);attack();return true}
  if(k==='KeyK'){attack(true);return true}
  return false
 }
 function getCombatActors(){
  const out=[]
  for(const u of guards)if(u.group.visible)out.push(u)
  for(const u of enemies)if(u.group.visible&&u.hp>0)out.push(u)
  if(hero?.group.visible)out.push(hero)
  return out
 }
 return {tick,snapshot,resume,hud,key,roster,pose,react,attack,hasChef,swim,heal,payroll,openVault,vaultInterest,repairOne,repairAllFree,voice,getCombatActors,get wet(){return wet},get inBattle(){return raid&&!raid.drill},get fighting(){return !!(raid||warn)}}
}
