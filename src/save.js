// Stable origin-wide key. Content releases migrate the record, never change this namespace.
window.IsleSave=(()=>{
 const key='yangyang_lantern_isle_v5',legacy='yangyang_lantern_isle_v3_complete',version=8
 let baseline=null,last=null,lock=false,notice='',rotated=0,enabled=false
 const get=k=>localStorage.getItem(k)
 function parse(raw){
  if(!raw||raw.length>3500000)throw Error('存档大小异常')
  const d=JSON.parse(raw,(k,v)=>{
    if(['__proto__','prototype','constructor'].includes(k)||typeof v==='string'&&/[<>]/.test(v)||typeof v==='number'&&!Number.isFinite(v))throw Error('无效内容')
    return v
  })
  if(d.schema>version)throw Error('请用较新版本打开')
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)
  if(!obj(d)||!obj(d.regions)||!obj(d.bag)||!obj(d.stats)||!Number.isInteger(d.day)||d.day<1||!Number.isFinite(d.clockMinutes)||d.clockMinutes<0||d.clockMinutes>=1440||!Number.isFinite(d.coins)||!Array.isArray(d.customList)||d.customList.length>2500||!d.customList.every(x=>Number.isFinite(x.x)&&Number.isFinite(x.z)&&typeof x.kind==='string'))throw Error('不是有效的海岛存档')
  if(!Number.isInteger(d.chapterIdx)||d.chapterIdx<0||d.chapterIdx>5)throw Error('章节数据不兼容')
  if(d.winter){
    const {L,stats,orders,sets}=d.winter
    if(!obj(L)||!obj(stats)||!Number.isFinite(stats.px)||!Number.isFinite(stats.pz)||!Array.isArray(orders)||!Array.isArray(sets)||!sets.every(Array.isArray)||!['stamps','visits','history','mail'].every(k=>Array.isArray(L[k]))||!obj(L.people)||!obj(L.daily))throw Error('存档不完整')
    if(L.watch){
      const a=L.watch,b=a.battle,finite=Number.isFinite
      if(!obj(a)||!obj(a.crew)||!finite(a.hp)||a.hp<0||a.hp>100||!finite(a.wait)||!finite(a.day)||!Object.values(a.crew).every(o=>obj(o)&&finite(o.hp)&&(o.legacy||finite(o.until))))throw Error('守备所记录异常')
      if(b&&(!obj(b)||!Number.isInteger(b.rank)||b.rank<0||b.rank>4||!finite(b.time)||!finite(b.kills)||!Array.isArray(b.foes)||b.foes.length<1||b.foes.length>8||!b.foes.every(o=>obj(o)&&[o.x,o.z,o.hp,o.looting].every(finite))||!obj(b.team)||![...Object.values(b.team),b.hero].every(v=>v===null||Array.isArray(v)&&v.length===2&&v.every(finite))))throw Error('海防记录异常')
    }
    const statsKeys='px pz yaw camYaw camPitch camDist hunger mood energy oil activeBuff'.split(' ')
    for(const k in stats)if(!statsKeys.includes(k)||k!=='activeBuff'&&!Number.isFinite(stats[k]))throw Error('角色记录异常')
    for(const group of sets)for(const o of group)for(const k of Object.keys(o))if(!'cropType stage growTimer watered lit oil hasApples regrowTimer hp respawn ready pickedToday eggReady timer fed milkReady collected respawnTimer'.split(' ').includes(k))throw Error('地图记录异常')
  }
  return d
 }
 function load(){
  try{
   baseline=get(key);for(const k of [key,key+'.auto',key+'.manual',key+'.before',key+'.v7',key+'.v6',key+'.v5',legacy]){
    const raw=get(k);if(!raw)continue
    try{
      const d=parse(raw);last=raw
      if(k!==key)notice=k===legacy?'已读取旧版进度':'已载入安全副本'
      return d
    }catch(e){if(k===key){lock=true;notice='主档异常，自动覆盖已暂停'}}
   }
  }catch(e){notice='浏览器存储不可用，请导出备份'}
 }
 function put(data){
  if(!enabled)return
  const raw=JSON.stringify({...data,schema:version,savedAt:Date.now()});last=raw
  if(lock)throw Error('存档保护中')
  const old=get(key)
  if(old!==baseline){lock=true;throw Error('另一窗口已有新进度，请先导出')}
  if(old&&rotated===0){
   try{
    const sc=parse(old).schema
    if(sc===5&&!get(key+'.v5'))localStorage.setItem(key+'.v5',old)
    if(sc===6&&!get(key+'.v6'))localStorage.setItem(key+'.v6',old)
    if(sc===7&&!get(key+'.v7'))localStorage.setItem(key+'.v7',old)
   }catch(e){}
  }
  if(old&&Date.now()-rotated>120000){parse(old);localStorage.setItem(key+'.auto',old);rotated=Date.now()}
  localStorage.setItem(key,raw);baseline=raw
 }
 function slot(k){try{const raw=get(k==='v4'?legacy:key+'.'+k);if(raw)return parse(raw)}catch(e){}}
 function manual(){if(!last)throw Error('进度尚未就绪');parse(last);localStorage.setItem(key+'.manual',last)}
 function restore(data){
  const raw=JSON.stringify(data);parse(raw)
  const old=get(key);if(old)localStorage.setItem(key+'.before',old)
  localStorage.setItem(key,raw);enabled=false;location.reload()
 }
 function download(){
   if(!last)throw Error('进度尚未就绪');const d=parse(last)
   const url=URL.createObjectURL(new Blob([last],{type:'application/json'}))
   const a=document.createElement('a');a.href=url;a.download='扬扬的海岛-第'+d.day+'天-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),15000)
 }
 return {load,put,parse,slot,restore,manual,download,enable(){enabled=true},get notice(){return notice}}
})()
