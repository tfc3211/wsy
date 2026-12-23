// Low-poly equipment assembled around the arm and neck pivots of the original island rig.
window.IsleGear=(()=>{
 const T=THREE,PI=Math.PI
 const ink=0x20354b,ice=0x8cf2ff,steel=0xb9d9e3,gold=0xffca70,rose=0xd44359,leather=0x7f4a32
 const cache=new Map(),geo={box:new T.BoxGeometry(),gem:new T.OctahedronGeometry(),sphere:new T.SphereGeometry(1,12,8),pole:new T.CylinderGeometry(1,1,1,10),cone:new T.ConeGeometry(1,1,10),loop:new T.TorusGeometry(1,.09,6,24)}
 function part(g,shape,c,x,y,z,a,b,d,lit=false){
  const k=c+'/'+lit
  if(!cache.has(k))cache.set(k,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.49,metalness:[gold,steel].includes(c)?.28:.03}))
  const m=new T.Mesh(geo[shape],cache.get(k));m.scale.set(a,b,d);m.position.set(x,y,z);g.add(m);return m
 }
 const box=(g,...args)=>part(g,'box',...args),rod=(g,c,x,y,z,r,h)=>part(g,'pole',c,x,y,z,r,h,r)
 function group(g,x=0,y=0,z=0){const a=new T.Group();a.position.set(x,y,z);g.add(a);return a}
 function hammer(hand){
  const a=group(hand,0,-.32,0)
  rod(a,leather,0,-.17,0,.044,.72);rod(a,gold,0,.14,0,.057,.075)
  const head=group(a,0,-.58,0)
  box(head,ink,0,0,0,.53,.32,.31)
  for(const s of [-1,1]){
   box(head,gold,s*.244,0,0,.068,.359,.352)
   box(head,rose,s*.319,0,0,.105,.375,.38)
   box(head,gold,0,0,s*.16,.19,.19,.025).rotation.z=PI/4
   part(head,'gem',ice,0,0,s*.192,.094,.102,.054,true)
  }
  a.visible=false;return a
 }
 function person(g,role,variant=0){
  const {arms,neck}=g.userData.rig
  const boss=role==='chief',hero=role==='hero',pirate=['raider','thief','slinger','chief'].includes(role)
  const blade=hero||boss||role==='shield'||role==='raider'
  const right=group(arms[1],0,-.29,0),left=group(arms[0],0,-.29,0)
  const extras={right,left}
  if(hero||boss||role==='shield'){
   for(const c of neck.children)if(c.position.y>.46)c.visible=false
   const color=hero?0x233962:boss?0x712838:0x335375
   part(g,'pole',color,0,.57,0,.264,.4,.229)
   for(let i=0;i<3;i++)rod(g,i===2?gold:steel,0,.37+.061*i,0,.285-i*.009,.045)
   part(g,'gem',gold,0,.682,.23,.144,.16,.054)
   part(g,'gem',hero?ice:rose,0,.686,.279,.066,.097,.032,true)
   for(const s of [-1,1]){
    const shoulder=arms[(s+1)/2]
    part(shoulder,'sphere',steel,0,0,0,.164,.125,.159)
    part(shoulder,'pole',gold,0,-.04,0,.165,.045,.157)
    part(shoulder,'gem',color,s*.124,.026,0,.068,.178,.085)
    for(let i=0;i<3;i++){
      const wing=part(neck,'gem',i===1?gold:steel,s*(.25+i*.025),.39+i*.052,-.046,.059,.17,.07)
      wing.rotation.z=-s*.65
    }
   }
   rod(neck,gold,0,.363,-.02,.276,.036)
   part(neck,'gem',hero?ice:rose,0,.364,.255,.055,.09,.044,true)
   const cape=group(g,0,.73,-.1)
   part(cape,'cone',hero?0x224cb0:rose,0,-.19,-.164,.39,.97,.148)
   for(const s of [-1,1])box(cape,gold,s*.159,-.34,-.257,.023,.71,.023).rotation.z=s*.43
   extras.cape=cape
   if(hero){
    // Bright crest, split mantle and a swept gold guard.
    for(const s of [-1,1])for(let i=0;i<3;i++){
     const m=part(cape,'gem',i===1?ice:0xe0efff,s*(.35+i*.104),.16-i*.078,-.32,.078,.44-i*.042,.079,true)
     m.rotation.z=-s*(.35+i*.27)
    }
    part(neck,'gem',ice,0,.57,-.09,.075,.21,.135,true)
   }
  }
  if(pirate){
   rod(neck,boss?ink:rose,0,.38,0,.274,.082)
   box(neck,ink,.083,.22,.236,.137,.095,.036).rotation.z=.2
   box(neck,ink,0,.258,.246,.416,.021,.019).rotation.z=-.34
   part(neck,'loop',gold,-.253,.16,0,.074,.087,.078)
   box(g,ink,0,.414,.035,.563,.108,.469)
   box(g,gold,0,.414,.284,.13,.088,.027)
   if(role==='thief'){
    extras.bag=part(g,'sphere',0xc5834c,0,.707,-.286,.256,.257,.224)
    extras.bag.visible=false
   }
  }
  if(blade){
   const l=hero?1.27:boss?.926:.72
   rod(right,ink,0,0,0,.035,.33);box(right,gold,0,-.149,0,.45,.054,.102)
   for(const x of [-1,1])part(right,'gem',gold,x*.185,-.169,0,.05,.129,.05).rotation.z=x*.6
   part(right,'gem',hero?0xf2fdff:steel,0,-.126-l*.5,0,.112,l*.59,.078,hero)
   part(right,'gem',hero?0x46cbff:ink,0,-.15-l*.42,.044,.039,l*.48,.052,hero)
   if(!pirate){
    part(left,'pole',gold,-.067,0,0,.301,.089,.352).rotation.z=PI/2
    part(left,'pole',ink,-.121,0,0,.266,.043,.312).rotation.z=PI/2
    part(left,'gem',ice,-.16,0,0,.048,.182,.123,true)
   }
  }else if(role==='archer'||role==='slinger'){
   for(let i=-3;i<=3;i++){
    const a=i*.398;box(left,role==='archer'?leather:rose,0,.469*Math.sin(a),.49*Math.cos(a)-.412,.044,.214,.047).rotation.x=-a
   }
   box(left,steel,0,0,-.31,.009,1,.009)
   rod(g,leather,.212,.611,-.18,.097,.64).rotation.z=-.21
   for(let j=0;j<3;j++)box(g,gold,.17+j*.056,.92,-.22,.023,.4,.026)
  }else if(role==='medic'){
   rod(right,leather,0,-.156,0,.03,.91)
   part(right,'loop',gold,0,-.684,0,.16,.16,.16)
   part(right,'gem',0x72ffc1,0,-.683,0,.085,.117,.084,true)
   for(let j=0;j<2;j++)box(neck,rose,0,.49,.208,j?.115:.04,j?.04:.115,.023)
  }else if(role==='thief'){
   part(right,'loop',steel,0,-.173,0,.103,.137,.112)
  }else{
   const color=[0xffcb7e,0xe1f4ff,0x90e6b7,0xfc9dad][variant%4]
   part(g,'pole',color,0,.776,0,.244,.069,.235)
   box(g,color,.132,.653,.207,.076,.244,.057).rotation.z=.21
   if(variant%3===0)for(let i of [-1,1])part(neck,'loop',ink,i*.095,.21,.24,.072,.072,.056)
   if(variant%3===1)for(let i of [-1,1])part(neck,'sphere',0x643c31,i*.232,.181,-.076,.099,.205,.122)
   if(variant%3===2)part(neck,'gem',gold,.133,.417,.206,.073,.129,.046)
  }
  return extras
 }
 function bar(g,h,c){
  const a=group(g,0,h,0)
  box(a,ink,0,0,0,.91,.102,.034,true)
  const m=box(a,c,0,0,.025,.86,.056,.025,true)
  return (v,cam)=>{a.visible=v>=0;if(a.visible){m.scale.x=.86*Math.max(.001,v);m.position.x=(v-1)*.43;a.quaternion.copy(g.quaternion).invert().multiply(cam.quaternion)}}
 }
 function chest(s){
  const a=group(s);box(a,leather,0,.39,0,1.19,.766,.75)
  for(const x of [-.41,.41])box(a,gold,x,.396,0,.094,.805,.794)
  for(const z of [-.4,.4])box(a,gold,0,.51,z,.198,.186,.02)
  part(a,'gem',gold,0,1.42,0,.163,.289,.16,true)
  a.visible=false;return a
 }
 function ship(s){
  const a=group(s)
  part(a,'pole',leather,0,.14,0,1.74,.811,3.78)
  part(a,'pole',ink,0,.5,0,1.86,.17,3.96)
  rod(a,leather,0,3.32,0,.101,6.1)
  for(let y of [1.59,4.91])box(a,gold,0,y,0,4.24,.105,.127)
  for(let j=0;j<12;j++)box(a,0x27223e,0,1.75+j*.278,Math.sin(j*PI/11)*.48,3.71,.3,.158)
  for(const z of [-.44,.62])for(let dir of [-1,1])box(a,0xffebe0,0,3.363,z,2.14,.198,.038).rotation.z=dir*.71
  box(a,rose,.686,5.9,0,1.43,.719,.063)
  a.visible=false;return a
 }
 function arc(scene){
  const mesh=new T.Mesh(new T.RingGeometry(.77,1,46,1,-1.27,2.54),new T.MeshBasicMaterial({color:0xffcf67,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}))
  scene.add(mesh);mesh.visible=false;return mesh
 }
 function arrow(scene){
   const a=group(scene)
   rod(a,leather,0,0,0,.022,.744).rotation.x=PI/2
   part(a,'cone',gold,0,0,.431,.069,.22,.069,true).rotation.x=PI/2
   box(a,0xffedd1,0,0,-.353,.139,.037,.16)
   a.visible=false;return a
 }
 return {person,hammer,bar,chest,ship,arc,arrow,part,group,box}
})()

// The same face, fringe and blue enamel pin in the study and on the shore.
IsleGear.portrait=function(g,armored){
 const {neck,arms}=g.userData.rig,{part,box}=IsleGear
 const jet=0x202133,silk=0x414764,cream=0xffefd3,gold=0xe9bd79
 const oval=(parent,c,x,y,z,a,b,d,rot=0)=>{const m=part(parent,'sphere',c,x,y,z,a,b,d);m.rotation.z=rot;return m}
 for(const o of neck.children.slice(0,7)){
  if(o.geometry?.type==='CylinderGeometry')o.visible=false
  if(o.geometry?.type==='CircleGeometry')o.material.opacity=.15
  if(o.position.z===.23)o.scale.set(.89,.71,.72)
  if(o.position.z===-.02)o.material.color.setHex(jet)
 }
 oval(neck,jet,0,.365,-.046,.275,.177,.246)
 for(const side of [-1,1]){
  oval(neck,jet,side*.219,.287,.044,.052,.138,.097,-side*.13)
  oval(neck,jet,side*.163,.359,.122,.09,.143,.099,side*.66)
  oval(neck,jet,side*.095,.263,.231,.048,.009,.009,.15*side)
  part(neck,'sphere',cream,side*.087+.007,.216,.253,.007,.007,.004,true)
  if(!armored){
   box(g,cream,side*.059,.725,.184,.052,.178,.023).rotation.z=side*-.49
   box(g,silk,side*.129,.632,.161,.047,.289,.042).rotation.z=-side*.33
   part(arms[(side+1)/2],'pole',cream,0,-.25,0,.077,.036,.078)
  }
 }
 for(let i=0;i<6;i++){
  const x=-.171+i*.057
  oval(neck,i===2?0x303146:jet,x,.395+.023*sin6(i),.175-.49*x*x,.053,.119,.058,i<4?-.78:.68)
 }
 function sin6(i){return Math.sin(i*2.1)}
 oval(neck,0x75454a,.008,.124,.228,.036,.006,.009,.09)
 if(!armored){
  part(g,'gem',gold,.127,.685,.194,.035,.052,.018)
  part(g,'gem',0x77deff,.127,.69,.207,.021,.033,.012,true)
  for(let i=0;i<3;i++)part(g,'sphere',gold,0,.54-.085*i,.238+i*.013,.015,.015,.016)
 }
}
