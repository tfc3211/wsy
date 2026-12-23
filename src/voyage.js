// Geography and architecture. All sites use the same coordinates for geometry, collision and interaction.
window.VOYAGE=(()=>{
 const T=THREE, {sin,cos,hypot,abs,max}=Math,PI=Math.PI
 const islands=[['雾凇雪谷',0,-134,'雪松脂','resin',0xd0e8ee],['樱雨原',136,0,'樱瓣','bloom',0x91b978],['珊瑚湾',0,136,'彩贝','shell',0xf8dc94],['琥珀森',-136,0,'枫糖','maple',0xc69352]]
 function index(x,z){return islands.findIndex(([,X,Z])=>hypot(X-x,Z-z)<54)}
 function h(k,x,z){
  const d=hypot(x,z),a=Math.atan2(x,z),beach=max(0,d-34+1.8*sin(a*5+k)+1.6*cos(a*3))
  return 1.32+.25*sin(x*.26)*sin(z*.38)+max(0,-z-8)*(.07+.04*sin(x*.25))+.6*sin(d*.27)**2-beach**2*.035
 }
 function height(x,z){const k=index(x,z);return k<0?-5:h(k,x-islands[k][1],z-islands[k][2])}
 function build({scene,world,villagers,MODELS},use){
  const points=[], season=new T.Group(), screens=[], doors=[],flames=[], spinners=[], windows=[],land=[], snowThings=[], library=new Map(),material=new Map()
  scene.add(season)
  function group(parent,x,y,z){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
  const geometries={b:new T.BoxGeometry(),c:new T.CylinderGeometry(1,1,1,14),p:new T.ConeGeometry(1,1,12),o:new T.SphereGeometry(1,12,8),j:new T.OctahedronGeometry(1),r:new T.TorusGeometry(1,.09,7,28)}
  function mesh(g,type,x,y,z,a,b,c,col,glow=false){
   const key=col+':'+glow;
   if(!material.has(key))material.set(key,glow?new T.MeshBasicMaterial({color:col}):new T.MeshStandardMaterial({color:col,roughness:.83}))
   let m=new T.Mesh(geometries[type],material.get(key));m.scale.set(a,b,c);m.position.set(x,y,z);g.add(m);return m
  }
  const box=(g,x,y,z,w,b,d,c,e)=>mesh(g,'b',x,y,z,w,b,d,c,e),ball=(g,x,y,z,r,c,e)=>mesh(g,'o',x,y,z,r,r,r,c,e), pole=(g,x,y,z,r,b,c)=>mesh(g,'c',x,y,z,r,b,r,c)
  const wall=(x,z,w,d)=>world.colliders.push({box:true,minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})
  const wood=0x815039, oak=0xb6784c,cream=0xffedcf, blue=0x376683,green=0x296454,red=0xb83349,gold=0xffca69, pale=0xe4f6ff
  function site(type,x,z,label,data={},node=null){
    const p={type,x,z,label,data,node,use:()=>use(p)};points.push(p);return p
  }
  function person(id,name,x,z,c,style='straw',y=world.getWalkHeight(x,z)){
    const g=ISLE_PRINCESS.buildChibiPerson(c,id==='zzj'?0x293644:cream,0x372826,style)
    scene.add(g);g.position.set(x,y,z)
    const v={id,name,role:id,region:'region_home',x,y,z,homeX:x,homeZ:z,homeRot:0,group:g,hopTimer:0,phase:villagers.length*1.45}
    villagers.push(v);return v
  }
  function fir(g,x,z,s=1,fancy=false){
    const f=group(g,x,0,z);f.scale.setScalar(s);pole(f,0,.55,0,.16,1.1,wood)
    for(let i=0;i<4;i++){
      const w=1.48-i*.283,y=1.48+i*.78
      mesh(f,'p',0,y,0,w,1.86,w,i%2?0x236658:0x174f45)
      mesh(f,'p',0,y+.26,0,w*.8,1.47,w*.8,pale)
      if(fancy)for(let j=0;j<12;j++){
        const a=j*PI/6+i*.38,r=w*.91
        ball(f,sin(a)*r,y-.72+.13*sin(3*a),cos(a)*r,j%3?.065:.113,[red,gold,cream,0xf09f82][j%4],true)
      }
    }
    if(fancy){
      const star=group(f,0,4.86,0)
      for(let a=0;a<4;a++)mesh(star,'j',0,0,0,.12,.48,.15,0xffdc74,true).rotation.z=a*PI/4
      spinners.push(star)
      for(let j=0;j<7;j++){
       const a=j*6.28/7,s=.44+.18*(j%3),b=group(f,sin(a)*1.38,0,cos(a)*1.38)
       b.rotation.y=a;box(b,0,s/2,0,s,s,s,[red,green,blue][j%3]);box(b,0,s/2,0,.11,s+.02,s+.02,gold);box(b,0,s/2,0,s+.02,s+.02,.11,gold)
      }
    }return f
  }
  // Batch non-animated ornaments by primitive and paint.
  function batch(group){
   group.updateWorldMatrix(true,true)
   const dict=new Map(),inv=group.matrixWorld.clone().invert()
   group.traverse(m=>{if(m.isMesh&&!m.userData.keep){const key=m.geometry.uuid+'/'+m.material.uuid;if(!dict.has(key))dict.set(key,[]);dict.get(key).push(m)}})
   for(const list of dict.values())if(list.length>2){
    const inst=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
    list.forEach((m,i)=>{inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));m.removeFromParent()})
    group.add(inst)
   }
  }
  function garland(g,x,y,z,width){
   for(let i=0;i<=width*3;i++){
    const u=i/(width*3),X=x+(u-.5)*width,Y=y-.45*Math.abs(sin(u*PI*2))
    ball(g,X,Y,z,.185,green);ball(g,X,Y-.14,z+.11,.074,i%3?gold:red,true)
   }
  }
  function camp(g,x,y,z){
   const f=group(g,x,y,z)
   for(let j=0;j<9;j++)ball(f,sin(j*.698)*.64,.08,cos(j*.698)*.64,.215,0x6b6060)
   for(let s of [-1,1])pole(f,0,.19,0,.13,1.05,wood).rotation.set(0,s*.88,1.57)
   const fl=group(f,0,.25,0);flames.push(fl)
   for(let i=0;i<6;i++)mesh(fl,'p',sin(i)*.19,.32,cos(i)*.19,.18,.66+.32*(i%2),.16,i%2?0xff8636:0xffdd82,true)
   pole(f,0,.21,1.66,.22,2.22,oak).rotation.z=1.57
   site('fire',x,z+1.66,'烤火',{lift:.39,yaw:PI})
  }
  function spa(g,x,y,z){
    const pool=group(g,x,y,z)
    pole(pool,0,.12,0,3.38,.38,0x869696);const water=pole(pool,0,.36,0,3,.18,0x56cac9)
    water.material=water.material.clone();water.material.transparent=true;water.material.opacity=.77
    for(let i=0;i<27;i++){let a=i*2*PI/27;mesh(pool,'o',sin(a)*3.26,.29,cos(a)*3.26,.59,.42+sin(i*5)*.12,.57,i%2?0x786d66:0x9ca5a2)}
    for(let i=0;i<9;i++)pole(pool,-2.8+i*.69,1.2,-3,.33,2.6+.22*sin(i),i%2?oak:wood)
    site('spa',x,z,'泡温泉',{radius:3.9,lift:.05})
    for(let i=0;i<5;i++)snowThings.push([ball(pool,sin(i*5)*2,.48,cos(i*7)*2,.08,pale,true),i])
  }
  const castle=group(scene,0,4.24,-41.8),trim=group(scene,0,4.24,-41.8)
  for(const s of [-1,1]){
   const x=14*s
   box(castle,x,-2,0,11.8,4,11.2,0xcbad9e);box(castle,x,.01,0,11.8,.05,11.2,oak)
   box(castle,x,2.6,-5.35,11.8,5.2,.4,cream);wall(x,-47.15,11.8,.4)
   box(castle,s*19.8,2.6,0,.4,5.2,11.2,cream);wall(s*19.8,-41.8,.4,11.2);wall(x,-36.35,11.8,.44)
   box(castle,x,.06,0,8,.04,7,s===1?0x386777:0x924256)
   for(let i=0;i<2;i++)for(let q of [-1,1])box(castle,x+q*(3.9-i*.17),.086,0,.046,.008,6.8,gold)
   const front=group(trim,x,0,0)
   box(front,0,2.6,5.4,11.8,5.2,.4,cream)
   for(const k of [-1,1]){let m=box(front,0,6.45,k*2.88,12.3,.31,6.63,blue);m.rotation.x=k*.48}
   garland(front,0,4.7,5.68,11)
   for(let j=-1;j<=1;j++){
    for(const [g,X,Z]of [[front,3.4*j,5.65],[castle,x+3.4*j,-5.08]]){
     box(g,X,2.67,Z,1.9,2.95,.12,wood);box(g,X,2.67,Z+.08,1.65,2.72,.12,0xffdf91,true)
     box(g,X,2.67,Z+.16,.09,2.83,.08,wood);box(g,X,2.86,Z+.16,1.71,.1,.08,wood)
     box(g,X,1.17,Z+.21,2.1,.14,.48,cream)
    }
   }
   for(const z of [-4.9,5.5]){
    const tower=group(z<0?castle:trim,19.9*s,0,z)
    pole(tower,0,2,0,1.76,12,cream)
    for(const y of [1,5,7.8])pole(tower,0,y,0,1.9,.24,oak)
    for(let j=0;j<9;j++){let a=j*.698;
     const pane=box(tower,sin(a)*1.74,6.45,cos(a)*1.74,.54,1.42,.08,gold,true);pane.rotation.y=a}
    mesh(tower,'p',0,10.8,0,2.28,5.9,2.28,blue)
    pole(tower,0,13.83,0,.058,1.9,gold);ball(tower,0,14.8,0,.15,gold,true)
    box(tower,.62,14.35,0,1.24,.58,.05,red)
    world.colliders.push({x:19.9*s,z:-41.8+z,r:1.88})
   }
  }
  // East study, monitor, desk lamp, keyboard, books, a spare chair.
  const desk=group(castle,14,0,-1)
  box(desk,0,.77,0,3.22,.14,1.2,wood);wall(14,-42.8,3.15,1.13)
  for(let x of [-1.33,1.33])box(desk,x,.38,0,.16,.77,1.05,oak)
  box(desk,0,1,0,.1,.4,.1,0x243447)
  box(desk,0,1.49,-.25,1.31,.84,.12,0x152a40);box(desk,0,1.49,-.18,1.21,.74,.02,0x174568,true)
  for(let i=0;i<9;i++){const w=.3+.69*abs(sin(i*54));screens.push(box(desk,-.53+w/2,1.78-i*.069,-.15,w,.027,.02,[0x86e7df,gold,0xebacc6][i%3],true))}
  box(desk,0,.88,.39,.79,.05,.28,blue)
  for(let i=0;i<11;i++)for(let j=0;j<3;j++)box(desk,i*.065-.32,.915,.31+j*.075,.05,.019,.056,cream)
  pole(desk,1.16,1.13,-.15,.046,.66,gold);mesh(desk,'p',1.16,1.5,-.15,.36,.51,.36,0xffd570,true)
  pole(desk,-.96,.975,.27,.105,.27,cream)
  for(let x of [0,2.48]){
    box(desk,x,.37,.98,.76,.13,.76,0x643447);box(desk,x,.73,1.31,.75,.85,.12,0x813d51)
    for(const dx of [-.29,.29])box(desk,x+dx,.15,.98,.08,.32,.56,wood)
  }
  const zz=person('zzj','ZZJ',14,-41.82,0x36435a,'cap',4.57);zz.group.rotation.y=PI;zz.group.scale.setScalar(1.12)
  IsleGear.portrait(zz.group,false)
  site('seat',16.48,-41.82,'陪他坐坐',{yaw:PI,lift:.4})
  for(const x of [9.8,18.2,-18,-14,-10]){
    box(castle,x,1.48,-4.57,2.27,2.98,.69,wood);wall(x,-46.37,2.27,.7)
    for(let i=0;i<4;i++){
     box(castle,x,.25+i*.68,-4.41,2.35,.095,.72,oak)
     for(let j=0;j<12;j++){let b=.38+.18*abs(sin(j*9+i));box(castle,x-1+j*.177,.3+i*.68+b/2,-4.25,.148,b,.32,[red,green,cream,blue,gold][(i+j)%5])}
    }
  }
  for(let i=0;i<5;i++){const x=-16+i;pole(castle,x,.55,-.4,.43,1.1,wood);pole(castle,x,1.1,-.4,.44,.1,gold);mesh(castle,'j',x,1.53,-.4,.22,.44,.22,[0x7dcfff,0xffa6bd,0xfff0a3,0xff956e,0x60ffda][i],true)}
  wall(-14,-42.2,5.1,1.05);site('work',-14,-41.2,'调香与制作');site('archive',-14,-45.25,'阅读旧航海志')
  site('desk',12.35,-42.2,'打开终端');site('seat',-3,-31,'坐在长椅上',{lift:.4})
  const bench=MODELS.createBench3D(1);bench.position.set(-3,world.getWalkHeight(-3,-31),-31);scene.add(bench);wall(-3,-31,1.6,.56)
  batch(castle);batch(trim)
  const sy=(x,z)=>world.getWalkHeight(x,z)
  const tree=group(season,3.1,sy(3.1,27),27)
  fir(tree,0,0,1.2,true);world.colliders.push({x:3.1,z:27,r:2.12});site('gift',3.1,27,'树下的包裹',{radius:3.5},tree)
  const arch=group(season,0,4.24,-35.55);garland(arch,0,4,0,15)
  for(const s of [-1,1]){fir(arch,s*4,0,.81,true);world.colliders.push({x:s*4,z:-35.55,r:1.32})}
  const mail=group(scene,-2.77,sy(-2.77,25.45),25.45)
  pole(mail,0,.58,0,.1,1.14,wood);box(mail,0,1.15,0,.86,.65,.61,red);box(mail,0,1.5,0,1,.13,.75,pale);box(mail,0,1.23,.314,.53,.081,.04,0x39394c);box(mail,0,1,.318,.44,.15,.04,gold)
  world.colliders.push({x:-2.77,z:25.45,r:.46});site('mail',-2.77,25.45,'取信')
  person('post','小邮差 · 栗子',-4.32,24.3,red,'top')
  person('doc','药师 · 白芷',3.2,-30,0x508f80,'chef')
  person('baker','面包师 · 南希',-4.8,12.6,0xbf6e43,'chef')
  const picnic=group(scene,4.22,sy(4.22,17),17)
  for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++)box(picnic,.31*i,.10,.31*j,.31,.05,.31,(i+j)%2?cream:0xe18b88)
  pole(picnic,1,.28,0,.31,.44,oak);world.colliders.push({x:5.22,z:17,r:.42});site('mat',4.22,17,'野餐垫');batch(picnic)
  camp(scene,-5.8,sy(-5.8,-24.6),-24.6);world.colliders.push({x:-5.8,z:-24.6,r:.82})
  // New islands, each with its own forest, two landmarks, a puzzle, resource nodes and a ferry.
  function island(k){
    const [name,X,Z,resource,id,tint]=islands[k],g=group(scene,X,0,Z),fixed=group(g,0,0,0)
    let seed=721+k;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
    const ground=(x,z)=>h(k,x,z)
    const geo=new T.PlaneGeometry(104,104,172,172);geo.rotateX(-PI/2)
    const pos=geo.attributes.position
    for(let i=0;i<pos.count;i++)pos.setY(i,ground(pos.getX(i),pos.getZ(i)))
    geo.computeVertexNormals()
    const mat=new T.MeshStandardMaterial({color:tint,roughness:.82}),field=new T.Mesh(geo,mat);field.receiveShadow=true;g.add(field)
    land[k]={g,mat,tint};g.visible=false
    for(let i=0;i<198;i++){
      const x=(rand()-.5)*79,z=(rand()-.5)*79,r=hypot(x,z)
      if(r>39||abs(r-19)<2.8||abs(x)<3||abs(z)<3||hypot(x+8,z-9)<5||hypot(x-9,z+8)<6)continue
      const t=group(fixed,x,ground(x,z)-.12,z);t.scale.setScalar(.72+rand()*.79)
      if(k===0)fir(t,0,0)
      else if(k===2){
        pole(t,0,1.8,0,.19,3.7,oak).rotation.z=.13
        for(let a=0;a<8;a++){const f=group(t,-.47,3.53,0);f.rotation.y=a*.785;mesh(f,'o',1,0,0,1.28,.18,.45,a%2?0x86b953:0x3c9063).rotation.z=-.25}
        ball(t,-.42,3.24,.12,.29,wood)
      }else{
        pole(t,0,1.5,0,.23,3.24,wood)
        for(let j=0;j<7;j++)ball(t,sin(j*4)*.97,2.77+rand(),cos(j*4)*.94,1.16+rand()*.45,(k===1?[0xffbacc,0xf5819a,0xffe4e0]:[0xcb5533,0xffb443,0xdf7534])[j%3])
      }
      world.colliders.push({x:X+x,z:Z+z,r:.31})
    }
    for(let i=0;i<860;i++){
      let a=rand()*6.283,r=5+rand()*35,x=cos(a)*r,z=sin(a)*r
      if(abs(x)<1.2||abs(z)<1.2||abs(r-19)<1.45)continue
      const y=ground(x,z)
      if(i%4===0)mesh(fixed,'j',x,y,z,.33,.33,.38,k===0?pale:0xb2ab94)
      else mesh(fixed,'p',x,y+.12,z,.094,rand()*.43+.15,.12,k===0?0x83b2ca:0x70905c).rotation.z=a*.11
    }
    for(let i=0;i<9;i++){
      const a=i*2*PI/9+.12,x=19*sin(a),z=19*cos(a),p=group(g,x,ground(x,z),z)
      for(let j=-1;j<2;j++){mesh(p,'j',j*.24,.43,0,.16,.38,.14,[0x62d9fe,0xff8db7,0xf8de90,0xff8c3a][k],true).rotation.z=-j*.44}
      site('gather',X+x,Z+z,resource,{id,key:k+'-'+i,k},p)
    }
    const station=group(fixed,0,ground(0,32),32)
    for(let i of [-1,1])pole(station,i*1.84,1.76,0,.18,3.75,red)
    box(station,0,3.55,0,4.8,.38,1.2,blue);box(station,0,3.12,0,4.28,.16,.21,gold)
    site('boat',X,Z+32,'渡船',{radius:3.6})
    const campY=ground(-8,9);camp(g,-8,campY,9)
    // camp uses local coordinates, offset the actionable log to world space.
    points.at(-1).x+=X;points.at(-1).z+=Z
    if(!k){spa(g,9,ground(9,-8),-8);points.at(-1).x+=X;points.at(-1).z+=Z}
    if(k===1)for(let i=-2;i<=2;i++){
      let p=group(fixed,9,ground(9,-8+i*3),-8+i*3)
      for(let q of [-1,1])pole(p,q*2,2,0,.19,4.15,red)
      box(p,0,4.21,0,5.6,.39,.63,wood);box(p,0,3.5,0,4.8,.19,.45,red)
    }
    if(k===2)for(let i=0;i<14;i++){
      const p=group(fixed,9+sin(i*2.7)*3,ground(9,-8),-8+cos(i*2.7)*3)
      for(let j=-1;j<=1;j++)mesh(p,'c',j*.35,.81,0,.16,1.7+cos(i),.16,i%2?0xff8379:0xf09de4).rotation.z=-j*.41
    }
    if(k===3){
      let p=group(fixed,9,ground(9,-8),-8);pole(p,0,3,0,2.86,6,cream);mesh(p,'p',0,7.7,0,3.3,3.8,3.3,red)
      let spin=group(g,9,ground(9,-8)+4.7,-5);spinners.push(spin)
      for(let i=0;i<4;i++){let a=group(spin,0,0,0);a.rotation.z=i*1.57;box(a,.25,1.83,0,.76,3.5,.18,oak)}
      world.colliders.push({x:X+9,z:Z-8,r:2.84})
    }
    if(k>0)site('ritual',X+9,Z-5,['','许愿','潮汐拾珠','磨坊烘焙'][k],{k,radius:3.5})
    const npc=person('host'+k,['泉守 · 阿霁','巫女 · 枝枝','潜水员 · 沐白','磨坊主 · 橙子'][k],X+2,Z+23,[blue,red,green,oak][k],k%2?'straw':'cone')
    npc.isle=k;npc.socialX=X+7.5;npc.socialZ=Z-3.5;npc.houseX=X-6.5;npc.houseZ=Z+11.2
    for(const [i,[x,z]] of [[-19,0],[0,-19],[19,0]].entries()){
     const a=group(g,x,ground(x,z),z)
     pole(a,0,.43,0,.53,.86,wood);pole(a,0,.92,0,.69,.18,gold)
     const gem=mesh(a,'j',0,1.8,0,.45,.79,.45,[0x77e9fb,0xff9d58,0xe896ff][i],true);spinners.push(gem)
     for(let j=0;j<=i;j++)ball(a,(j-i/2)*.22,.55,.52,.067,cream,true)
     site('bell',X+x,Z+z,'敲响'+['蓝','橙','紫'][i]+'铃',{k,i})
    }
    const altar=group(fixed,0,ground(0,0),0)
    pole(altar,0,.15,0,2.6,.3,cream);mesh(altar,'r',0,2.68,0,2.42,2.42,2.42,gold)
    for(let j=0;j<12;j++)mesh(altar,'j',sin(j*PI/6)*2.42,2.68+cos(j*PI/6)*2.42,0,.16,.33,.16,pale,true)
    site('seal',X,Z,'读石碑',{k});batch(fixed)
  }
  islands.forEach((_,i)=>island(i))
  let active=-2
  async function load(k){
    const o=land[k];if(o.loaded||o.busy||location.protocol==='file:')return
    o.busy=true
    try{
      const r=await fetch('./atlas/coast'+k+'.bin?v=9.0')
      if(!r.ok)throw Error(r.status)
      const buf=await r.arrayBuffer(),n=2048,N=n*n
      if(buf.byteLength!==6*N||active!==k)return
      const albedo=new Uint8Array(buf,0,4*N),xy=new Uint8Array(buf,4*N),norm=new Uint8Array(N*4)
      for(let i=0;i<N;i++){
       let x=xy[i*2],y=xy[i*2+1]
       norm.set([x,y,128+Math.sqrt(max(0,16129-(x-128)**2-(y-128)**2)),albedo[i*4+3]],i*4);albedo[i*4+3]=255
      }
      const tex=d=>{let t=new T.DataTexture(d,n,n);t.flipY=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
      let m=o.mat;m.map=tex(albedo);m.map.colorSpace=T.SRGBColorSpace;m.normalMap=tex(norm);m.normalScale.setScalar(.64);m.color.setHex(0xffffff)
      m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor = texture2D(normalMap, vNormalMapUv).a;')}
      m.needsUpdate=true;o.loaded=true
    }catch(e){console.warn('Using low detail landscape',e)}finally{o.busy=false}
  }
  function update(x,z,time,inside,festive,flags){
    const k=index(x,z)
    if(k!==active){
      active=k;land.forEach((o,i)=>{o.g.visible=i===k
       if(i!==k&&o.loaded){const m=o.mat;m.map.dispose();m.normalMap.dispose();m.map=m.normalMap=null;m.color.setHex(o.tint);m.onBeforeCompile=()=>{};m.needsUpdate=true;o.loaded=false}
      })
      if(k>=0)load(k)
    }
    trim.visible=!inside;season.visible=festive
    for(const m of screens)m.scale.x=.32+.72*abs(sin(m.position.y*41+Math.floor(time*2)*.3))
    for(const f of flames)f.scale.y=1+.18*sin(time*12)
    for(const s of spinners)s.rotation[s.isGroup&&s.children.length===4?'z':'y']=time*.69
    for(const [m,i]of snowThings){m.position.y=.5+(i*.6+time*.4)%1.2;m.scale.setScalar(.038+(m.position.y-.5)*.058)}
    for(const p of points)if(p.type==='gather')p.node.visible=!flags[p.data.key]
  }
  return {points,update,land}
 }
 return {build,height,index,islands}
})()
