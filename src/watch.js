window.IsleWatch=function(ctx,h){
 'use strict'
 const {state:s,world:w,scene,camera,princess:p,villagers,servants,keys,AUDIO:A,addCamShake:shake,spawnFloatingText:float,evaluateAchievements}=ctx
 const {L,btn,el,speak,panel,modal,close,save,xp,add,toast,inside,here,travel,rise,ride,burst,ring,town}=h
 const {min,max,ceil,abs,hypot,sin,cos,PI,atan2,random}=Math,G=IsleGear
 const D=L.watch=Object.assign({crew:{},hp:100,day:s.day,wait:250+random()*130,wins:0,drills:0,hunger:0,ill:0,forge:0},L.watch)
 const me={get x(){return s.px},get z(){return s.pz},get y(){return s.py},get hp(){return D.hp},max:100}
 const dist=(a,b=me)=>hypot(a.x-b.x,a.z-b.z),angle=(a,b)=>atan2(b.x-a.x,b.z-a.z)
 const nearest=(arr,a=me,r=Infinity)=>{let best;for(const b of arr){const d=dist(a,b);if(d<r){best=b;r=d}}return best}
 const coast={x:-1,z:37},boat={x:-1,z:47},party=[],guards=[],enemies=[],shots=[],pool=[]
 const hammer=G.hammer(p.rig.rightArm),arc=G.arc(scene),boatMesh=G.ship(scene),chest=G.chest(scene)
 const body=document.body,caption=el(body,'div','','caption6'),banner=el(body,'div','','watch6')
 const status=el(banner,'span',''),ok=btn(banner,'上岸 U',shoreUp),direction=el(banner,'i','➤'),leave=btn(banner,'结束演练',()=>finish('practice')),pulse=btn(banner,'震地',()=>attack(true))
 const heart=el(document.getElementById('vitals'),'div','','heart6'),fill=el(heart,'i','')
 caption.hidden=banner.hidden=heart.hidden=true
 let raid=null,warn=0,hero=null,shield=0,captionTime=0,wet=false,air=16,shore=null,foam=0,skill=0,combo=0,chain=0,swing=null,hurt=0,grace=0
 function voice(v,line,mode){
  caption.replaceChildren();el(caption,'small',v.id==='zzj'?'ZZJ':v.name.split('·').at(-1).trim());el(caption,'span',line)
  caption.hidden=false;captionTime=2.24;speak(v,line,mode)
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
  ['shield','盾卫','折锋 朔风 银川',46,132,0x305882,'前排拦截，盾牌减伤'],
  ['archer','弓手','流羽 林鸢 鹿鸣',56,78,0x327b65,'优先瞄准背着钱袋的盗贼'],
  ['medic','医师','晚晴 甘草 清和',48,72,0xf3ebe0,'每四秒为伤势最重的队友治疗']
 ]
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
  modal('南岸守备所　·　'+s.coins+' 金',[{id:'def',label:'守备'},{id:'work',label:'庄园'},{id:'list',label:'在册'},{id:'sea',label:'海防'}],tab,(parent,t)=>{
   const d=el(parent,'div','','paper')
   if(t==='sea'){
    el(d,'h3','潮汐演练　·　胜场 '+D.drills)
    el(d,'p','按住 X 连锤，K 震地，V 避开红圈。拦下背着钱袋的人。')
    btn(d,dist(coast)>8?'给南岸引路':'开始演练',()=>{close();if(dist(coast)>8)h.route(-1,37,'南岸演练场');else start(true)},'gold',!!raid||!!warn||wet||h.race())
    el(d,'p','实战守住南岸 '+D.wins+' 次　·　'+(L.people.zzj.aff>=40?'星铠誓约已生效':'ZZJ 好感达到 40 可解锁星铠救援'))
    el(d,'p','发现黑帆后，守卫会自行迎敌。若盗贼带着钱袋逃回船上，最多损失 21 金。')
    if(D.forge<3)btn(d,'锤子强化 · 3 紫晶 + 2 暖木',()=>{s.bag.crystal-=3;s.bag.wood-=2;D.forge++;save();roster(t)},'',!(s.bag.crystal>=3&&s.bag.wood>=2))
    el(d,'small','锤子 +'+D.forge+'　·　每级增加 3 点伤害。演练不会受伤或丢钱。')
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
   if(u.hp<u.max)btn(d,'药水治疗 +45',()=>{s.bag.potion--;u.hp=min(u.max,u.hp+45);refresh()},'',!s.bag.potion||!!raid)
   el(d,'p','清晨恢复一半生命。休班期间合约照常计时，到期余额不足会停工。')
  })
 }
 const live=()=>enemies.filter(u=>u.hp>0)
 function init(u,x,z){
  Object.assign(u,{x,z,y:w.getWalkHeight(x,z),moving:false,wind:0,swing:0,cd:.5,stun:0,target:null,looting:0,carrying:false})
  if(u.kit?.bag)u.kit.bag.visible=false
  u.group.position.set(x,u.y,z);u.group.visible=true
  return u
 }
 function start(drill=false,resume=null){
  if(raid||drill&&(wet||h.race()))return
  warn=0
  const rank=resume?resume.rank:drill?0:min(3,Math.floor(D.wins/2)+Number(L.visits.length>1))
  raid={drill,time:90,kills:0,rank}
  if(!drill)D.wait=420+random()*360
  const roles=['raider','thief',...(drill?[]:['slinger']),...(rank>=2?['chief']:[]),...(rank>=3?['raider']:[])]
  roles.forEach((role,i)=>{
   let u=pool[i]
   if(!u){
    u=pool[i]=figure(role,i,role==='chief'?0x7a293f:0x5d3842,0x35293d,'top')
    u.bar=G.bar(u.group,1.77,0xff6d57);u.arc=G.arc(scene);u.arc.material.color.setHex(0xff7659)
    u.max=[58,44,45,102,62][i];u.group.scale.setScalar(role==='chief'?1.18:1.04)
   }
   u.hp=u.max;enemies.push(init(u,[1,-4,3,-1,-6][i],45+(i%2)));u.group.rotation.y=PI
  })
  for(const [i,u] of guards.filter(active).entries())init(u,-3+i%5,36-Math.floor(i/5))
  chest.position.set(coast.x,w.getWalkHeight(coast.x,coast.z),coast.z);chest.visible=boatMesh.visible=true
  if(resume){
   Object.assign(raid,{time:resume.time,kills:resume.kills})
   enemies.forEach((u,i)=>{
    const e=resume.foes[i];if(!e)return
    Object.assign(u,{x:e.x,z:e.z,hp:e.hp,carrying:e.carrying,looting:e.looting})
    u.group.visible=u.hp>0;if(u.kit.bag)u.kit.bag.visible=u.carrying
   })
   for(const u of guards.filter(active))if(resume.team[u.id])init(u,...resume.team[u.id])
   if(resume.hero)summon(...resume.hero)
  }
  toast(drill?'演练开始　·　拦住盗贼':'海盗登陆了！守住南岸的金箱');A.playBell();save()
 }
 function snapshot(){
  D.warning=warn
  D.battle=raid&&!raid.drill?{rank:raid.rank,time:raid.time,kills:raid.kills,
   foes:enemies.map(({x,z,hp,carrying,looting})=>({x,z,hp,carrying,looting})),
   team:Object.fromEntries(guards.filter(active).map(u=>[u.id,[u.x,u.z]])),
   hero:hero?.group.visible?[hero.x,hero.z]:null}:null
 }
 function resume(){
  if(D.battle)start(false,D.battle)
  else if(D.warning)warn=D.warning
 }
 function finish(reason){
  const r=raid
  if(!r&&!warn)return
  if(!r||!r.drill)D.wait=420+random()*360
  for(const u of enemies){u.group.visible=u.arc.visible=false}
  for(const a of shots)a.mesh.visible=false
  for(const u of party){u.bar(-1,camera);u.wind=u.swing=u.stun=0}
  if(hero)hero.group.visible=false
  enemies.length=0;chest.visible=boatMesh.visible=false;warn=0;raid=null
  if(reason==='win'&&r){
   if(r.drill){D.drills++;toast('演练成功'+(D.drills===1?'　·　首次奖励药水 ×1':''));if(D.drills===1)add('potion',1)}
   else{
    const reward=32+r.kills*9;D.wins++;s.coins+=reward;xp(18+r.kills*3);add('potion',1)
    if(D.wins%3===0)add('crystal',3)
    toast('南岸安全了　+'+reward+' 金　药水 ×1'+(D.wins%3===0?'　紫晶 ×3':''))
   }
   A.playFanfare()
  }else if(reason==='stolen'&&r){
   const loss=r.drill?0:min(s.coins,12+r.rank*3);s.coins-=loss
   toast(r.drill?'演练结束　·　盗贼逃走了':'盗贼乘船逃走，损失 '+loss+' 金')
  }else if(reason!=='down')toast('船帆消失在了雾里')
  payroll();save()
 }
 let knight
 function saveMe(){
  if(!raid||raid.drill||D.hp>30||L.people.zzj.aff<40||hero?.group.visible||D.saved===s.day)return
  D.saved=s.day
  summon(s.px+.85,s.pz+.65)
  shield=6;heal(36);hero.cd=.1
  ring(hero.x,hero.y,hero.z,0x99eaff,5.3);burst(hero.x,hero.y+1,hero.z,0xb1faff,34,1.6,true)
  voice(hero,'扬扬，站我身后！','rescue');A.playFanfare()
 }
 function summon(x,z){
  knight??=figure('hero',0,0x1f355e,0x84c6ef,'top')
  if(!knight.styled){G.portrait(knight.group,true);knight.styled=true}
  hero=init(knight,x,z);hero.group.scale.setScalar(1.21);hero.hp=hero.max=999;hero.id='zzj';hero.name='ZZJ'
 }
 function heal(n){D.hp=min(100,D.hp+n)}
 function damage(n,danger=false){
  if(grace||raid?.drill&&!danger||(!danger&&(shield||hurt||s.dashTimer>0)))return
  D.hp=max(0,D.hp-n);hurt=.67;shake(.082)
  float(s.px,s.py+1.6,s.pz,'−'+n,false)
  if(raid&&!danger)saveMe()
  if(!D.hp){
   const fee=min(s.coins,18);s.coins-=fee;s.energy=43;s.hunger=max(36,s.hunger);s.mood=max(0,s.mood-8)
   L.health=max(56,L.health);L.cold=0;D.hp=65;grace=12;wet=false;air=16;D.hunger=D.ill=0;swing=null
   if(raid?.drill)finish("practice");travel(3,-29,'白芷送你回到了城堡');toast('休养一会儿吧　·　诊金 '+fee+' 金')
  }
 }
 function strike(u,n,enemy=false){
  if(!u||u.hp<=0||u===hero||u.id==='zzj')return
  if(u===me){damage(n);return}
  if(!enemy&&raid?.drill)return
  if(u.role==='shield')n=ceil(n*.62)
  u.hp=max(0,u.hp-n);u.stun=.17
  burst(u.x,u.y+.83,u.z,enemy?0xffbc59:0xff937e,8,.44,true)
  float(u.x,u.y+1.47,u.z,'−'+n,n>=30)
  if(!u.hp){
   u.group.visible=false;if(u.arc)u.arc.visible=false
   if(enemy){raid.kills++;ring(u.x,u.y,u.z,0xffdfaa,1.2)}
   else{u.working=false;toast(u.name+' 负伤休养，明早恢复')}
  }
 }
 function tease(u){
  if(!u||dist(u)>2.75||!u.group.visible)return
  if(u.id==='zzj'){
   u.refuse=1.35;u.photo=1.4
   voice(u,'不可以哦','refuse');return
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
  if(power&&(skill||s.energy<12)){if(!skill)toast('震地需要 12 精力');return}
  if(s.mounted)ride(false);rise()
  if(power){s.energy-=12;skill=5}
  const enemy=nearest(live(),me,3.4)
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
   const heavy=a.power||combo===2,range=a.power?4.6:2.72
   const targets=live().filter(u=>dist(u)<range&&(a.power||cos(angle(me,u)-a.dir)>.17))
   if(a.target?.id==='zzj'){tease(a.target);keys.delete('KeyX')}
   if(a.power)ring(s.px,s.py+.15,s.pz,0xffc964,4.6)
   if(targets.length){
    for(const u of targets){
     strike(u,(a.power?36:heavy?30:18)+3*D.forge,true)
     if(heavy){u.stun=.58;u.wind=0;u.z=min(46,u.z+.52*cos(angle(me,u)));u.x=min(5,u.x+.52*sin(angle(me,u)))}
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
  const nx=u.x+(v.x-u.x)*a,nz=u.z+(v.z-u.z)*a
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
   arms[0].rotation.x=u.role==='shield'||u===hero?-1.12:-.32-step
  }
  if(kit?.cape)kit.cape.rotation.x=.25+.32*abs(step)+.12*sin(t*4)
  react(u,dt,t)
  if(u.bar)u.bar(raid?u.hp/u.max:-1,camera)
  if(foe){
   u.arc.visible=!!u.wind||u.swing>.15
   if(u.arc.visible){
    u.arc.position.set(u.x,u.y+(u.wind?.13:.72),u.z)
    u.arc.rotation.set(-PI/2,g.rotation.y-PI/2,0,'YXZ');u.arc.scale.setScalar(u.role==='slinger'?1:2.24)
    u.arc.material.opacity=u.wind?.38+.19*sin(24*t):.88
   }
  }
 }
 function shoot(u,v,hostile){
  let a=shots.find(a=>!a.mesh.visible)
  if(!a){a={mesh:G.arrow(scene)};shots.push(a)}
  Object.assign(a,{v,hostile,t:0,duration:max(.19,dist(u,v)/12),x:u.x,y:u.y+.84,z:u.z,tx:v.x,ty:v.y+.7,tz:v.z})
  a.mesh.visible=true;a.mesh.position.set(a.x,a.y,a.z);a.mesh.lookAt(a.tx,a.ty+1,a.tz)
 }
 function flight(dt){
  for(const a of shots)if(a.mesh.visible&&raid){
   const k=min(1,(a.t+=dt)/a.duration),{v,mesh:m}=a
   const x=a.x+(a.tx-a.x)*k,y=a.y+(a.ty-a.y)*k+3*k*(1-k),z=a.z+(a.tz-a.z)*k
   m.lookAt(x,y,z);m.position.set(x,y,z)
   if(k===1){
    m.visible=false
    if(v.hp&&dist(v,m.position)<1.3&&(v!==me||s.pyOff<.88))strike(v,a.hostile?6:16,!a.hostile)
   }
  }
 }
 function fight(u,targets,dt,hostile=false){
  const ranger=u.role==='archer'||u.role==='slinger',med=u.role==='medic',boss=u.role==='chief'
  const radius=ranger?9:med?5:u===hero?3:1.63
  if(u.wind){
   u.wind=max(0,u.wind-dt)
   if(!u.wind){
    u.swing=.31;u.cd=u===hero?.44:med?4:u.civil?2.6:hostile?1.52:1
    const v=u.target
    if(!v?.hp||!targets.includes(v))return
    if(med){
     if(v===me)heal(12);else v.hp=min(v.max,v.hp+14)
     ring(v.x,v.y,v.z,0x8af9cb,1.6);return
    }
    if(ranger)return shoot(u,v,hostile)
    if(dist(u,v)>radius+.63||cos(angle(u,v)-u.group.rotation.y)<.28||v===me&&s.pyOff>.88)return
    if(u===hero){
     ring(u.x,u.y,u.z,0x73e5ff,3.6)
     for(const e of targets)if(dist(u,e)<3.6)strike(e,82,true)
    }else strike(v,hostile?boss?12:8:u.civil?3:13,!hostile)
   }
   return
  }
  const v=med?targets.filter(o=>o.hp<o.max).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]:
   (ranger&&!hostile&&targets.find(e=>e.carrying))||nearest(targets,u)
  if(!v)return
  if(walk(u,v,dt,u===hero?6:u.civil?1.9:hostile?1.7:2.85,radius)||u.cd>0)return
  u.target=v;u.wind=hostile?boss?1.02:.7:u===hero?.22:.36
 }
 function moveUnit(u,dt){
  u.moving=false
  for(const key of ['swing','cd','stun'])u[key]=max(0,(u[key]||0)-dt)
 }
 function defend(dt,t){
  const allies=guards.filter(active)
  if(hero?.group.visible)allies.push(hero)
  const present=dist(coast)<15&&!wet
  if(present)saveMe()
  for(const u of servants)if(active(u)&&!raid.drill&&dist(u,coast)<9)allies.push(u)
  for(const u of allies){
   moveUnit(u,dt)
   if(!u.stun){
    if(u.civil&&u.hp<u.max*.5)walk(u,{x:u.x,z:26},dt,2.7,.4)
    else fight(u,u.role==='medic'?(present?[me,...allies]:allies):live(),dt)
   }
   animate(u,dt,t)
  }
  for(const u of live()){
   moveUnit(u,dt)
   if(!u.stun){
    if(u.role==='thief'){
     if(u.carrying){
      if(!walk(u,boat,dt,1.29,.45))return finish('stolen')
     }else if(!walk(u,coast,dt,1.23,.78)){
      u.looting+=dt;u.group.rotation.y=t*3
      if(u.looting>=4){u.carrying=true;u.kit.bag.visible=true;toast('钱袋被拿走了，截住盗贼！')}
     }
    }else{
     const targets=allies.filter(o=>o.hp>0)
     if(present)targets.push(me)
     if(!targets.length){u.wind=0;walk(u,coast,dt,1.69,1.26)}
     else fight(u,targets,dt,true)
     if(!raid)return
    }
   }
   animate(u,dt,t,true)
  }
  flight(dt)
  if(!raid)return
  if(!live().length)return finish('win')
  if((raid.time-=dt)<=0)finish(live().some(u=>u.carrying)?'stolen':'timeout')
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
   air=max(0,air-dt);s.energy=max(0,s.energy-6*dt);L.cold=min(100,L.cold+dt*1.45)
   if((foam-=dt)<0){foam=.56;ring(s.px,.06,s.pz,0xa5edff,1.2)}
  }else air=min(16,air+dt*4)
  D.hunger=s.hunger<=1?D.hunger+dt:0;D.ill=L.health<24?D.ill+dt:0
  if(!hurt){
   if(!air&&wet)damage(5,true)
   else if(D.hunger>28||D.ill>24)damage(1,true)
   else if(!wet&&!raid&&h.rest()&&s.hunger>5&&L.health>=24)heal(dt*(h.rest().type==='spa'?3:1.1))
  }
 }
 function tick(dt,t){
  if(D.day!==s.day)payroll()
  if(dt<=0||s.mode!=='play')return
  for(const u of guards)if(!raid&&active(u)){
   if(dist(coast)>49){u.group.visible=false;continue}
   const x=-5+u.i*3+(u.j-4)*1.1+sin(t*.45+u.j),z=31+(u.j-4)*1.8
   if(!u.group.visible||dist(u,coast)>16)init(u,x,z)
   moveUnit(u,dt);walk(u,{x,z},dt,.62,.04);animate(u,dt,t)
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
   warn=22+ceil(dist(coast)/3.8);A.playBell();voice(villagers.find(v=>v.id==='town0_0'),'黑帆！他们冲着南岸的金箱来了。','rescue')
  }
 }
 function hud(show){
  caption.hidden=!(show&&captionTime>0)
  heart.hidden=!show;fill.style.width=D.hp+'%';heart.title='生命 '+ceil(D.hp)+' / 100'
  banner.hidden=!show||!(wet||raid||warn)
  if(banner.hidden)return
  const thief=live().find(u=>u.role==='thief')
  status.textContent=wet?'气息 '+ceil(air)+' 秒　♥ '+ceil(D.hp):warn?'黑帆靠近　'+ceil(warn)+' 秒':
   (raid.drill?'演练':'南岸')+'　'+live().length+' 人　♥ '+ceil(D.hp)+(thief?.carrying?'　追钱袋！':thief?.looting?'　开箱 '+Math.floor(thief.looting*25)+'%':'')
  ok.hidden=!wet;leave.hidden=!raid?.drill
  direction.hidden=wet||dist(coast)<5
  if(!direction.hidden){
   status.textContent+='　南岸 '+ceil(dist(coast))+' m'
   direction.style.transform='rotate('+(atan2(coast.x-s.px,s.pz-coast.z)+s.camYaw-PI/2)+'rad)'
  }
  pulse.hidden=wet||!raid;pulse.disabled=skill>0||s.energy<12;pulse.textContent=skill?'震地 '+ceil(skill):'震地 K'
 }
 function key(k){
  if(k==='KeyU'&&wet){shoreUp();return true}
  if(k==='KeyN'){roster();return true}
  if(wet&&['KeyR','KeyE','KeyH','KeyC','KeyF','KeyV','Space','KeyX','KeyK'].includes(k))return true
  if(k==='KeyX'){if(raid)keys.add(k);attack();return true}
  if(k==='KeyK'){attack(true);return true}
  return false
 }
 return {tick,snapshot,resume,hud,key,roster,pose,react,attack,hasChef,swim,heal,payroll,get wet(){return wet},get inBattle(){return raid&&!raid.drill},get fighting(){return !!(raid||warn)}}
}
