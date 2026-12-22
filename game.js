const canvas=document.querySelector('canvas'), app=new pc.Application(canvas)
const $=id=>document.getElementById(id)
function group(parent=app.root,x=0,y=0,z=0){
 const e=new pc.Entity();parent.addChild(e);e.setLocalPosition(x,y,z);return e
}
const camera=group(),sun=group()
const color=c=>new pc.Color().fromString('#'+c)
camera.addComponent('camera',{fov:55,clearColor:color('172d2b')})
camera.setEulerAngles(-42,0,0)
sun.addComponent('light',{type:'directional',color:color('ffe4b5'),intensity:1.55})
sun.setEulerAngles(-48,28,0)
app.scene.ambientLight=color('a399a5')
// Tileable multiscale grain for bark, moss and stone.
function grain(stretch){
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d'),pixels=ctx.createImageData(512,512)
 let n=123
 const r=()=> (n=n*16807%2147483647)/2147483647
 const layers=[8,24,72,256].map(w=>({w,h:w/stretch,grid:Float32Array.from({length:w*w/stretch},r)}))
 for(let j=0;j<512;j++)for(let i=0;i<512;i++){
  let value=195+65*(r()-.5)
  for(const {w,h,grid} of layers){
   const u=i*w/512+stretch*.26*Math.sin(j*.02454),v=j*h/512
   const x=Math.floor(u),y=Math.floor(v),a=u-x,b=v-y
   const row=k=>grid[k*w+(x+w)%w]*(1-a)+grid[k*w+(x+1+w)%w]*a
   value+=95*(row(y)*(1-b)+row((y+1)%h)*b-.5)
  }
  const k=(j*512+i)*4
  pixels.data.fill(value,k,k+3);pixels.data[k+3]=255
 }
 ctx.putImageData(pixels,0,0)
 const tex=new pc.Texture(app.graphicsDevice,{width:512,height:512})
 tex.setSource(c);return tex
}
const bark=grain(8),moss=grain(1)
function meadow(){
 const vertices=[],indices=[],colors=[]
 for(let j=0;j<10500;j++){
  const x=rand()*32-16,z=rand()*36-16
  if(Math.abs(x)<1.48||Math.hypot(x,z-plazaZ)<5||cottages.some(([u,v])=>u&&Math.abs(x)<12&&Math.abs(z-plazaZ-x*(v-plazaZ)/u)<1.1)||Math.abs(z-8)<2.22)continue
  const h=.12+rand()*.38,b=rand()*.45+.45
  if(Math.abs(x-fireX)<2.32&&Math.abs(z-fireZ)<1.95){rand();continue}
  const k=vertices.length/3
  vertices.push(x-.055,0,z,x+.055,0,z,x+rand()*.36-.18,h,z+.09)
  colors.push(.09,.13,.05,1,.13,.17,.06,1,b*.79,b,b*.39,1)
  indices.push(k,k+1,k+2)
 }
 const mesh=new pc.Mesh(app.graphicsDevice)
 mesh.setPositions(vertices);mesh.setColors(colors);mesh.setIndices(indices)
 mesh.setNormals(pc.calculateNormals(vertices,indices));mesh.update()
 const m=new pc.StandardMaterial();m.diffuseVertexColor=true;m.cull=pc.CULLFACE_NONE;m.update()
 group(world).addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,m)]})
}
function forest(){
 meadow()
 for(let i=0;i<66;i++){
  const x=(i%2?1:-1)*(16+rand()*11),z=rand()*50-24
  disc(world,wood,x,6,z,1+rand()*2,15,1.8,rand()*19-9)
  bush(x,z,7+rand()*6,6+rand()*5)
  ball(world,'626352',x,0,z,4,rand()*5,4)
 }
 for(let j=0;j<56;j++){
  const z=17-j*.56,x=(rand()-.5)*2.1
  if(Math.abs(z-8)>2.45)sweep(world,[[x,-.04,z,.47],[x,.07,z,.39],[x,.085,z,.01]],j%2?'a69a7f':'b3a889',moss,8)
 }
 for(let i=0;i<44;i++){
  const x=(i%2?1:-1)*(5.5+rand()*7),z=10+rand()*9
  const h=.21+rand()*.7
  sweep(world,[[x,-.14,z,1],[x,h*.65,z,.84],[x+.2,h,z,.43],[x+.23,h+.02,z,0]],'777668',moss,9)
 }
}

const mats={}
sun.light.castShadows=true
sun.light.shadowResolution=1024
sun.light.shadowDistance=26
sun.light.shadowIntensity=.73
sun.light.normalOffsetBias=.05
app.scene.ambientLight=color('858d99')

function shape(p,type,c,x,y,z,w,h,d,r=0){
 const e=group(p,x,y,z)
 if(!mats[c]){
  const m=new pc.StandardMaterial()
  m.diffuse=color(c.slice(-6))
  if(c.startsWith('+'))m.emissive=color(c.slice(1))
  if(!c.startsWith('+')&&![cream,pink,'e99863','dc6927'].includes(c)){
   m.diffuseMap=[wood,dark,'98582b','c5803c','bc743e'].includes(c)?bark:moss
   const scale=['556438','97856b','938166','735440','b57843'].includes(c)?6:2
   m.diffuseMapTiling.set(scale,scale)
  }
  m.update();mats[c]=m
 }
 e.addComponent('render',{type,material:mats[c]})
 e.setLocalScale(w,h,d);e.setLocalEulerAngles(0,0,r);return e
}
const ball=(p,...a)=>shape(p,'sphere',...a),box=(p,...a)=>shape(p,'box',...a),disc=(p,...a)=>shape(p,'cylinder',...a)
const wood='795637',dark='45281f',leaf='64733a',gold='+ffbd39',cream='ffdda0',pink='ef8081'
function haloMaterial(){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#ffffff');g.addColorStop(.2,'#666666');g.addColorStop(.55,'#161616');g.addColorStop(1,'#000000')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const tex=new pc.Texture(app.graphicsDevice,{width:128,height:128});tex.setSource(c)
 const m=new pc.StandardMaterial()
 m.diffuse=color('000000');m.useLighting=false;m.emissive=color('ffae42');m.emissiveMap=tex
 m.blendType=pc.BLEND_ADDITIVE;m.depthWrite=false;m.cull=pc.CULLFACE_NONE;m.useFog=false;m.update()
 return m
}
const glow=haloMaterial()
function halo(p,x,y,z,size){
 const e=group(p,x,y,z)
 e.addComponent('render',{type:'plane',material:glow,castShadows:false})
 e.setLocalScale(size,1,size);e.setLocalEulerAngles(90,0,0)
}
function lamp(p,x,y,z,on=true){
 if(on)halo(p,x,y,z+.12,1.94)
 ball(p,on?gold:dark,x,y,z,.37,.46,.37)
 ball(p,wood,x,y+.21,z,.44,.22,.44)
 disc(p,dark,x,y+.35,z,.08,.16,.08)
}
const boots=[]
function person(p,fairy=false){
 if(!fairy){
  ball(p,wood,0,.69,-.32,.63,.71,.32)
  ball(p,'af763f',0,.81,-.42,.62,.38,.18)
  box(p,dark,0,.64,-.515,.09,.25,.05)
  ball(p,'f6be55',0,.63,-.55,.083,.083,.04)
  for(const i of [-1,1])ball(p,wood,i*.35,.74,-.19,.1,.48,.25,i*9)
 }
 const skin='e99863'
 for(const i of [-1,1]){
  const foot=ball(p,dark,i*.15,.15,0,.24,.31,.36);if(!fairy)boots.push(foot)
  ball(p,cream,i*.32,.61,0,.2,.42,.23,i*25)
  ball(p,skin,i*.41,.43,0,.17,.18,.18)
  if(fairy)for(const j of [-1,1])ball(p,'+ffada3',i*.54,.68+j*.27,-.17,.45,.95,.13,-i*j*48)
 }
 ball(p,fairy?pink:cream,0,.53,0,.67,.76,.53)
 ball(p,leaf,0,.81,0,.79,.39,.62)
 ball(p,'dc6927',0,.94,0,.7,.2,.65)
 ball(p,skin,0,1.26,0,.82,.78,.76)
 for(const i of [-1,1])ball(p,dark,i*.155,1.27,.354,.078,.118,.056)
 ball(p,dark,0,1.48,-.12,1,.74,.91)
 for(let i=0;i<10;i++)ball(p,i%2?dark:'63351f',.42*Math.sin(i*.63),1.52+.08*Math.cos(i*4),.36*Math.cos(i*.63),.32,.34,.31)
}
const actor=group(),body=group(actor),proxy=group(body)
person(proxy)
const light=group(body,.416,.42,.145)
const lanternPivot=group(light,0,.29,0)
let lanternStyle='acorn'
function lanternModel(parent,name,height){
 const holder=group(parent)
 if(!models[name]){lamp(holder,0,height*.35,0);return holder}
 const m=instantiate(name,holder,height)
 for(const r of m.findComponents('render')){
  r.castShadows=false
  for(const mi of r.meshInstances){
   const mat=mi.material
   if(!mat.emissiveMap&&mat.diffuseMap){
    mat.emissiveMap=mat.diffuseMap
    mat.emissive=color('ffbc64')
    mat.emissiveIntensity=mat.name?.includes(name==='acorn'?'part_0_':'part_1_')?1.45:.32
    mat.update()
   }
  }
 }
 halo(holder,0,height*.3,0,height*1.38)
 return holder
}
const handheld={},blue=color('52caff')
function blueLantern(){
 const model=lanternModel(group(lanternPivot,0,-.61,0),'acorn',.61)
 // Keep the planted bellota and the original lantern's materials intact.
 for(const render of model.findComponents('render'))for(const mi of render.meshInstances){
  const m=mi.material.clone()
  if(mi.material!==glow){
   m.diffuse=color('80ccff')
   m.emissiveMap=null
   m.emissiveIntensity=m.emissiveIntensity>1?1.45:.18
  }
  m.emissive=blue;m.update();mi.material=m
 }
 return model
}
function hasBlue(){return state.delivered.includes('Mamá Tori')}
function carrying(){return state.blueOn||state.lamp&&!state.planted}
function setBlue(on){
 state.blueOn=on
 lanternStyle='blue'
 light.light.color=blue
 light.enabled=on
 chooseLantern()
 sound('Lantern-Warm-Glow',.38)
}
function chooseLantern(){
 for(const [name,m] of Object.entries(handheld))m.enabled=name===lanternStyle
 $('styleLamp').classList.toggle('blue',lanternStyle==='blue')
 $('styleLamp').title=lanternStyle==='blue'?(state.blueOn?'Guardar':'Sacar')+' lámpara azul (L)':lanternStyle==='acorn'?'Usar lámpara ornamental (L)':'Usar lámpara de bellota (L)'
 $('styleLamp').setAttribute('aria-label',$('styleLamp').title)
 $('styleLamp').classList.toggle('ornament',lanternStyle==='ornamental')
}
$('styleLamp').onclick=()=>{
 if(!state?.lamp||seated||phonePaused||rest||entry||cast||swimming(state)||gesture)return
 if(hasBlue())return setBlue(!state.blueOn)
 if(state.rescued)return
 lanternStyle=lanternStyle==='acorn'?'ornamental':'acorn'
 chooseLantern();sound('Lantern-Warm-Glow',.32)
}
light.addComponent('light',{type:'omni',range:3,color:color('ffb333'),intensity:2})
const models={},joints=[]
function instantiate(name,parent,size){
 const model=models[name].instantiateRenderEntity()
 parent.addChild(model)
 model.setLocalScale(size,size,size)
 model.name=name
 return model
}
function joint(model,parts,x,y,z){
 const pivot=group(model,x,y,z)
 for(const id of parts){
  const part=model.findByName('tripo_part_'+id)
  part.reparent(pivot);part.setLocalPosition(-x,-y,-z)
 }
 return pivot
}
let hips,waist,gait=0,phase=0
function character(name,parent){
 const luca=name==='luca'
 const m=instantiate(name,parent,luca?1.86:2.55)
 if(luca){
  // Keep the hips and boots independent of the chest's forward lean.
  hips=joint(m,[4],0,.35,.025)
  waist=joint(m,[1,2,3,5,9,10,11,16,18,19,20,21,24,25],0,.35,.025)
  lucaHead=joint(m,[0],0,.696,.026)
  lucaHead.reparent(waist);lucaHead.setLocalPosition(0,.346,.001)
 }else toririg={m,head:joint(m,[1],0,.747,.04),arms:[],age:0,
  wings:[joint(m,[3],-.045,.717,-.015),joint(m,[2],.045,.717,-.015)]}
 for(const side of [-1,1]){
  const ids=luca?(side<0?[6,12]:[15,14]):(side<0?[5,9]:[7,10])
  const shoulder=luca?.112:.103,elbow=luca?.262:.239,h=luca?.623:.704
  const arm=joint(m,[ids[0]],side*shoulder,h,.032)
  const forearm=joint(m,[ids[1]],side*elbow,h,.032)
  forearm.reparent(arm);forearm.setLocalPosition(side*(elbow-shoulder),0,0)
  arm.elbow=forearm
  arm.grip=group(forearm,side*(.386-elbow),.004,.009)
  if(luca){
   arm.reparent(waist);arm.setLocalPosition(side*shoulder,h-.35,.007)
   const leg=joint(m,side<0?[17,23]:[13,22],side*.07,.206,.025)
   const foot=joint(m,[side<0?7:8],side*.07,.132,.025)
   foot.reparent(leg);foot.setLocalPosition(0,-.074,0)
   joints.push({arm,leg,foot,side})
  }else toririg.arms.push(arm)
 }
 return m
}
function loadModel(name){
 return new Promise(resolve=>app.assets.loadFromUrl('./'+name+'.glb','container',(err,a)=>{
  if(err)console.warn(name,err)
  else models[name]=a.resource
  resolve()
 }))
}
let yaw=0,heading=0,followX=0,followZ=0,world,state,dir,time=0,seed,flowers,mouth,key,gate,fireflies
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function bush(x,z,y=.3,size=1){
 ball(world,['304631','728047','425436'][Math.floor(rand()*3)],x,y,z,size*1.4,size,size*1.3)
}
// All four walls use local +Z as the inward normal.
function point(p,x,y,z,c,range,intensity){
 const e=group(p,x,y,z)
 e.addComponent('light',{type:'omni',range,intensity,color:color(c)})
 return e.light
}
function ring(p,x,y,z,r,c,width=.1){
 const path=Array.from({length:41},(_,i)=>[x+r*Math.cos(i*Math.PI/20),y+r*Math.sin(i*Math.PI/20),z,width])
 sweep(p,path,c,moss,8)
}
function arch(p,x,z,r,h,c){
 const path=[[x-r,0,z,.24]]
 for(let i=0;i<=20;i++){
  const a=i*Math.PI/20
  path.push([x-r*Math.cos(a),h+r*Math.sin(a),z,.22])
 }
 path.push([x+r,0,z,.24])
 sweep(p,path,c,bark,12)
}
function candle(p,x,y,z,h=.31){
 disc(p,'eabb79',x,y+h/2,z,.143,h,.143)
 ball(p,'+ffbd57',x,y+h+.076,z,.09,.19,.09)
 halo(p,x,y+h+.07,z,.71)
}
function shelves(p,x){
 const rack=group(p,x,0,.33)
 box(rack,'34221d',0,1.82,0,3.1,3.64,.34)
 for(const i of [-1,1])box(rack,wood,i*1.49,1.84,.23,.18,3.7,.66)
 for(let j=0;j<=5;j++){
  box(rack,wood,0,.18+j*.69,.22,3.2,.11,.68)
  if(j===5)break
  for(let i=0;i<14;i++){
   const h=.32+rand()*.28,u=-1.29+i*.193,y=.24+j*.69
   if(rand()<.14)continue
   box(rack,['784133','405947','435568','a27040'][Math.floor(rand()*4)],u,y+h/2,.34,.17,h,.37)
   box(rack,'d3a558',u,y+.1,.53,.16,.025,.02)
  }
 }
}
function roots(p,x,size){
 const root=group(p,x,0,.5)
 root.setLocalScale(size,size,size)
 for(const side of [-1,1]){
  for(let j=0;j<3;j++){
   const offset=side*(.23+j*.19)
   sweep(root,[[side*2.8,7,2,.22],[side*1.4,6.4,1,.32],[offset,4.6,0,.4],[offset*.4,3,.3,.31],[offset,1,.35,.34],[side*(.9+j*.5),.35,.75,.26],[side*(1.3+j*.61),0,1.68,.025]],j===1?'544334':'3d312a')
  }
 }
}
function hall(cottage){
 const stone=['586065','4b565b','626766','414f56']
 const boards=['925c39','845334','976341','875a3a']
 box(world,dark,0,-.25,1,18,.4,18)
 box(world,cottage?'39201b':'1c303b',0,7.4,1,18,.44,18).render.castShadows=false
 for(let i=0;i<(cottage?22:12);i++){
  const w=cottage?.8:1.5
  for(let j=-1;j<(cottage?4:12);j++){
   const d=cottage?4.6:1.5
   box(world,(cottage?boards:stone)[Math.floor(rand()*4)],-8.8+w*(i+.5),-.071,-7.5+(j+.5+(i%2)*.5)*d,w-.019,.14,d-.018)
  }
 }
 for(const [x,z,angle] of [[0,-7,0],[0,9,180],[8,1,-90],[-8,1,90]]){
  const wall=group(world,x,0,z);wall.setLocalEulerAngles(0,angle,0)
  box(wall,cottage?'502b1b':'25303b',0,3.55,-.27,17,7.5,.45)
  if(cottage){
   for(let i=-11;i<=11;i++)box(wall,boards[(i+12)%4],i*.74,3.5,0,.727,7.25,.19)
   for(const h of [.24,1.25,4.65,6.5])box(wall,dark,0,h,.16,16.5,.21,.31)
   for(const i of [-7.65,-3.4,0,5.44,7.75]){
    box(wall,wood,i,3.4,.2,.38,7,.48)
    for(const side of [-1,1])box(wall,dark,i+side*.75,3.94,.28,.2,2.18,.24,-side*45)
   }
   if(angle!==0)shelves(wall,1.83)
   for(const i of [-5.55,4.7]){
    disc(wall,dark,i,5,.85,.04,4,.04)
    lamp(wall,i,2.88,.85)
   }
  }else{
   for(let j=0;j<8;j++)for(let k=-5;k<=5;k++)
    box(wall,stone[Math.floor(rand()*4)],k*1.72+.86*(j%2),.47+j*.93,0,1.698,.91,.29+rand()*.16)
   for(const i of [-6.75,-2.48,2.36,6.75]){
    for(const h of [.18,.52,4.98,5.34])box(wall,'414541',i,h,.33,1.14,.32,1.08)
    disc(wall,'726a58',i,2.85,.36,.83,4.5,.83)
    if(i<0||angle)roots(wall,i,1)
   }
   for(let j=0;j<19;j++){
    const u=rand()*15-7.5
    sweep(wall,[[u,7,1,.06],[u+.12,5.3,1.15,.04],[u-.14,3.4+rand()*1.65,1,.008]],'596337')
   }
   for(const i of [-5.4,5.6]){
    box(wall,dark,i,2.3,.62,.14,.17,1.2)
    lamp(wall,i,2.65,1.14)
    point(wall,i,2.7,1.4,'ff9037',4,2.7)
   }
  }
 }
 for(let z=-6;z<9;z+=3.5){
  if(cottage)box(world,dark,0,6.72,z,16.3,.55,.44)
  else sweep(world,[[-7.8,2,z,.5],[-7,4.9,z,.54],[-5.2,6.2,z,.48],[0,7.1,z,.4],[5.2,6.2,z,.48],[7,4.9,z,.54],[7.8,2,z,.5]],'404639',moss)
 }
}
let lanternDisplay,flames,hearthLight
const insideHouse=room=>room===0||room>=4
// Food gathered for the kitchen is independent of the fairies' errands.
const ingredients={fish:'Pescado',wild:'Hongo silvestre',carrot:'Zanahoria',apples:'Manzana'}
const recipes=[
 {name:'Pescado a la parrilla',needs:['fish']},
 {name:'Sopa del bosque',needs:['fish','wild','carrot']},
 {name:'Pie de manzana',needs:['apples']}
]
const cookbook=$('cookbook')
let stove,porch,seated=null
function openKitchen(){
 clearInput()
 heading=90
 const list=$('recipes')
 list.replaceChildren()
 recipes.forEach(({name,needs},i)=>{
  const b=document.createElement('button')
  b.disabled=needs.some(key=>state[key]<1)
  b.innerHTML='<strong>'+(i+1)+' · '+name+'</strong><span>'+needs.map(k=>ingredients[k]+' '+state[k]+'/1').join('  ·  ')+'</span>'
  b.onclick=()=>{
   cookbook.close()
   perform('cook',2.3,[5,-1.6],.79,()=>{
    for(const k of needs)state[k]--
    state.meal=i;note(784)
   })
  }
  list.append(b)
 })
 cookbook.showModal()
}
$('leaveKitchen').onclick=()=>cookbook.close()
function kitchenPrompt(s){
 if(gesture?.kind==='cook')return ['Un momento… ¡Ya huele rico!']
 if(s.meal!==null)return [recipes[s.meal].name+' · ¡A la mesa!','Comer',()=>perform('dine',1.55,[5,-1.6],.8,()=>{
  s.meal=null;s.eaten++;note(659)
 })]
 return ['Cocina de Luca · Elige una receta.','Cocinar',openKitchen]
}
function makeKitchen(){
 const k=group(world,5,0,-1.6)
 k.setLocalEulerAngles(0,-90,0)
 box(k,wood,0,.51,0,4.2,1,1.12)
 box(k,'b28251',0,1.05,0,4.42,.14,1.32)
 box(k,wood,0,2.54,-.42,4.2,.14,.58)
 for(const side of [-1,1]){
  box(k,dark,side*1.88,1.91,-.54,.15,1.34,.18)
  for(const y of [.29,.74]){
   box(k,'986038',side*1.45,y,.57,1.08,.38,.08)
   ball(k,gold,side*1.45,y,.64,.08,.08,.08)
  }
  for(let j=0;j<3;j++){
   const x=side*(.82+j*.39),h=.35+j*.065
   disc(k,[cream,'648061','b45838'][j],x,2.62+h*.5,-.39,.28,h,.28)
   disc(k,dark,x,2.64+h,-.39,.31,.065,.31)
  }
 }
 box(k,'54473f',0,.63,0,1.7,1.25,1.36)
 box(k,'211c19',0,.49,.69,1.35,.76,.07)
 box(k,'+e46521',0,.48,.735,1.04,.44,.03)
 for(let j=-3;j<=3;j++)box(k,dark,j*.15,.48,.76,.035,.49,.04)
 box(k,'ad6532',0,2.42,-.26,1.48,.2,.84)
 disc(k,'754532',0,3.72,-.32,.55,2.55,.55)
 for(let i=0;i<6;i++)box(k,dark,-.72+.116*i,1.29,.12,.06,.06,.8)
 ball(k,'293335',.41,1.51,.07,.79,.53,.79)
 disc(k,'ba7941',.41,1.68,.07,.73,.085,.73)
 for(const x of [-.05,.87])ball(k,dark,x,1.57,.07,.34,.09,.12)
 candle(k,-1.8,1.12,-.2)
 point(k,0,1.72,1.12,'ffaf57',4,2.7)
 const plate=group(k,-1.33,1.15,.09)
 disc(plate,cream,0,0,0,1,.07,1)
 const food=recipes.map(()=>group(plate))
 ball(food[0],'cc7938',0,.13,0,.67,.21,.32)
 ball(food[0],'ae552b',-.36,.13,0,.21,.1,.36)
 for(let i=-1;i<=1;i++)box(food[0],dark,.14*i,.227,0,.026,.025,.21)
 ball(food[1],'407574',0,.14,0,.74,.39,.74)
 disc(food[1],'ef983d',0,.27,0,.61,.03,.61)
 for(let i=-1;i<=1;i++)ball(food[1],leaf,i*.12,.3,i*.06,.13,.04,.07)
 disc(food[2],'da8e43',0,.11,0,.78,.19,.78)
 disc(food[2],'ad4126',0,.21,0,.69,.025,.69)
 for(const a of [-45,45])for(let i=-1;i<=1;i++)
  box(food[2],'ffc269',i*.18,.24,0,.064,.04,.63).setLocalEulerAngles(0,a,0)
 const steam=Array.from({length:5},()=>ball(k,'+886543',0,0,0,.06,.09,.06))
 stove={food,steam}
}
function updateKitchen(){
 stove.food.forEach((f,i)=>f.enabled=state.meal===i)
 stove.steam.forEach((e,i)=>{
  const t=(time*.8+i*.2)%1
  e.enabled=gesture?.kind==='cook'
  e.setLocalPosition(.41+.13*Math.sin(i+time*4),1.76+t*.6,.07)
 })
}
const fireX=-2.75,fireZ=16.1
function makePorch(){
 const p=group(world,fireX,0,fireZ)
 for(let j=-6;j<=6;j++)box(p,wood,j*.33,.012,0,.32,.1,3.58)
 disc(p,'413833',0,.08,0,1.82,.09,1.82)
 for(let i=0;i<11;i++){
  const a=2*Math.PI*i/11
  ball(p,i%2?'857663':'6b6254',.77*Math.sin(a),.19,.77*Math.cos(a),.47,.31,.42)
 }
 for(let i=0;i<3;i++)box(p,dark,0,.23+i*.06,0,1.14,.16,.16).setLocalEulerAngles(0,i*60,0)
 const seats=[[-1.44,0],[1.44,0],[0,1.39]].map(([x,z])=>{
  disc(p,wood,x,.25,z,.73,.44,.73)
  disc(p,'ca945e',x,.49,z,.76,.07,.76)
  return {x:x+fireX,z:z+fireZ}
 })
 const fire=Array.from({length:7},(_,i)=>{
  const flame=group(p,.29*Math.sin(i*2),.34,.29*Math.cos(i*2))
  sweep(flame,[[0,0,0,.18],[0,.26,0,.14],[.09*Math.cos(i),.5,0,.09],[-.11,.68+.21*Math.cos(i),0,.003]],i%2?'+ff6516':'+ffb425',null,8)
  ball(flame,'+ffda4c',0,.17,-.06,.25,.42,.24)
  return flame
 })
 halo(p,0,.74,0,2.8)
 const glow=point(p,0,1.22,0,'ff8e37',5,4)
 const garden=[['wild',-2.15,13.3],['carrot',2.52,12.6]].map(([key,x,z])=>{
  const root=group(world,x,.07,z)
  if(key==='wild'){
   for(const i of [-1,1]){
    ball(root,cream,i*.18,.21,0,.2,.44,.21)
    ball(root,'d48438',i*.18,.45+i*.07,0,.49,.26,.49)
   }
  }else{
   ball(root,'ff7818',0,.23,0,.32,.66,.32,13)
   for(let i=-1;i<=1;i++)ball(root,'79aa3a',i*.13,.66,0,.16,.55,.16,-35*i)
  }
  halo(root,0,.4,0,1.3)
  root.enabled=time>=state.regrow[key]
  return {root,key,x,z}
 })
 porch={seats,fire,glow,garden}
}
function porchPrompt(s){
 if(seated)return ['Qué bien se está al calor del fuego.','Levantarse',()=>{
  seated=null;light.enabled=carrying();clearInput()
 }]
 const spot=porch.seats.find(a=>near(a.x,a.z,1.22))
 if(spot)return ['Descansa junto a la fogata.','Sentarse',()=>{
  clearInput();seated=spot;light.enabled=false
 }]
 if(s.won&&pickups.some(i=>i.root.enabled&&near(i.x,i.z,1.45)))return
 const item=porch.garden.find(a=>a.root.enabled&&near(a.x,a.z,1.18))
 if(item)return [ingredients[item.key]+' · Para la sopa de pescado','Recoger',()=>perform('collect',1,[item.x,item.z],.85,()=>{
  s[item.key]++;s.regrow[item.key]=time+35;item.root.enabled=false;note(523)
 })]
}
function updatePorch(){
 porch.glow.intensity=4+.48*Math.sin(time*10)
 porch.fire.forEach((e,i)=>e.setLocalScale(1,1+.32*Math.sin(time*8+i*3),1))
 for(const a of porch.garden)if(!a.root.enabled&&time>=state.regrow[a.key]){
  a.root.enabled=true;show()
 }
 if(!seated)return
 const {x,z}=seated
 actor.setPosition(x,0,z)
 body.setLocalPosition(0,-.12,0)
 body.setLocalEulerAngles(0,Math.atan2(fireX-x,fireZ-z)*180/Math.PI,0)
 waist?.setLocalEulerAngles(12+Math.sin(time*2),0,0)
 for(const {arm,leg,foot,side} of joints){
  leg.setLocalPosition(side*.07,.35,.169)
  leg.setLocalEulerAngles(0,0,0);foot.setLocalEulerAngles(0,0,0)
  shoulderPose(arm,-48+3*Math.sin(time*3),0,-side*64)
  arm.elbow.setLocalEulerAngles(0,-side*22,0)
 }
 camera.setPosition(fireX+(x-fireX)*.84+1.15,2.15,fireZ-3.48)
 camera.lookAt((x+fireX)/2,.86,(z+fireZ)/2)
}

function home(){
 if(state.room===0)makeKitchen()
 hall(true)
 const back=group(world,0,0,-6.51)
 shelves(back,-5.52)
 // A sunburst window with leaded panes.
 for(const [c,r,z] of [['+ffd77c',1.33,.13],[dark,1.56,.01]])
  disc(back,c,-1.66,3.04,z,r*2,.11,r*2).setLocalEulerAngles(90,0,0)
 for(const r of [.45,1.34,1.49])ring(back,-1.66,3.04,.27,r,wood,.073)
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4
  box(back,dark,-1.66+.88*Math.sin(a),3.04+.88*Math.cos(a),.25,.061,.93,.07,-j*45)
 }
 point(back,-1.7,3,1,'ffcc78',7,3.3)
 halo(back,-1.66,3.04,.5,5)
 // A framed exit recessed in the far wall.
 const door=group(back,3,0,.21)
 box(door,'+ffce66',0,1.15,0,2.36,2.3,.05)
 disc(door,'+ffce66',0,2.3,0,2.36,.05,2.36).setLocalEulerAngles(90,0,0)
 for(let i=-4;i<=4;i++){
  const x=i*.244,h=2.25+Math.sqrt(1.1**2-x*x)
  box(door,i%2?'694027':wood,x,h*.5+.04,.1,.242,h,.12)
 }
 for(const y of [.48,1.41,2.89]){
  box(door,dark,0,y,.21,y>2?.97:2.19,.14,.095)
  for(const x of [-.41,.41])ball(door,'bc9553',x,y,.27,.074,.074,.056)
 }
 ring(door,0,2.17,.23,.5,'cb9953',.075)
 disc(door,'+ffcc65',0,2.17,.22,.88,.04,.88).setLocalEulerAngles(90,0,0)
 for(const side of [-1,1])box(door,dark,side*.11,2.15,.28,.057,.84,.05,side*27)
 ring(door,.78,1.17,.38,.122,'ffca66',.035)
 ball(door,'b88742',.78,1.3,.36,.18,.18,.18)
 arch(back,3,.4,1.26,2.32,wood)
 arch(back,3,.36,1.56,2.32,dark)
 for(const i of [-1,1]){
  lamp(back,3+1.75*i,2.25,.76)
  box(back,wood,3+i*1.75,1.85,.43,.53,.15,.85)
 }
 point(back,3,1.65,1.2,'ffdb7c',5,3.7)
 for(let j=0;j<3;j++)box(back,wood,3,.065-j*.023,.73+j*.28,2.63+j*.25,.12,.36)
 const hearth=group(world,-7,0,1.2);hearth.setLocalEulerAngles(0,90,0)
 box(hearth,'56504a',0,3.74,0,3.15,7.4,1.2)
 box(hearth,'221919',0,.97,.64,2.22,1.93,.18)
 box(hearth,wood,0,2.2,.6,3.66,.26,1.1)
 flames=[]
 for(let j=-4;j<=4;j++){
  const f=group(hearth,j*.19,.08,.94)
  flames.push(f)
  sweep(f,[[0,0,0,.17],[0,.33,0,.15],[.07,.54,0,.09],[-.05,.64+rand()*.28,0,.005]],'cc6828')
  ball(f,gold,0,.27,.12,.18,.52,.18)
  halo(f,0,.39,.16,1.25)
  ball(hearth,dark,j*.21,.14,1.12,.44,.22,.34)
  if(j%2)candle(hearth,j*.36,2.33,.86)
 }
 hearthLight=point(hearth,0,1,1.6,'ff8834',6,4.6)
 for(const x of [-4,-2.5])for(const z of [-3.5,-.8]){
  disc(world,wood,x,.42,z,.2,.94,.2)
  ball(world,'be9255',x,.93,z,.25,.25,.25)
 }
 box(world,wood,-3.25,.14,-2.15,1.8,.28,2.8)
 const accent=['5d8942','c48733','447ea7','965ca8'][Math.max(0,state.room-3)]
 box(world,accent,-3.25,.353,-1.76,1.73,.206,1.91)
 box(world,'b36034',-3.25,.461,-1.22,1.74,.04,.48)
 ball(world,cream,-3.25,.415,-3.17,1.5,.328,.8)
 const table=group(world,-1.15,0,-4)
 for(const x of [-.85,.85])for(const z of [-.38,.38])disc(table,dark,x,.51,z,.15,1.02,.15)
 box(table,wood,0,.98,0,2.15,.16,1.1)
 for(let j=0;j<3;j++)box(table,j%2?leaf:'873c28',-.66,1.12+j*.123,0,.55,.12,.66)
 if(state.room>=4){
  for(let j=0;j<5;j++){
   const x=.1+j*.12
   disc(table,'426f40',x,1.31,0,.04,.51,.04)
   ball(table,accent,x,1.58+.09*Math.sin(j),0,.21,.25,.21)
  }
 }
 candle(table,.82,1.06,-.18)
 lanternDisplay=group(table)
 if(!state.lamp){lanternModel(group(lanternDisplay,0,1.07,.1),'acorn',.82);point(lanternDisplay,0,1.56,.16,'ffad32',3,1.35)}
 const rug=group(world,.42,0,.61)
 for(const [j,c] of ['59202a','ca954d','802f2c','c69856','89302c'].entries())
  box(rug,c,0,.009+j*.004,0,5.1-j*.23,.009,5.6-j*.23)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  ball(rug,'d59e56',Math.sin(a)*.81,.031,Math.cos(a)*.81,.29,.014,1.18).setLocalEulerAngles(0,i*30,0)
 }
 disc(rug,'dcaf63',0,.036,0,.53,.01,.53)
 for(const side of [-1,1])for(let i=-10;i<=10;i++)
  box(rug,'dfb673',i*.238,.014,side*2.88,.09,.02,.22)
}
const plazaZ=-2.4
const cottages=[[-12,-10,53],[12,-8,-65],[-12,2,108],[0,23,180]]
const treeZ=-62,treeScale=2.25,mouthZ=treeZ+4*treeScale
function shadowTrail(){
 for(let i=0;i<69;i++){
  const z=-14-i*.62,x=.96*Math.sin((z+14)*.26)
  ball(world,'796451',x,-.056,z,3.65,.19,1.89)
  if(i%2===0)ball(world,'847969',x+rand()-.5,.02,z,.87+rand(),.1,.86)
  for(const side of [-1,1]){
   const bank=side*(3+rand()*1.7)+x*.4
   ball(world,i%3?'35412d':'514e42',bank,.04,z,2.2,rand()*1.55,2.4)
   if(i%5||i>35)continue
   const a=side*(5+rand()*1.7),h=6+rand()*3
   sweep(world,[[a,-1,z,2.3],[a,.6,z,1.67],[a+.5,3,z,1.1],[a*.78,h,z,.86],[a*.93,14,z,.56]],'514132')
   sweep(world,[[a,1.8,z,1],[a*.76,.58,z+1,.55],[a*.37,.02,z+2,.05]],'534333')
   sweep(world,[[a*.84,h-1,z,.69],[a*.5,h,z+1,.55],[a*.11,h+.42,z+2,.18],[0,h+1,z+2.3,.02]],'45352b')
   bush(a*.58,z,h+2,6.5)
   bush(a*1.9,z,2,7)
   for(let j=0;j<4;j++){
    const u=side*(1+rand()*2.8)
    disc(world,'36422e',u,h-1,z+1.35,.055,2+rand()*3,.055,rand()*14-7)
   }
   if(i%15===0&&side===(i%2?1:-1)){
    disc(world,wood,side*2.18,.55,z,.2,1.22,.2)
    lamp(world,side*2.18,1.35,z)
   }
  }
 }
 for(let i=0;i<28;i++){
  const x=Math.cos(i*.22)*17,z=treeZ+Math.sin(i*.22)*16
  if(z>treeZ&&Math.abs(x)<9)continue
  const h=3.2+rand()*3
  sweep(world,[[x,0,z,.66],[x+.13,h*.46,z,.37],[x-.18,h,z,.14]],wood)
  for(const side of [-1,1]){
   sweep(world,[[x,h*.5,z,.22],[x+side*.78,h*.68,z,.15],[x+side*1.37,h*.83,z,.06]],wood)
   bush(x+side*1.31,z+.42*side,h*.87,1.72+rand())
  }
  bush(x,z,h+.32,2.6+rand())
  bush(x,z,.45,1.25)
 }
}
const daylight=color('a6b0a0'),twilight=color('414866'),mist=color('c6d4ad'),nightMist=color('22304a')
const villageLights=[]
function dawn(){
 return state.won?1:smooth(((family?.elapsed||0)-2.3)/5.3)
}
function villageGlow(parent,x,y,z,d,window=false){
 const glow=group(parent,x,y,z)
 if(window)ball(glow,'+ffbb55',0,0,0,1.33,1.33,.24)
 else ball(glow,'+ffc056',0,0,0,.38,.45,.38)
 halo(glow,0,0,.15,window?2.5:1.75)
 glow.enabled=false
 villageLights.push([glow,d])
}
function planter(){
 const bed=group(world,0,0,plazaZ)
 disc(bed,'39241a',0,.07,0,2.48,.11,2.48)
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8
  box(bed,'a9926d',1.2*Math.sin(a),.13,1.2*Math.cos(a),.45,.24,.28).setLocalEulerAngles(0,i*22.5,0)
  ball(bed,'+80cf99',1.2*Math.sin(a),.261,1.2*Math.cos(a),.092,.05,.092)
 }
 for(const r of [.41,1.04,1.36]){
  const hoop=group(bed,0,.16,0)
  hoop.setLocalEulerAngles(90,0,0)
  ring(hoop,0,0,0,r,'bb9859',.045)
 }
 for(let i=0;i<6;i++){
  const leaf=group(bed);leaf.setLocalEulerAngles(0,i*60,0)
  ball(leaf,'83aa54',0,.144,.71,.26,.08,.51)
 }
 point(bed,0,.76,0,'87ffb2',2.8,1.25)
}
const trailFog=new pc.Color(),trailAmbient=new pc.Color()
function trailLight(z){
 const clearing=smooth((-z-35)/12),day=dawn(),dusk=1-day
 const fog=app.scene.fog
 fog.color=trailFog.lerp(mist,nightMist,dusk)
 camera.camera.clearColor=fog.color
 fog.start=10-6*dusk
 fog.end=51-19*dusk+19*clearing
 app.scene.ambientLight=trailAmbient.lerp(daylight,twilight,dusk)
 sun.light.intensity=1.75-1.36*dusk+.78*clearing
 light.light.range=3+2*dusk
 light.light.intensity=2+dusk
}
const cameraObstacles=[...cottages,[0,treeZ]]
const houseRadius=z=>z===23?4.3:3.75
const houseRooms=[6,5,4,0]
const doors=cottages.map(([x,z,a],i)=>{
 const dx=Math.sin(a*Math.PI/180),dz=Math.cos(a*Math.PI/180),r=houseRadius(z)+.8
 return {x:x+r*dx,z:z+r*dz,dx,dz,room:houseRooms[i]}
})
function cottage(x,z,angle){
 const hut=group(world,x,0,z),r=houseRadius(z),home=x===0
 hut.setLocalEulerAngles(0,angle,0)
 const roof=home?'637531':x>0?'486552':z>0?'94703b':'765040'
 disc(hut,'ca9b68',0,1.86,0,2*r,3.72,2*r)
 disc(hut,'716657',0,.23,0,2*r+.22,.46,2*r+.22)
 disc(hut,wood,0,.5,0,2*r+.17,.16,2*r+.17)
 disc(hut,wood,0,3.47,0,2*r+.42,.29,2*r+.42)
 sweep(hut,[[0,3.52,0,r+.94],[0,3.93,0,r+.77],[.16,5.36,0,r*.68],[.55,6.44,0,.18]],roof,moss,36)
 for(let j=0;j<31;j++){
  const a=j*2*Math.PI/31
  ball(hut,j%3?roof:'49562d',(r+.62)*Math.sin(a),3.88+rand()*.21,(r+.62)*Math.cos(a),1.45,.65,1.46)
 }
 for(const deg of [-135,-90,-50,-16,16,50,90,135,180]){
  const bay=group(hut)
  bay.setLocalEulerAngles(0,deg,0)
  disc(bay,wood,0,1.83,r,.28,3.66,.32)
  if(Math.abs(deg)===16){lamp(bay,0,2.56,r+.32,false);villageGlow(bay,0,2.56,r+.34,Math.hypot(x,z-plazaZ))}
 }
 for(const deg of [-115,-68,-33,33,68,115]){
  const bay=group(hut)
  bay.setLocalEulerAngles(0,deg,0)
  ball(bay,dark,0,1.94,r,1.64,1.64,.36)
  ball(bay,'382f38',0,1.94,r+.085,1.35,1.35,.24)
  villageGlow(bay,0,1.94,r+.093,Math.hypot(x,z-plazaZ),true)
  box(bay,wood,0,1.94,r+.22,1.47,.09,.1)
  box(bay,wood,0,1.94,r+.22,.09,1.47,.1)
  box(bay,wood,0,1.16,r+.16,1.62,.14,.48)
 }
 ball(hut,dark,0,1.42,r,2.32,3.32,.44)
 for(let j=-4;j<=4;j++){
  const h=2.87-.026*j*j
  box(hut,'98582b',j*.2,h/2,r+.21,.19,h,.14)
 }
 for(const y of [.65,2.16])box(hut,dark,0,y,r+.31,1.76,.14,.09)
 ball(hut,gold,.59,1.32,r+.39,.16,.16,.16)
 box(hut,wood,0,3.02,r+.31,2.72,.24,1.18)
 disc(hut,'a5967b',0,.09,r+.23,2.68,.21,1.36)
 disc(hut,'776957',-1.97,5.54,-.62,.93,2.92,.93)
 disc(hut,dark,-1.97,7,-.62,1.16,.26,1.16)
}
// The bridge stays dry. Shallows blend into a swimming stroke off either edge.
let river,cast=null,swim=0
const inChannel=(x,z)=>Math.abs(z-8)<2.12&&Math.abs(x)>1.66
const byWater=s=>s.room===1&&Math.abs(s.z-8)<3.45&&(!s.rescued||s.won)
const swimming=s=>s.room===1&&inChannel(s.x,s.z)&&!jumpTime
const waterMaterial=new pc.ShaderMaterial({
 uniqueName:'RioDeLuca',attributes:{position:pc.SEMANTIC_POSITION},
 vertexGLSL:`
 attribute vec3 position;
 uniform mat4 matrix_model;
 uniform mat4 matrix_viewProjection;
 varying vec3 point;
 void main(){
  vec4 p=matrix_model*vec4(position,1.);
  point=p.xyz;
  gl_Position=matrix_viewProjection*p;
 }`,
 fragmentGLSL:`
 varying vec3 point;
 uniform float clock;
 uniform float daylight;
 uniform vec3 view_position;
 float waves(vec2 p){
  return sin(p.x*3.2+sin(p.y*5.)+clock*.8)*.35+sin(p.y*12.+sin(p.x*2.1+clock)*1.7)*.28+
   sin(p.y*23.+p.x*4.+sin(p.x*4.4-p.y*5.)*1.6-clock*2.)*.14+
   sin(p.y*39.+p.x*6.+sin(p.y*8.+p.x*7.)*2.)*.065;
 }
 void main(){
  vec2 p=point.xz+vec2(clock*.83,0.);
  float h=waves(p);
  vec3 n=normalize(vec3(h-waves(p+vec2(.025,0.)),.57,h-waves(p+vec2(0.,.025))));
  vec3 eye=normalize(view_position-point);
  vec3 r=reflect(-eye,n);
  float bank=smoothstep(1.25,2.26,abs(point.z-8.)+h*.13);
  vec3 base=mix(vec3(.048,.27,.31),vec3(.23,.49,.4),bank);
  float glint=pow(max(dot(r,normalize(vec3(.32,.73,-.6))),0.),56.);
  float sky=smoothstep(.1,.8,r.y+.21*sin(r.x*12.+r.z*3.));
  vec3 c=mix(base,vec3(.56,.79,.82),sky*.43)+.055*h;
  c+=vec3(.72,.88,.86)*(glint+smoothstep(.65,.88,h)*.34+bank*bank*.32);
  c*=mix(vec3(.44,.58,.75),vec3(1.),daylight);
  c*=.69+.31*smoothstep(1.4,2.25,abs(point.x));
  gl_FragColor=vec4(mix(c,vec3(.38,.5,.52),smoothstep(13.,38.,distance(point,view_position))*.5),1.);
 }`
})
function trout(parent){
 const fish=group(parent)
 ball(fish,'4096a4',0,0,0,.23,.28,.75)
 ball(fish,'ffe1a3',0,-.06,.03,.21,.18,.65)
 for(const i of [-1,1]){
  ball(fish,'ed8143',0,.075*i,-.39,.06,.15,.32).setLocalEulerAngles(i*33,0,0)
  ball(fish,dark,.087*i,.045,.21,.05,.05,.05)
  ball(fish,'ffa657',.11*i,0,-.03,.13,.05,.22)
 }
 return fish
}
function makeRiver(){
 const surface=group(world,0,.045,8)
 surface.addComponent('render',{type:'plane',material:waterMaterial,castShadows:false})
 surface.setLocalScale(34,1,4.48)
 const rod=group(world),line=box(world,'+b6d6bb',0,0,0,.012,.012,1),bob=group(world)
 disc(rod,wood,0,1.12,0,.052,2.65,.052)
 for(const y of [.18,1,1.83,2.42])disc(rod,'e8bb58',0,y,0,.072,.06,.072)
 ball(rod,dark,.08,.12,0,.19,.2,.18)
 ball(bob,'+ef4522',0,.12,0,.2,.22,.2)
 ball(bob,'+fff7cd',0,.025,0,.22,.12,.22)
 const school=[-4,4.3,-8.4,9.8].map((x,i)=>({fish:trout(world),x,z:7.4+i%2*1.1}))
 const ripples=Array.from({length:10},()=>{
  const root=group(world),flat=group(root)
  flat.setLocalEulerAngles(90,0,0)
  ring(flat,0,0,0,1,'+528f99',.018)
  root.enabled=false
  return {root,age:1}
 })
 const foam=Array.from({length:36},(_,i)=>ball(world,'+92babc',0,0,0,.18+i%4*.08,.018,.038))
 river={rod,line,bob,school,ripples,foam,catch:trout(world),wake:0,slot:0}
 for(const e of [rod,line,bob,river.catch])e.enabled=false
}
function ripple(x,z){
 const r=river.ripples[river.slot++%river.ripples.length]
 r.root.setPosition(x,.067,z);r.age=0;r.root.enabled=true
}
function fishAction(){
 const s=state
 if(!s||!canJump()||jumpTime||!byWater(s)||swimming(s))return
 if(cast){
  if(cast.stage==='bite'){
   cast.stage='reel';cast.t=0;note(784)
  }else if(cast.stage==='wait')stopFishing()
  show();return
 }
 const side=s.x<0?-1:1
 const x=Math.abs(s.x)<1.7?side*3.5:side*clamp(Math.abs(s.x)+1.4,3,12.6)
 const z=8+(s.z>8?-.34:.34)
 heading=Math.atan2(x-s.x,z-s.z)*180/Math.PI
 orbit=Math.atan2(s.x-x,s.z-z)
 if(Math.abs(orbit-view)>Math.PI)view+=Math.sign(orbit-view)*Math.PI*2
 cast={x,z,t:0,bite:1.9+Math.random()*1.9,stage:'wait'}
 clearInput();light.enabled=false;show()
}
function stopFishing(){
 if(!cast)return
 cast=null
 for(const e of [river.rod,river.line,river.bob,river.catch])e.enabled=false
 light.enabled=carrying()
 show()
}
function fishingPrompt(s){
 if(swimming(s))return ['Nada hacia la orilla para salir del agua.']
 if(cast){
  if(cast.stage==='reel')return ['¡Ya casi está!']
  if(cast.stage==='bite')return [phone()?'¡Picó! Toca Recoger.':'¡Picó! Pulsa P para recoger el pez.','Recoger',fishAction]
  return ['Espera a que se hunda el flotador. Muévete para cancelar.']
 }
 const cue=phone()?'Toca Pescar':'Pulsa P'
 if(s.fish>0)return ['Peces: '+s.fish+' · '+cue+' para pescar más o lleva el pescado a la cocina.','Comer',()=>perform('eat',1.3,[s.x,s.z],.72,()=>{
  s.fish--;s.eaten++;note(659);river.catch.enabled=false
 })]
 return [s.eaten?'¡Qué rico! '+cue+' para pescar otro.':cue+' o entra al río para nadar.']
}
function updateRod(s,dt){
 const f=cast,{rod,line,bob}=river
 f.t+=dt
 if(f.stage==='wait'&&f.t>=f.bite){f.stage='bite';note(880);ripple(f.x,f.z);show()}
 const reel=f.stage==='reel'?smooth(f.t/.92):0
 const bite=f.stage==='bite'
 const hand=joints.find(j=>j.side===1)?.arm
 const grip=hand?handPoint(hand):new pc.Vec3(s.x,1,s.z)
 const launch=smooth(f.t/.58)
 rod.enabled=line.enabled=true;bob.enabled=!reel
 rod.setPosition(grip);rod.setEulerAngles(-22+launch*78-38*reel,yaw,0)
 const tip=rod.getWorldTransform().transformPoint(new pc.Vec3(0,2.42,0))
 const end=new pc.Vec3(f.x,.11+(bite?-.14+.095*Math.sin(time*19):.03*Math.sin(time*5)),f.z)
 if(f.stage==='wait'&&launch<1){
  end.lerp(tip,end,launch);end.y+=1.3*Math.sin(launch*Math.PI)
  if(f.t+dt>=.58)ripple(f.x,f.z)
 }
 if(bite&&time>river.wake){ripple(f.x,f.z);river.wake=time+.37}
 if(f.stage==='reel'){
  end.lerp(end,new pc.Vec3(s.x,2.32,s.z),reel);end.y+=Math.sin(reel*Math.PI)*1.45
  river.catch.enabled=true;river.catch.setPosition(end);river.catch.setEulerAngles(-55,yaw+90,15*Math.sin(f.t*19))
 }
 bob.setPosition(end)
 line.setPosition(new pc.Vec3().lerp(tip,end,.5))
 line.setLocalScale(.014,.014,Math.max(.001,tip.distance(end)))
 if(tip.distance(end)>.001)line.lookAt(end)
 if(f.stage==='reel'&&f.t>1.43){s.fish++;stopFishing();note(1046)}
}
function updateRiver(s,dt){
 waterMaterial.setParameter('clock',time)
 waterMaterial.setParameter('daylight',dawn())
 for(const [i,e] of river.foam.entries()){
  const fall=i<12
  e.setPosition(fall?14.2+.25*Math.sin(i):14-((i*5.73+time*(.78+i%4*.15))%28),fall?4.2-((time*4+i*.36)%4):.071,6.23+(i*1.37)%3.52+.09*Math.cos(i+time*2))
  e.setLocalEulerAngles(0,0,fall?86:0)
 }
 for(const [i,a] of river.school.entries()){
  const u=((time+i*1.71)%(4.6+i*.53))/.88
  a.fish.enabled=u<1
  if(u<1){
   const dir=i%2?1:-1
   a.fish.setPosition(a.x+dir*2.15*(u-.5),.04+4.9*u*(1-u),a.z)
   a.fish.setEulerAngles(Math.atan2(4.9*(2*u-1),2.15)*180/Math.PI,dir*90,0)
   if(u<dt/.88||u+dt/.88>=1)ripple(a.fish.getPosition().x,a.z)
  }
 }
 if(swimming(s)&&river.wake<time){ripple(s.x,s.z);river.wake=time+(dir?.29:.92)}
 for(const r of river.ripples){
  if(!r.root.enabled)continue
  r.age+=dt
  const size=.07+.72*r.age
  r.root.setLocalScale(size,1-r.age,size)
  r.root.enabled=r.age<.9
 }
 if(cast)updateRod(s,dt)
 if(gesture?.kind==='eat'&&gesture.p<.72){
  river.catch.enabled=true
  const a=yaw*Math.PI/180
  river.catch.setPosition(s.x+.36*Math.sin(a),1.05+.4*smooth(gesture.p/.48),s.z+.36*Math.cos(a))
  river.catch.setEulerAngles(0,yaw+90,0)
 }
}

function valleyRim(){
 // Forested slopes behind both ends of the valley and along the river.
 for(const side of [-1,1]){
  for(let i=-7;i<=7;i++){
   if(side<0&&Math.abs(i)<4)continue
   const x=i*2.86,z=side*(24+rand()*3),h=3+rand()*5
   ball(world,'566144',x,0,z,9,h*2,8)
   disc(world,wood,x,h+2,z,1+rand(),12,1.6,rand()*13-7)
   bush(x,z,h+5,7+rand()*5)
   bush(x,z-side*(Math.abs(x)<6?-3:3.8),1.1,3+rand()*2)
  }
  for(let j=0;j<6;j++){
   const x=side*(6.6+rand()*3),z=13+j*1.63
   disc(world,wood,x,4,z,1.6,11,1.74,rand()*12-6)
   bush(x,z,8+rand()*2,6)
   bush(x,z,.62,3.4)
  }
  for(let j=0;j<18;j++){
   const x=side*(2.4+j*.69),z=8+(j%2?1:-1)*2.26
   ball(world,'677055',x,.01,z,.84,rand()*.33+.15,.64)
  }
 }
 for(let j=-3;j<=3;j++){
  const z=8+j*.44,h=4.4+rand()*.3
  ball(world,'535c48',17,1,z,5,7.2,3.7)
  box(world,j%2?'81b4b6':'a8d1cb',14.49,h/2,z,.21,h,.46,-4)
  ball(world,'cee6db',14,.17,z,1.6,.46,.84)
 }
}
const scenery=app.batcher.addGroup('Pueblo',false,15)
function village(){
 villageLights.length=0
 forest()
 box(world,'556438',0,-.32,-25,70,.62,120)
 for(let j=0;j<60;j++){
  const z=18-j*.56
  if(Math.abs(z-8)>2.9)ball(world,'938166',rand()*.38-.19,-.053,z,2.72+rand()*.54,.16,1.78)
 }
 disc(world,'97856b',0,.012,plazaZ,10,.025,10)
 
 for(let i=-5;i<=5;i++)box(world,wood,rand()*.18,.08,8+i*.4,3.35+rand()*.2,.13,.38).setLocalEulerAngles(0,rand()*2-1,0)
 for(const i of [-1,1]){
  
  for(let j=0;j<26;j++)bush(i*(14+rand()*3),rand()*27-17,.65,2+rand())
  for(const z of [5.93,10.07]){disc(world,dark,i*1.6,.5,z,.25,1,.25);lamp(world,i*1.6,1.3,z,false);villageGlow(world,i*1.6,1.3,z,z-plazaZ)}
 }
 for(const [x,z,angle] of cottages){
  cottage(x,z,angle)
  if(!x)continue
  for(let j=4;j<=15;j++){
   const f=j/18
   ball(world,'938166',x*f,-.031,plazaZ+(z-plazaZ)*f,2.2,.11,2.1)
  }
 }
 for(let j=0;j<18;j++){
  const a=j*Math.PI/9
  ball(world,"a49980",2.72*Math.cos(a),.03,plazaZ+2.72*Math.sin(a),.92,.083,.72)
 }
 for(let j=0;j<44;j++){
  const x=(j%2?1:-1)*(1.75+rand()*.46),z=5+rand()*10
  if(Math.abs(z-8)>2.25&&(x>0||z<14.2))ball(world,j%3?cream:pink,x,.27,z,.19,.24,.19)
 }
 valleyRim()
 shadowTrail()
 // Batch only fixed geometry. Renzo, neighbors and particles move independently.
 for(const render of world.findComponents('render')){
  if(render.entity.enabled&&render.castShadows)render.batchGroupId=scenery.id
 }
 makeRiver()
 makePorch()
 const grove=group(world,0,0,treeZ+7*treeScale)
 grove.setLocalScale(treeScale,treeScale,treeScale)
 if(models.renzo){
  const tree=instantiate('renzo',grove,11)
  tree.setLocalPosition(0,0,-7)
  // Renzo's source mesh has an open mouth. A retractable lower jaw fills it at rest.
  mouth=group(grove)
  const jaw=group(mouth,0,0,-5.27)
  jaw.setLocalScale(1,1,.49)
  sweep(jaw,[[0,-.6,0,1.7],[0,.6,0,1.53],[0,2,0,1.43],[0,3,0,1.4],[0,3.56,0,1.18],[0,3.94,0,.86],[0,4.15,0,.04]],'936639',bark,48)
  const interior=group(grove,0,1.65,-6.1)
  interior.addComponent('light',{type:'omni',color:color('ffb443'),intensity:4,range:4})
  halo(interior,0,0,.2,3.8)
  mouth.interior=interior
  interior.enabled=state.open
  if(state.open){mouth.enabled=false;mouth.setLocalScale(1,.001,1)}
 }else ancientTree(grove)
 planter()
 if(state.rescued)prepareFinale()
 populateVillage()
 if(state.won)placeTreasures()
 foliage()
 leaves=Array.from({length:32},(_,i)=>ball(world,i%2?'92a443':'bd8d3e',0,0,0,.095,.021,.23))
}
// Sweep irregular rings along a branch, root or rock profile.
function sweep(parent,path,tint,texture=bark,n=14){
 const v=[],uv=[],idx=[],points=path.map(([x,y,z])=>new pc.Vec3(x,y,z))
 let axis=new pc.Vec3(0,0,1)
 points.forEach((p,j)=>{
  const dir=new pc.Vec3().sub2(points[Math.min(j+1,points.length-1)],points[Math.max(0,j-1)]).normalize()
  if(Math.abs(dir.dot(axis))>.98)axis=new pc.Vec3(1,0,0)
  const right=new pc.Vec3().cross(axis,dir).normalize()
  axis=new pc.Vec3().cross(dir,right).normalize()
  for(let i=0;i<=n;i++){
   const a=i*2*Math.PI/n,r=path[j][3]*(1+.08*Math.sin(a*5+j*.38)+.048*Math.cos(a*7))
   const pt=p.clone().addScaled(right,r*Math.cos(a)).addScaled(axis,r*Math.sin(a))
   v.push(pt.x,pt.y,pt.z);uv.push(i/n*2,j/(path.length-1))
   const k=j*(n+1)+i
   if(i<n&&j)idx.push(k-n-1,k-n,k,k,k-n,k+1)
  }
 })
 const mesh=new pc.Mesh(app.graphicsDevice)
 mesh.setPositions(v);mesh.setUvs(0,uv);mesh.setNormals(pc.calculateNormals(v,idx));mesh.setIndices(idx);mesh.update()
 const m=mats['s'+tint]??=new pc.StandardMaterial()
 m.diffuse=color(tint.slice(-6))
 if(tint.startsWith('+'))m.emissive=m.diffuse
 else m.diffuseMap=texture
 m.cull=pc.CULLFACE_NONE;m.update()
 group(parent).addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,m)]})
}
function ancientTree(grove){
 const t=group(grove,0,0,-6.85)
 sweep(t,[[0,-1,-2,2.55],[0,1,-2,2.55],[0,2.9,0,2.62],[0,5,0,2.93],[-.4,8,0,2.6],[.2,13,0,3.4]],'716046',bark,54)
 for(const side of [-1,1]){
  const limb=(points,c='776446',tex=bark)=>sweep(t,points.map(([x,y,z,r])=>[side*x,y,z,r]),c,tex)
  for(let j=0;j<7;j++){
   const u=j/6
   limb([[1.52+u,6,1,.42],[1.95+u*.5,3.5,1.15,.53],[1.62+u*1.6,1.52,2,.72],[1.83+u*3.3,.55,3.5-u,.49],[2.5+u*4,.13,4.55-u,.23],[3.6+u*4,-.18,5.7-u,.04]],j%2?'67573e':'857250')
   limb([[1.65+u,1.72,2.32,.28],[1.82+u*3.2,.94,3.45-u,.24],[2.56+u*4,.19,4.6-u,.1]],'66713b',moss)
   limb([[1,5+j*.5,0,1.22],[3,6+j*.4,0,1],[5,6.8+j*.32,1-j*.6,.61],[8,7+j*.64,2-j,.15]])
  }
  for(let j=0;j<13;j++){
   const x=2+rand()*4,y=6+rand(),z=rand()*3
   limb([[x,y,z,.045],[x+.14,y-.7,z,.03],[x-.15,y-1-rand()*2,z,.004]],'495433')
  }
  ball(t,'231e19',side*.99,3.93,2.59,.97,.41,.35,side*12)
  ball(t,'+ffc260',side*.94,3.93,2.76,.15,.105,.091)
  for(let j=0;j<4;j++)limb([[.09,3.99+j*.12,2.87,.09],[.48,4.14+j*.12,2.87,.17],[1.16,4.36+j*.105,2.55,.2],[1.81,4.42+j*.08,2.1,.13],[2.32,4.19,1.64,.02]],j===3?'738041':'92815a',j===3?moss:bark)
  for(let j=0;j<5;j++)limb([[.03,3.08-j*.05,3.02,.12],[.81,3.02-j*.09,2.96,.18],[1.53,2.71-j*.13,2.78,.18],[1.83,1.78-j*.18,2.87,.15],[1.78,.1,3.22+j*.13,.04]],j%2?'786647':'8b7855')
  limb([[1.78,4,1,.37],[2.86,4.44,1.4,.19],[3.4,4.34,1.52,.09],[3.4,3.48,1.52,.025]])
  lamp(t,side*3.4,3.23,1.52,true)
 }
 sweep(t,[[0,2.96,3.02,.05],[0,3.13,3.14,.45],[0,3.44,3.05,.32],[0,4.56,2.63,.13]],'9b8359')
 // The closed lower lip withdraws into the trunk, revealing a recessed passage.
 for(let j=0;j<6;j++){
  const path=[]
  for(let k=0;k<=16;k++){
   const a=k*Math.PI/16
   path.push([1.67*Math.cos(a),.12+2.87*Math.sin(a),2.95-j*.38,.28])
  }
  sweep(t,path,j%2?'60442b':'49321f')
  box(t,wood,0,.055+j*.091,3.11-j*.43,3,.16,.46)
 }
 ball(t,'140f0b',0,1.22,.85,3.4,3.7,.36)
 const inner=group(t,0,1.4,2.25)
 inner.addComponent('light',{type:'omni',range:3.3,intensity:3.8,color:color('ff9e39')})
 halo(t,0,1.1,1.38,3.9)
 mouth=group(t)
 for(let j=-8;j<=8;j++){
  const x=j*.18,h=2.66*Math.sqrt(1-(x/1.67)**2)
  sweep(mouth,[[x,-.1,3.16,.15],[x*.98,h*.57,3.28,.14],[x,h,3.18,.12]],'786448')
 }
 ball(mouth,'271c13',0,1.5,3.41,2.29,.089,.14)
}
function foliage(){
 const v=[],idx=[],colors=[]
 for(let j=0;j<170;j++){
  const a=j*.88,x=Math.cos(a)*(9+rand()*10),y=4.7+rand()*5,z=Math.sin(a)*13
  if(Math.abs(x)<6)continue
  for(let k=0;k<76;k++){
   const u=x+rand()*3-1.5,h=y+rand()*1.6,d=z+rand()*3
   const i=v.length/3,w=.035+rand()*.085,b=.23+rand()*.42
   v.push(u-w,h,d,u,h+w*.54,d+.14,u+w,h-.1,d+.32,u,h-w*.72,d+.17)
   idx.push(i,i+1,i+2,i,i+2,i+3)
   for(let l=0;l<4;l++)colors.push(b*.84,b,b*.42,1)
  }
 }
 const mesh=new pc.Mesh(app.graphicsDevice)
 mesh.setPositions(v);mesh.setColors(colors);mesh.setIndices(idx)
 mesh.setNormals(pc.calculateNormals(v,idx));mesh.update()
 const m=new pc.StandardMaterial();m.diffuseVertexColor=true;m.cull=pc.CULLFACE_NONE;m.update()
 group(world).addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,m)]})
}
const beds=[[-2.62,.8],[2.62,.8],[0,-2.65]]
// Unlit recesses stay dark even when the lantern is against the threshold.
const voidMat=new pc.StandardMaterial()
voidMat.useLighting=false;voidMat.emissive=color('030511');voidMat.diffuse=color('000000');voidMat.update()
function passage(x,z,reverse=false){
 const portal=group(world,x,0,z)
 if(reverse)portal.setLocalEulerAngles(0,180,0)
 for(const e of [box(portal,dark,0,1.22,0,2.48,2.46,.08),disc(portal,dark,0,2.44,0,2.48,.08,2.48)]){
  e.render.material=voidMat;e.render.castShadows=false
  if(e.render.type==='cylinder')e.setLocalEulerAngles(90,0,0)
 }
 for(const d of [.12,.48,.84])arch(portal,0,d,1.36,2.4,d===.84?'8c7657':'362f32')
 for(const side of [-1,1])lamp(portal,side*1.64,1.95,1)
 for(let i=0;i<3;i++)box(portal,'756c52',0,.04,.55+i*.52,2.4,.08,.49)
 return portal
}
function dungeon(){
 hall(false)
 passage(0,8.34,true)
 const shrine=group(world,0,0,-6.33)
 for(const r of [1.12,1.29,1.91,2.04])ring(shrine,0,3.34,.35,r,r===1.29?'+69cebf':'988969',.046)
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6
  box(shrine,'+6edaca',Math.sin(a)*1.61,3.34+Math.cos(a)*1.61,.41,.12,.31,.09,-30*j)
 }
 point(shrine,0,3.34,1.4,'53e7e5',8,4)
 for(const side of [-1,1]){
  for(let j=0;j<26;j++){
   const x=side*(5.85+rand()*1.6),z=rand()*12-5,h=.16+rand()*.64
   ball(world,'384b40',x,0,z,1.37,h,1.23)
   disc(world,'84958d',x,h*.6,z,.085,h*.9,.085)
   ball(world,'+58abac',x,h,z,.35,.16,.35)
  }
 }
 if(state.room===3){
  for(const [r,y,c] of [[3.24,.06,'373842'],[2.96,.16,'997745'],[2.8,.24,'4f6163']])disc(world,c,0,y,0,r,.15,r)
  if(state.won)return
  bindings=group(world)
  const fairy=group(world,0,.34,0)
  if(models.tori)character('tori',fairy)
  else person(fairy,true)
  for(const side of [-1,1]){
   for(let i=0;i<3;i++)sweep(bindings,[[side*(2+i*.4),0,-.86,.21],[side*1.39,.46,.1,.16],[side*(.58+i*.23),1.06,.62,.1],[side*(.44+i*.36),1.48+i*.4,.58,.04]],wood)
   point(world,side*1.69,1.3,-1.45,'72cffe',4,3.5)
  }
  releaseAura=point(world,0,2.85,1.6,'ffdda5',4,2.2)
  return
 }
 flowers=beds.map(([x,z],i)=>{
  for(let j=0;j<9;j++){
   const stem=group(world,x,0,z);stem.setLocalEulerAngles(0,j*40,0)
   ball(stem,'527239',0,.2,.38,.31,.16,1.02).setLocalEulerAngles(-23,0,0)
   ball(stem,'454d45',0,.018,.78,.48,.23,.43)
  }
  disc(world,leaf,x,.27,z,.13,.54,.13)
  point(world,x,1.26,z,['db8aff','69bbff','ffae41'][i],3.25,2.9)
  return Array.from({length:6},(_,j)=>{
   const pivot=group(world,x,.42,z);pivot.setLocalEulerAngles(0,j*60,0)
   return ball(pivot,['bd70ee','65bcff','ffa639'][i],0,.36,.16,.46,.89,.44)
  })
 })
 for(const [y,w,h,c] of [[.01,1.56,.04,'514b48'],[.04,1.31,.04,'be9047'],[.06,1.16,.03,'5a5248']])
  disc(world,c,0,y,0,w,h,w)
 key=group(world);key.enabled=false
 if(models.goldkey){
  const model=instantiate('goldkey',key,1.35)
  model.setLocalPosition(0,-.57,0)
  for(const r of model.findComponents('render'))for(const mesh of r.meshInstances){
   const mat=mesh.material
   mat.emissiveMap=mat.diffuseMap;mat.emissive=color('f4a631');mat.emissiveIntensity=.64;mat.update()
  }
 }else{
 disc(key,gold,0,0,0,.13,1,.13)
 ring(key,0,.6,0,.22,'cc9234',.065)
 box(key,gold,.14,-.42,0,.36,.14,.13)
 }
 halo(key,0,.12,0,2)
 const portal=passage(4.2,-6.42)
 gate=group(portal,0,0,.91)
 gate.enabled=!state.gate
 key.enabled=state.lit.every(Boolean)&&!state.key
 state.lit.forEach((lit,i)=>{
  if(!lit)return
  for(const petal of flowers[i]){
   petal.setLocalPosition(0,.18,.43);petal.setLocalEulerAngles(68,0,0)
  }
  const [x,z]=beds[i]
  halo(world,x,.78,z,1.85);ball(world,gold,x,.71,z,.54,.54,.54)
 })
 for(let i=-3;i<=3;i++){
  const a=i*.37
  sweep(gate,[[a,0,0,.22],[a+.21,1,.06,.21],[a-.24,2,.12,.18],[a,2.45+Math.sqrt(1.52-a*a),0,.21]],wood)
 }
 ring(gate,0,1.58,.44,.38,'c49648',.09)
 ball(gate,gold,0,1.58,.48,.3,.3,.21)
 point(portal,0,1.6,1,'ffae46',4,2.7)
}
function enter(room,x,z){
 if(state.room===1&&state.won)for(const {room,x,z,next,wait,inside,angle} of friends){
  walkState[room]={x,z,next,wait,inside,angle}
 }
 river=cast=null;swim=0
 jumpTime=0
 reveal=room===1&&!state.visited?4.6:0
 if(room===1)state.visited=true
 const cottage=insideHouse(room)
 $('arrival').hidden=!reveal
 $('trail').toggleAttribute('hidden',room!==1||(state.rescued&&!state.won))
 document.body.classList.toggle('reveal',!!reveal)
 sun.light.intensity=room===1?1.55:cottage?.62:.36
 app.scene.ambientLight=color(room===1?'858d99':cottage?'9b8070':'72839c')
 const fog=app.scene.fog
 fog.type=pc.FOG_LINEAR
 fog.color=color(room===1?'abb1a3':cottage?'382a22':'24292b')
 fog.start=room===1?10:7;fog.end=room===1?51:24
 camera.camera.clearColor=fog.color
 heading=yaw=180;followX=x;followZ=z
 gait=phase=stride=0;clearInput();centerView();view=0
 $('center').hidden=false
 guide.setPosition(intro?-2.76:x,1.55,intro?-2.1:z)
 state.room=room;state.x=x;state.z=z;dir=''
 toririg=null;family=null;world?.destroy();world=group();seed=93
 resident=null
 if(cottage){
  home()
  if(walkState[room]?.inside){
   const [id,name]=neighbors[room-4]
   resident={name,x:.82,z:-1.8}
   const pivot=group(world,resident.x,.05,resident.z)
   pivot.setLocalEulerAngles(0,26,0)
   neighborNod(instantiate(id,pivot,id==='milo'?1.48:1.6))
  }
 }
 else if(room===1)village()
 else dungeon()
 light.light.color=state.blueOn?blue:amber;light.light.range=3;light.light.intensity=2
 light.enabled=carrying()
 fireflies=Array.from({length:room===1?42:17},()=>ball(world,gold,rand()*12-6,1,rand()*(room===1?20:9)-5,.066,.066,.066))
 $('place').textContent=['Casita de Luca','Pueblito de hadas','Sala de las flores','Cámara de las raíces','Casa de Luma','Casa de Milo','Casa de Nina'][room]
 show()
}
function reset(){
 seated=null;cookbook.close()
 walkState={}
 rest=null
 entry=null;canvas.style.opacity=''
 document.body.classList.remove('entry')
 lanternStyle='acorn';chooseLantern()
 gesture=null;family=null;intro=wakeDuration
 state={wild:0,carrot:0,regrow:{wild:0,carrot:0},meal:null,apples:0,receivedApple:false,blueOn:false,fish:0,eaten:0,picked:[],delivered:[],lamp:false,open:false,lit:[false,false,false],key:false,gate:false,rescued:false,gift:false,planted:false,won:false}
 body.setLocalEulerAngles(0,0,0);enter(0,-1.95,-2.09)
}
let audio
const clips=new Map(),banks=['Wood','Stone','Moss']
const soundFiles=['Cottage-Door-Open','Fairy-Wings-Soft-Flutter','Lantern-Warm-Glow','Papa-Tree-Mouth-Open','Pickup-Acorn-Lantern','Pickup-Root-Key','Root-Door-Unlock-and-Open',...banks.flatMap(b=>[1,2,3].map(n=>'Footstep-'+b+'-0'+n))]
let steps=0,lastSurfaceBeat=0,nextFlutter=0
// Original 6/8 themes. Schedule ahead on the audio clock, independent of rendering.
const scores={
 home:[.33,[50,47,43,45,50,42,43,45],[74,78,81,76,74,71,69,73,78,81,85,81,79,76,73,69]],
 night:[.43,[47,43,50,45,47,40,43,42],[74,73,71,0,69,66,64,0,66,69,71,74,73,0,66,0]],
 trail:[.48,[35,35,31,30,35,33,28,30],[59,0,66,0,62,0,61,0,59,0,57,0,55,0,54,0]],
 roots:[.39,[40,47,43,45,40,38,43,47],[67,71,74,0,71,69,66,0,64,67,69,74,71,0,66,0]],
 dawn:[.275,[50,45,47,43,50,42,43,45],[74,78,81,85,83,81,79,76,78,81,86,85,83,79,81,73]]
}
let musicBus,theme='',nextBeat=0,beatIndex=0,muted=false
function voice(midi,start,length,level,attack){
 const osc=audio.createOscillator(),env=audio.createGain()
 osc.frequency.value=440*2**((midi-69)/12)
 env.gain.setValueAtTime(0,start)
 env.gain.linearRampToValueAtTime(level,start+attack)
 env.gain.exponentialRampToValueAtTime(.0001,start+length)
 osc.connect(env).connect(musicBus)
 osc.start(start);osc.stop(start+length)
}
function scoreTick(){
 if(!state||audio.state!=='running')return
 const s=state,now=audio.currentTime
 const song=insideHouse(s.room)?'home':s.room!==1?'roots':s.z< -14?'trail':s.planted?'dawn':'night'
 const quiet=muted||document.hidden||phonePaused
 musicBus.gain.setTargetAtTime(quiet?0:(gesture||s.planted&&!s.won)?.34:.74,now,.09)
 if(quiet)return
 if(song!==theme||nextBeat<now){
  if(song!==theme)beatIndex=0
  theme=song;nextBeat=now+.035
 }
 const [step,roots,tune]=scores[theme]
 while(nextBeat<now+.22){
  const bar=Math.floor(beatIndex/6)%8,i=beatIndex%6,root=roots[bar]
  const third=[35,40,42,47].includes(root)?3:4
  if(!i){
   voice(root,nextBeat,step*8,.115,.135)
   voice(root+7,nextBeat,step*7,.047,.24)
  }
  if(theme!=='trail'||i%3===0){
   const pitch=root+[12,19,12+third,24,19,12+third][i]
   voice(pitch,nextBeat,step*3.9,i===0?.06:.04,.014)
   voice(pitch+12,nextBeat,step*1.4,.011,.009)
  }
  const melody=tune[2*bar+(i===0?0:1)]
  if(melody&&i%3===0){
   voice(melody,nextBeat,step*5,.084,.084)
   voice(melody+12,nextBeat,step*3,.012,.08)
  }
  beatIndex++;nextBeat+=step
 }
}
$('music').onclick=()=>{
 muted=theme?!muted:false
 $('music').setAttribute('aria-pressed',String(!muted))
 $('music').title=muted?'Activar música':'Silenciar música'
 if(musicBus)scoreTick()
}
function unlockSound(){
 if(!window.AudioContext)return
 if(!audio){
  audio=new AudioContext()
  musicBus=audio.createGain()
  musicBus.connect(audio.destination)
  setInterval(scoreTick,90)
  document.addEventListener('visibilitychange',scoreTick)
  for(const id of soundFiles)fetch('./'+id+'.wav').then(r=>r.arrayBuffer()).then(data=>audio.decodeAudioData(data)).then(buffer=>clips.set(id,buffer)).catch(e=>console.warn(id,e))
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{})
}
for(const event of ['pointerdown','keydown','touchend'])window.addEventListener(event,unlockSound,{capture:true,passive:true})
function sound(id,volume=.5){
 const clip=clips.get(id)
 if(!clip||audio.state!=='running'||phonePaused)return
 const source=audio.createBufferSource(),gain=audio.createGain()
 source.buffer=clip;gain.gain.value=volume
 source.connect(gain).connect(audio.destination);source.start()
}
function footstep(surface){
 sound('Footstep-'+surface+'-0'+(1+steps++%3),.34)
}
function movementSound(s){
 const beat=Math.floor((stride+1.57)/Math.PI)
 if(!swimming(s)&&!jumpTime&&dir&&beat!==lastSurfaceBeat){
  const surface=insideHouse(s.room)?'Wood':s.room!==1?'Stone':Math.abs(s.z-8)<1.8?'Wood':s.z>5||s.z< -12?'Moss':'Stone'
  footstep(surface)
 }
 lastSurfaceBeat=beat
 if(!intro&&time>nextFlutter&&(s.room===3||s.rescued||s.room===1&&s.z<4&&s.z> -12)){
  nextFlutter=time+4.6;sound('Fairy-Wings-Soft-Flutter',.2)
 }
}
const neighbors=[['luma','Luma',-6.55,2.65,'La luz de Renzo se apagó. ¡Acércate a sus raíces!'],['milo','Milo',6.65,-3.56,'Busca tres flores. Cada una guarda una nota.'],['fairy','Nina',-5.55,-7.15,'Tu linterna puede despertar las flores.']]
let friends=[],walkState={},resident=null
const walks={
 luma:[[-4.8,3.45],[-3.7,1.65],[-5.3,.35]],
 milo:[[5.45,-1.6],[4,0],[4.7,-3.45]],
 fairy:[[-3.4,-6],[-2.7,-8.4],[-5,-9]]
}
// Keep the doorstep clear even when Luca stops in the entrance.
function onPorch(f){return f.next>=f.route.length-3||f.next===0}
function stroll(f,dt,distance){
 const [x,z]=f.route[f.next]
 const dx=x-f.x,dz=z-f.z,len=Math.hypot(dx,dz)
 if(f.wait>0){f.wait-=dt;return}
 if(distance<1.65&&!onPorch(f))return
 if(f.inside){f.inside=false;f.pivot.enabled=true}
 const travel=Math.min(len,dt*1.13)
 if(len){f.x+=travel*dx/len;f.z+=travel*dz/len}
 f.step+=travel*6
 if(travel===len){
  f.inside=f.next===f.route.length-2
  f.pivot.enabled=!f.inside
  f.wait=f.inside?4:f.next<f.route.length-4?1.6:0
  f.next=(f.next+1)%f.route.length
 }
 return Math.atan2(dx,dz)
}
// The three neighbors have a single unrigged mesh. Blend the nod at the neck.
function neighborNod(model){
 const mi=model.findComponent('render').meshInstances[0],mesh=mi.mesh
 if(!mesh.morph){
  const vertices=[]
  mesh.getPositions(vertices)
  const delta=new Float32Array(vertices.length),step=new Float32Array(vertices.length)
  const {center,halfExtents}=mesh.aabb
  for(let i=0;i<vertices.length;i+=3){
   const leg=smooth((center.y-.06*halfExtents.y-vertices[i+1])/halfExtents.y)
   step[i+2]=.19*halfExtents.y*leg*clamp((vertices[i]-center.x)*18,-1,1)
   const y=vertices[i+1]-.61,z=vertices[i+2]
   const angle=.29*smooth((y+.055)/.14)
   delta[i+1]=y*(Math.cos(angle)-1)-z*Math.sin(angle)
   delta[i+2]=z*(Math.cos(angle)-1)+y*Math.sin(angle)
  }
  mesh.morph=new pc.Morph([new pc.MorphTarget({name:'Nod',deltaPositions:delta}),new pc.MorphTarget({name:'Paso',deltaPositions:step})],app.graphicsDevice)
 }
 if(!mi.morphInstance)mi.morphInstance=new pc.MorphInstance(mesh.morph)
 return mi.morphInstance
}
function populateVillage(){
 friends=[]
 for(const [index,[id,name,x,z,line]] of neighbors.entries()){
  if(!models[id])continue
  const pivot=group(world,x,.08,z)
  const head=neighborNod(instantiate(id,pivot,id==='milo'?1.48:1.6))
  const room=4+index
  const d=doors.find(d=>d.room===room)
  const porch=[d.x+1.35*d.dx,d.z+1.35*d.dz]
  const route=[[x,z],...walks[id],[x,z],porch,[d.x-.85*d.dx,d.z-.85*d.dz],porch]
  const f={pivot,head,name,x,z,line,angle:0,room,route,next:1,wait:1+friends.length*2,step:0}
  Object.assign(f,walkState[room])
  pivot.enabled=!f.inside
  friends.push(f)
 }
}
function nearbyFriend(){
 return friends.find(f=>!f.inside&&near(f.x,f.z,1.32))
}
function updateFriends(s,dt){
 for(const [i,f] of friends.entries()){
  const distance=Math.hypot(s.x-f.x,s.z-f.z)
  const talking=gesture?.kind==='deliver'&&distance<1.65
  const direction=s.won&&!talking?stroll(f,dt,distance):undefined
  if(s.won&&distance<1.6&&direction!==undefined)show()
  const moving=direction!==undefined
  const facing=moving?direction:distance<4?Math.atan2(s.x-f.x,s.z-f.z):Math.atan2(-f.x,plazaZ-f.z)
  const diff=facing-f.angle
  f.angle+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*4))
  const joy=smooth((dawn()-.15-i*.09)*2.1),beat=time*(2.7+i*.26)+i*2
  const listening=1-smooth((distance-1.2)/2)
  const breath=Math.sin(beat*.6)
  f.head.setWeight(0,(1-joy)*(.84-.56*listening)+.09*breath+.16*listening*Math.sin(beat*1.6))
  f.head.setWeight(1,moving?Math.sin(f.step):0)
  f.pivot.setLocalEulerAngles(moving?4:(1-joy)*(3+breath),f.angle*180/Math.PI,moving?2.6*Math.sin(f.step):Math.sin(beat)*1.4)
  f.pivot.setLocalPosition(f.x,.09+.016*breath+(moving?.055*Math.abs(Math.cos(f.step)):joy*.025),f.z)
 }
}
function note(n){
 if(!window.AudioContext)return
 unlockSound()
 const osc=audio.createOscillator(),gain=audio.createGain()
 osc.frequency.value=n;osc.connect(gain).connect(audio.destination)
 gain.gain.value=.13;gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+1)
 osc.start();osc.stop(audio.currentTime+1)
}
const near=(x,z,r=1.65)=>Math.hypot(state.x-x,state.z-z)<=r
// Each gesture owns the interaction until its last frame. Reset cancels it.
let gesture=null,toririg=null,lucaHead,bindings,releaseAura
const handPoint=arm=>arm.grip.getPosition().clone()
function perform(kind,seconds,target,impact,apply){
 const [x,z]=target
 const dx=x-state.x,dz=z-state.z
 if(Math.hypot(dx,dz)>.12)heading=Math.atan2(dx,dz)*180/Math.PI
 const angle=heading*Math.PI/180
 const gap=['lamp','flower','key','plant'].includes(kind)?clamp((kind==='plant'?.78:1.02)-Math.hypot(dx,dz),-.4,1):0
 gesture={kind,seconds,p:0,impact,apply,x,z,ox:state.x,oz:state.z,
  backX:-Math.sin(angle)*gap,backZ:-Math.cos(angle)*gap}
 if(kind!=='gate')clearInput()
 else dir=''
}
function advanceGesture(s,dt){
 const g=gesture
 if(!g)return
 g.p=Math.min(1,g.p+dt/g.seconds)
 const u=smooth(g.p/.38)
 const x=g.ox+g.backX*u,z=g.oz+g.backZ*u
 if(walkable(s,x,z)){s.x=x;s.z=z}
 if(g.kind==='release'&&!g.flutter&&g.p>.32){g.flutter=true;sound('Fairy-Wings-Soft-Flutter',.65)}
 if(g.apply&&g.p>=g.impact){
  const apply=g.apply;g.apply=null;apply()
 }
 if(g.petals){
  const open=smooth((g.p-.45)/.48)
  for(const petal of g.petals){
   petal.setLocalPosition(0,.36-.18*open,.16+.27*open)
   petal.setLocalEulerAngles(68*open,0,0)
  }
 }
 if(g.p>=1){gesture=null;show()}
}
const pitchRotation=new pc.Quat(),restRotation=new pc.Quat()
function shoulderPose(arm,pitch,turn,roll){
 // Start in a T pose, lower the arm, then lift it about the character's X axis.
 restRotation.setFromEulerAngles(0,0,roll)
 pitchRotation.setFromEulerAngles(pitch,turn,0)
 arm.setLocalRotation(pitchRotation.mul(restRotation))
}
// Delayed joint curves let the hand settle after the shoulder.
function pulse(p,a,b,c,d){
 return smooth((p-a)/(b-a))*(1-smooth((p-c)/(d-c)))
}
function poseLuca(s,dt){
 const kind=gesture?.kind,p=gesture?.p||0
 const reach=pulse(p,.08,.43,.65,1),extend=pulse(p,.14,.48,.66,.98)
 const lift=kind==='key'?pulse(p,.34,.61,.78,1):0
 const plant=kind==='plant'?pulse(p,.04,.57,.72,1):0
 const bow=kind==='collect'?38*reach:kind==='lamp'?17*reach:kind==='flower'?12*reach:kind==='key'?13*reach-17*lift:kind==='release'?-6*reach:kind==='gift'?8*reach:0
 const tuck=Math.sin(Math.PI*jumpTime/jumpDuration)
 const walking=dir&&!swim&&!jumpTime||family?.elapsed>0&&family.elapsed<1||gesture&&p<.36&&Math.hypot(gesture.backX,gesture.backZ)>.14
 gait+=((walking?1:0)-gait)*(1-Math.exp(-dt*(walking?15:19)))
 if(dir)phase=stride
 else if(walking)phase-=dt*8
 else phase+=dt*5*gait
 const sway=Math.sin(phase)*gait
 const breath=Math.sin(time*2.55)
 body.setLocalEulerAngles(0,yaw,0)
 body.setLocalPosition(.026*sway,.009*breath+gait*(.009-.025*Math.cos(phase*2))-.086*plant,0)
 waist?.setLocalEulerAngles(42*swim+bow+plant*43+gait*5+breath*.8,-sway*7,-sway*2.6+plant*5)
 const look=kind==='flower'?12*reach:kind==='release'?-14*reach:kind==='gift'?-12+8*reach:kind==='key'?-12*lift:0
 lucaHead?.setLocalEulerAngles(look-35*swim-16*pulse(p,0,.35,.7,1)*(kind==="eat")-10*plant-3*gait+breath*.8,4*sway+2*Math.sin(time*1.24),sway*1.7)
 let left
 for(const {arm,leg,foot,side} of joints){
  const swing=side*sway
  const up=Math.max(0,-side*Math.cos(phase))*gait
  // The sole stays level on contact and rolls off the toe on the return.
  leg.setLocalPosition(side*.07,.206+.019*up+.043*plant,.025-.032*swing)
  leg.setLocalEulerAngles(swim*(42+side*19*Math.sin(time*8))+28*swing+12*up+(side>0?36:-24)*tuck,0,0)
  foot.setLocalEulerAngles(-28*swing-5*up,0,0)
  const right=side===1
  let raise=right&&carrying()?8:0,curl=right&&carrying()?23:13,turn=0
  if(right){
   if(kind==='lamp'){raise=72*reach+8*smooth((p-.47)/.44);curl=13+24*extend+10*smooth((p-.6)/.4)}
   if(kind==='flower'){raise+=55*reach;curl+=22*extend;turn=13*reach}
   if(kind==='release'){raise+=102*reach;curl+=18*extend;turn=8*reach}
   if(kind==='collect'||kind==='deliver')raise+=62*reach
   if(kind==='gate')raise+=38*reach
   if(kind==='gift'||kind==='plant')raise+=38*reach
  }else{
   left=arm
   if(kind==='key'){raise=50*reach+72*lift;curl=13+34*extend-18*lift;turn=11*reach}
   if(kind==='gate'||kind==='release'){raise=55*reach;curl+=19*extend;turn=10*reach}
  }
  if(swim){
   raise=swim*(55+side*46*Math.sin(time*4.8));curl=22+swim*24;turn=side*22*Math.cos(time*4.8)
  }
  if(cast){raise=right?57:28;curl=right?21:44;turn=18}
  if(kind==='apple'){raise=123*reach;curl=12*reach;turn=8*reach}
  if(kind==='cook'){raise=43+17*Math.sin(p*19);curl=28;turn=18*Math.cos(p*19)}
  if(kind==='dine'||kind==='eat'||kind==='biteApple'){raise=60*reach;curl=72*reach;turn=19*reach}
  const swingAmount=right&&carrying()?7:18
  shoulderPose(arm,-raise-swingAmount*swing,-side*turn,-side*(71+7*reach+breath-29*tuck))
  arm.elbow.setLocalEulerAngles(0,-side*(curl+up*5),0)
  if(right){
   const grip=handPoint(arm)
   const pull=kind==='lamp'?smooth((p-.41)/.22):1
   light.setPosition(-1.15+(grip.x+1.15)*pull,1.5+(grip.y-1.79)*pull,-3.9+(grip.z+3.9)*pull)
   light.setEulerAngles(0,yaw,0)
  }
 }
 light.light.intensity=2+extend*(kind==='release'?8:kind==='flower'?4:1)
 if(!left)return
 const palm=handPoint(left,-1)
 if(kind==='key'){
  const grab=smooth((p-.12)/.28)
  key.setPosition(palm.x*grab,1.34*(1-grab)+(palm.y+.17)*grab,palm.z*grab)
  const scale=1-grab*.54-.45*smooth((p-.81)/.18)
  key.setLocalScale(scale,scale,scale)
  key.setLocalEulerAngles(0,view*57.296,0)
 }
 if(blueGift()&&s.blueOn&&toririg){
  const u=smooth((p-.55)/.4)
  const pos=new pc.Vec3().lerp(handPoint(toririg.arms[0]),light.getPosition(),u)
  pos.y+=.35*Math.sin(Math.PI*u)
  light.setPosition(pos)
 }
 if(s.rescued&&!s.planted){
  const f=family
  const take=kind==='gift'?smooth((p-.2)/.65):s.gift?1:0
  const offer=toririg?handPoint(toririg.arms[0]):new pc.Vec3(.84,1.37,.69)
  const pos=light.getPosition().clone()
  if(kind==='plant'){
   pos.lerp(pos,new pc.Vec3(0,.46,plazaZ),smooth((p-.33)/.41))
   light.setPosition(pos)
  }
  pos.lerp(offer,pos,take)
  f.spark.setPosition(pos.x,pos.y+.11+.36*Math.sin(take*Math.PI),pos.z)
  light.light.color=lampTint.lerp(amber,green,take)
 }
}
function blueGift(){
 return gesture?.kind==='deliver'&&gesture.x===1.58&&gesture.z===plazaZ+.46
}
function poseTori(s,dt){
 if(!toririg)return
 const {m,head,arms,wings}=toririg
 toririg.age+=dt
 const t=toririg.age,captive=s.room===3
 const p=gesture?.kind==='release'?gesture.p:0
 const free=smooth((p-.22)/.38),rise=pulse(p,.25,.63,.68,1)
 const breath=Math.sin(t*2.85),strain=pulse(t%3.6,.3,1,1.38,2.6)
 const talking=!captive&&!s.gift
 const give=gesture?.kind==='gift'?gesture.p:0
 const tending=s.won&&family?.flightToTree===1
 const offer=tending ? .78+.2*breath : blueGift()?pulse(gesture.p,.1,.45,.7,1):talking?smooth(t/.75)*(1-smooth((give-.56)/.44)):0
 const phrase=pulse(t%4.7,.5,1.05,1.24,1.97)+.65*pulse(t%4.7,2.12,2.32,2.38,2.98)
 const nod=talking?6*phrase+6*give:0
 const gaze=captive?18-11*strain-19*free:11+nod
 head.setLocalEulerAngles(gaze+breath*1.4,talking?4*Math.sin(t*1.6):3*breath,talking?-5*phrase:2*Math.sin(t*1.8))
 for(let i=0;i<2;i++){
  const side=i?1:-1
  const sweepUp=pulse(p,.19+.045*i,.57+.04*i,.65,.97)
  const lift=captive?14+12*strain*(1-free)+43*sweepUp:i?9+19*phrase*Number(talking):8+29*offer
  const spread=captive?67-54*sweepUp:65-(i?12*phrase*Number(talking):8*offer)
  shoulderPose(arms[i],-lift+breath*1.5,i?-6:12,-side*spread)
  const curl=captive?29+18*strain*(1-free)-13*sweepUp:i?22+17*phrase*Number(talking):24+16*offer
  arms[i].elbow.setLocalEulerAngles(0,-side*curl,0)
  const beat=Math.sin(t*5.1+free*12+i*.075)
  const fold=captive?43-30*free+(1.8+19*rise)*beat:18+8*beat+4*Math.sin(t*2.2)
  wings[i].setLocalEulerAngles(0,side*fold,side*(2*beat+rise*7))
 }
 m.setLocalPosition(0,captive?.44*rise+.08*free:.012*breath,0)
 if(captive){
  const loosen=smooth((p-.16)/.36)
  bindings.setLocalScale(1+loosen*.45,1-.995*loosen,1)
  releaseAura.intensity=2.2+Math.sin(p*Math.PI)**2*4
 }
}
// Positions are fixed so each pickup keeps its identity across room changes.
const errands=[
 {name:'Mamá Tori',type:'flower',need:3,request:'Luca, ¿me traes tres flores doradas para el árbol?',thanks:'¡Gracias, Luca! Esta bellota de luz azul es para ti.'},
 {name:'Milo',type:'mushroom',need:2,request:'¿Me ayudas a encontrar dos honguitos para la cena?',thanks:'¡Ya puedo preparar mi sopa de honguitos!'},
 {name:'Luma',type:'bottle',need:1,request:'¿Me traes una botellita de medicina mágica?',thanks:'¡Gracias! Con esta medicina cuidaré a las luciérnagas.'},
 {name:'Nina',type:'bottle',need:1,request:'Necesito una botellita de medicina mágica para mis alas.',thanks:'¡Mis alas vuelven a brillar! Gracias, Luca.'}
]
const treasures=[
 ['flower',3.6,1.2],['flower',-4.5,-4.6],['flower',2.3,-10.6],
 ['bottle',-3.2,4.6],['bottle',5.6,-8.3],
 ['mushroom',-2.9,11.4],['mushroom',7.3,2.8]
]
const itemNames={flower:'Flor dorada',mushroom:'Honguito',bottle:'Botellita de medicina mágica'}
let pickups=[]
function placeTreasures(){
 pickups=[]
 treasures.forEach(([type,x,z],id)=>{
  if(state.picked.includes(id))return
  const root=group(world,x,.14,z)
  if(type==='flower'){
   disc(root,'477939',0,.38,0,.07,.76,.07)
   for(const sign of [-1,1])ball(root,'749932',sign*.14,.35,0,.43,.12,.19,sign*34)
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    ball(root,'+ffc42a',.22*Math.sin(a),.82+.22*Math.cos(a),0,.18,.37,.15,-45*i)
   }
   ball(root,'+fff5a1',0,.82,0,.32,.32,.26)
  }else if(type==='bottle'){
   ball(root,'+38c5bd',0,.34,0,.54,.59,.54)
   disc(root,'88ddcb',0,.65,0,.22,.25,.22)
   disc(root,gold,0,.75,0,.32,.07,.32)
   disc(root,wood,0,.84,0,.17,.15,.17)
   ball(root,'+fffcdd',0,.35,.26,.14,.2,.06)
  }else{
   ball(root,'ffe8bc',0,.34,0,.36,.66,.36)
   ball(root,'+ba3825',0,.64,0,.87,.43,.87)
   for(let i=-1;i<=1;i++)ball(root,cream,i*.24,.74,.32-.09*i*i,.14,.12,.14)
  }
  halo(root,0,.62,0,1.38)
  pickups.push({id,type,x,z,root})
 })
}
function supply(type){
 return state.picked.filter(id=>treasures[id][0]===type).length-
  errands.reduce((n,e)=>n+(e.type===type&&state.delivered.includes(e.name)?e.need:0),0)
}
function errandPrompt(friend){
 const s=state
 const tori=toriInPlaza()&&near(1.58,plazaZ+.46,1.85)
 const task=errands.find(e=>e.name===(tori?'Mamá Tori':friend?.name))
 if(task){
  const {name,type,need,request,thanks}=task
  if(s.delivered.includes(name))return [tori?thanks+(phone()?' Toca la lámpara para usarla.':' Usa L para sacarla o guardarla.'):thanks]
  const text=request+'  '+supply(type)+'/'+need
  if(supply(type)<need)return [text]
  return [text,'Entregar',()=>perform('deliver',tori?2:1,tori?[1.58,plazaZ+.46]:[friend.x,friend.z],.55,()=>{
   s.delivered.push(name);if(tori)setBlue(true)
   note(784);sound('Fairy-Wings-Soft-Flutter',.55)
  })]
 }
 const item=pickups.find(i=>i.root.enabled&&near(i.x,i.z,1.45))
 if(item)return [itemNames[item.type],'Recoger',()=>perform('collect',1.06,[item.x,item.z],.94,()=>{
  item.root.enabled=false;s.picked.push(item.id);note(523+item.id*42)
 })]
 if(s.delivered.length===errands.length)return ['¡Ayudaste a las cuatro hadas! El pueblo celebra contigo.']
 const next=errands.find(e=>!s.delivered.includes(e.name)&&supply(e.type)>=e.need)
 const inventory='Flores '+supply('flower')+' · Honguitos '+supply('mushroom')+' · Medicina '+supply('bottle')
 return [inventory+' · '+(next?'Visita a '+next.name:'Encargos '+s.delivered.length+'/4')]
}
function promptFor(){
 const s=state,count=s.lit.filter(Boolean).length
 if(s.rescued&&!s.won)return finalePrompt(s)
 if(s.room>=2&&s.room<=3&&s.z>4)return [s.room===2?"Camina hacia la salida para volver al bosque.":"Vuelve a la sala de las flores."]
 if(insideHouse(s.room)){
  if(s.room===0&&near(5,-1.6,2.42))return kitchenPrompt(s)
  if(resident&&near(resident.x,resident.z,1.6))return errandPrompt(resident)
  // Distance to the mattress edge, including the foot and both sides.
  const bedside=Math.hypot(Math.max(0,Math.abs(s.x+3.25)-.9),Math.max(0,Math.abs(s.z+2.15)-1.4))<1.15
  if(bedside&&(s.lamp||!near(-1.15,-3.65)))return ['Puedes descansar aquí.','Dormir',sleep]
  if(!s.lamp)return ['Recoge la linterna de bellota sobre el escritorio.',...(near(-1.15,-3.65)?['Recoger',()=>perform('lamp',1.4,[-1.15,-3.65],.41,()=>{sound('Pickup-Acorn-Lantern');s.lamp=true;light.enabled=true;lanternDisplay.enabled=false})]:[])]
  return [s.room===0?'La cocina está a la derecha. Sal por la puerta de madera.':'Camina hasta la puerta de madera para salir.']
 }
 if(s.room===1){
  const outside=!cast&&porchPrompt(s)
  if(outside)return outside
  if(byWater(s)&&(swimming(s)||!s.won||cast||!pickups.some(i=>i.root.enabled&&near(i.x,i.z,1.45))))return fishingPrompt(s)
  const friend=nearbyFriend()
  if(s.won&&(friend||toriInPlaza()&&near(1.58,plazaZ+.46,1.85)))return errandPrompt(friend)
  if(friend)return [friend.line]
  const door=doors.find(d=>near(d.x,d.z,2.25))
  if(door)return ['Acércate a la puerta de '+(door.room?neighbors[door.room-4][1]:'Luca')+'.']
  if(byRenzo())return applePrompt(s)
  if(s.won&&s.z< -14)return ['Sigue a las luciérnagas para visitar a Renzo.']
  if(near(0,mouthZ,4))return ['Pasa por mi boca, Luca.']
  if(s.z< -14)return [s.z< -40?'Acércate a la boca de Renzo.':'Sigue las luces entre las raíces.']
  if(s.won)return errandPrompt()
  return [s.z>6.4?'Cruza el puente y acércate a Árbol Papá.':'Sigue el sendero hasta Árbol Papá.']
 }
 if(s.room===3&&s.won)return ['Tori está libre. Regresa por el arco de entrada.']
 if(s.room===3)return [near(0,0,2)?'¡Luca! Acerca tu luz a estas raíces.':'Acércate a Mamá Tori y alumbra las raíces.',...(near(0,0,2)?['Liberar',()=>perform('release',2.65,[0,0],1,()=>{s.rescued=true;enter(1,0,2);note(1046)})]:[])]
 if(near(4.2,-5.4,1.95)){
  if(!s.key)return [count===3?'Recoge la llave del centro.':'Falta la llave. Ilumina las tres flores.']
  return [s.gate?'Cruza el arco para entrar.':'Acércate a las raíces con la llave.']
 }
 if(count<3){
  const i=beds.findIndex(([x,z],i)=>!s.lit[i]&&near(x,z))
  return ['Ilumina las flores · '+count+' de 3',...(i>=0?['Iluminar',()=>perform('flower',1.45,beds[i],.45,()=>{
   sound('Lantern-Warm-Glow',.27);s.lit[i]=true;halo(world,beds[i][0],.78,beds[i][1],1.85);note([523,659,784][i])
   gesture.petals=flowers[i]
   ball(world,gold,beds[i][0],.71,beds[i][1],.54,.54,.54)
   key.enabled=s.lit.every(Boolean)
  })]:[])]
 }
 if(s.gate)return ['Cruza el arco o vuelve al bosque por la entrada.']
 if(!s.key)return ['¡Apareció la llave en el centro!',...(near(0,0)?['Recoger',()=>perform('key',1.88,[0,0],1,()=>{s.key=true;key.enabled=false;sound('Pickup-Root-Key',.65)})]:[])]
 return ['Ve a la puerta de raíces de la derecha.']
}
function show(){
 const [hint,label='Usar']=rest?(rest.waking?['Luca se está levantando.']:['Descansa, Luca…','Despertar']):entry||reveal?['','Saltar']:intro?['¡Luca, despierta! Mamá te necesita.','Saltar']:promptFor()
 const speaker=resident&&near(resident.x,resident.z,1.6)?resident.name:byRenzo()?'Renzo · Árbol Papá':toriInPlaza()&&near(1.58,plazaZ+.46,1.85)?'Mamá Tori':intro?'Luciérnaga':state.rescued&&!state.won?(state.planted&&family.elapsed<=8?'Renzo · Árbol Papá':'Mamá Tori'):state.room===1?(near(0,mouthZ,2.35)&&state.open?'Renzo · Árbol Papá':nearbyFriend()?.name||''):state.room===3&&near(0,0,2)?'Mamá Tori':''
 document.body.classList.toggle('talk',!!speaker)
 if($('speaker').textContent!==speaker)$('speaker').textContent=speaker
 if($('hint').textContent!==hint)$('hint').textContent=hint
 $('styleLamp').hidden=!!seated||!state.lamp||!!rest||!!entry||!!reveal||!!cast||swimming(state)||(state.rescued&&!hasBlue())
 $('jump').hidden=!canJump()||!!cast||swimming(state)
 $('fish').hidden=!canJump()||!byWater(state)||swimming(state)||!!jumpTime||!!cast
 $('action').hidden=!!jumpTime||!!gesture||label==='Usar'
 if($('action').textContent!==label){
  $('action').textContent=label
  $('action').style.opacity=label==='Usar'?.6:1
 }
}
let jumpTime=0
const jumpDuration=.68
function canJump(){
 return state&&!seated&&!cookbook.open&&!phonePaused&&!intro&&!reveal&&!rest&&!entry&&!gesture&&(!state.rescued||state.won||state.gift&&!state.planted)
}
$('fish').onclick=fishAction
function jump(){
 if(cast||swimming(state))return
 if(!jumpTime&&canJump()){jumpTime=jumpDuration;show()}
}
$('jump').onpointerdown=e=>{e.preventDefault();jump()}
function act(){
 if(phonePaused||gesture||jumpTime||cookbook.open)return
 if(rest){rest.waking=true;show();return}
 if(entry){finishEntry();return}
 if(reveal){endReveal();return}
 if(intro){finishIntro();return}
 promptFor()[2]?.();show()
}
$('action').onclick=act;$('reset').onclick=reset
const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}
const held=new Set()
let pad=null,drag=null,orbit=0,view=0,tilt=0,pace=0,stride=0,intro=0
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
function finishIntro(){
 if(!intro)return
 intro=0
 hips?.setLocalEulerAngles(0,0,0)
 actor.setEulerAngles(0,0,0)
 show()
}
function clearInput(){held.clear();pad=drag=null;dir='';pace=0}
function centerView(){orbit=tilt=0}
$('center').onclick=centerView
onkeydown=e=>{
 if(!state||phonePaused)return
 if(cookbook.open){
  if(e.repeat){e.preventDefault();return}
  if(e.code.startsWith('Arrow')){
   e.preventDefault()
   const buttons=[...cookbook.querySelectorAll('button:enabled')]
   const delta=['ArrowUp','ArrowLeft'].includes(e.code)?-1:1
   buttons[(buttons.indexOf(document.activeElement)+delta+buttons.length)%buttons.length].focus()
  }
  if(['1','2','3'].includes(e.key))$('recipes').children[Number(e.key)-1].click()
  return
 }
 if(seated&&!['Enter','NumpadEnter','KeyE'].includes(e.code))return
 if(e.code==='KeyP'){if(!e.repeat)fishAction();return}
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)jump();return}
 if((entry||rest)&&!['Enter','NumpadEnter','KeyE'].includes(e.code))return
 if(e.code==='KeyM'&&!e.repeat)$('music').click()
 if(e.code==='KeyL'&&!e.repeat)$('styleLamp').click()
 if(['KeyE','Enter','NumpadEnter'].includes(e.code)){e.preventDefault();if(!e.repeat)act();return}
 if(['KeyC','KeyQ','KeyR','KeyA','KeyD','KeyW','KeyS'].includes(e.code))endReveal()
 if(e.code==='KeyC')centerView()
 if(e.code.startsWith('Arrow'))e.preventDefault()
 held.add(e.code)
}
onkeyup=e=>held.delete(e.code)
onblur=clearInput
const nav=document.querySelector('nav')
nav.onpointerdown=e=>{
 const b=e.target.closest('button')
 if(!b)return
 b.setPointerCapture(e.pointerId)
 const r=b.getBoundingClientRect()
 const [x,z]=dirs[b.dataset.dir]
 pad={id:e.pointerId,x,z,cx:r.left+r.width/2-x*48,cy:r.top+r.height/2-z*48}
}
nav.onpointermove=e=>{
 if(pad?.id!==e.pointerId)return
 pad.x=(e.clientX-pad.cx)/48;pad.z=(e.clientY-pad.cy)/48
}
nav.onlostpointercapture=e=>{if(pad?.id===e.pointerId)pad=null}
canvas.onpointerdown=e=>{
 if(!state||intro||entry||rest||seated)return
 endReveal()
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY}
}
canvas.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 orbit-=(e.clientX-drag.x)*.005
 tilt=clamp(tilt+(e.clientY-drag.y)*.08,-10,10)
 drag.x=e.clientX;drag.y=e.clientY
}
canvas.onlostpointercapture=()=>drag=null
function walkable(s,x,z){
 if(s.room===1){
  if(s.won&&(Math.hypot(x,z-plazaZ)<1.08||toriInPlaza()&&Math.hypot(x-1.58,z-plazaZ-.46)<.84))return false
  if(Math.hypot(x-fireX,z-fireZ)<1.02||porch.seats.some(a=>Math.hypot(x-a.x,z-a.z)<.52))return false
  if(z< -14)return z>=mouthZ-.35&&Math.abs(x)<2.05
  if(z< -13&&Math.abs(x)>2.05)return false
  if(z>17.9||Math.abs(x)>13.6)return false
  if(Math.abs(z-8)<=3.2)return true
  if(z>11.2&&Math.abs(x)>4.45)return false
  return !cottages.some(([u,v])=>Math.hypot(x-u,z-v)<houseRadius(v)+.78)&&!friends.some(f=>!onPorch(f)&&Math.hypot(x-f.x,z-f.z)<.72)
 }
 if(s.room===0&&x>4.04&&Math.abs(z+1.6)<2.48)return false
 if(resident&&Math.hypot(x-resident.x,z-resident.z)<.72)return false
 if(Math.abs(x)>5.45||z< -5.14||z>5.6)return false
 if(insideHouse(s.room)&&((x< -2.08&&x> -4.46&&z<-.4&&z> -3.91)||(Math.abs(x+1.15)<1.32&&Math.abs(z+4)<.84)))return false
 return s.room!==3||Math.hypot(x,z)>=1.1
}
// The mouth shot crosses rooms under a fade. Tori's shot ends at the play camera.
let entry=null
function startEntry(room){
 if(room===3)enter(3,0,3.45)
 if(state.won){
  if(room===2)enter(2,0,3.45)
  return
 }
 entry={room,t:0,x:state.x,z:state.z}
 clearInput()
 heading=180
 document.body.classList.add('entry')
 if(room===3)sound('Fairy-Wings-Soft-Flutter',.55)
 show()
}
function finishEntry(){
 if(entry.room===2&&state.room===1)enter(2,0,3.45)
 entry=null
 canvas.style.opacity=''
 document.body.classList.remove('entry')
 clearInput();show()
}
function advanceEntry(s,dt){
 const shot=entry
 shot.t+=dt
 if(shot.room===2){
  if(shot.t>=1.85){
   if(s.room===1)enter(2,0,3.45)
   canvas.style.opacity=smooth((shot.t-1.85)/.45)
   if(shot.t>=2.3)finishEntry()
   return
  }
  const k=smooth(shot.t/1.85)
  s.x=shot.x*(1-k);s.z=shot.z-4.1*k
  dir='moving';stride+=dt*8
  canvas.style.opacity=1-smooth((shot.t-1.36)/.49)
 }else if(shot.t>=2.85)finishEntry()
}
function entryCamera(){
 const {room,t}=entry
 if(room===2&&state.room!==1)return
 const mouthShot=room===2
 const k=mouthShot?smooth(t/1.2):pulse(t,0,.78,1.57,2.85)
 const pos=camera.getPosition().clone(),rot=camera.getRotation().clone()
 const end=mouthShot?new pc.Vec3(1.28,1.94,mouthZ+4.1-3.7*t/1.85):new pc.Vec3(-1.6+t*.32,1.27+t*.24,3.04)
 camera.setPosition(pos.lerp(pos,end,k))
 if(mouthShot)camera.lookAt(0,1.38,state.z-.7)
 else camera.lookAt(0,1.52+t*.11,0)
 camera.setRotation(new pc.Quat().slerp(rot,camera.getRotation(),k))
 camera.camera.fov+=( (mouthShot?56:47)-camera.camera.fov)*k
}
function crossThreshold(s){
 const {room,x,z}=s
 if(insideHouse(room)){
  if(!s.lamp||z> -4.8||Math.abs(x-3)>1)return
  const d=doors.find(d=>d.room===room)
  sound('Cottage-Door-Open')
  if(!s.visited)return enter(1,0,14)
  return enter(1,d.x+1.7*d.dx,d.z+1.7*d.dz)
 }
 if(room===1){
  if(s.rescued&&!s.won)return
  const door=doors.find(d=>near(d.x,d.z,.92))
  if(door){sound('Cottage-Door-Open');return enter(door.room,1.6,2)}
  if(near(0,mouthZ,4)&&!s.open){s.open=true;sound('Papa-Tree-Mouth-Open')}
  if(near(0,mouthZ,.84)&&mouth.getLocalScale().y<.1)return startEntry(2)
  return
 }
 if(z>5&&Math.abs(x)<1.16){
  if(room===3)return enter(2,4.2,-3.38)
  enter(1,0,mouthZ+4.8)
  orbit=view=Math.PI;heading=yaw=0
  return
 }
 if(room!==2||Math.abs(x-4.2)>1.13)return
 if(s.key&&!s.gate&&z< -3.65){
  perform('gate',1,[4.2,-5.4],.44,()=>{s.gate=true;sound('Root-Door-Unlock-and-Open',.64)})
  show()
 }else if(s.gate&&z< -4.82)startEntry(3)
}
function moveLuca(s,dt){
 const x=pad?.x??(Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft')))
 const z=pad?.z??(Number(held.has('ArrowDown'))-Number(held.has('ArrowUp')))
 const length=Math.hypot(x,z)
 {
  orbit+=dt*1.6*(Number(held.has('KeyA')||held.has('KeyQ'))-Number(held.has('KeyD')||held.has('KeyR')))
  tilt=clamp(tilt+dt*22*(Number(held.has('KeyW'))-Number(held.has('KeyS'))),-10,10)
  if(Math.abs(orbit)>Math.PI){const turn=Math.sign(orbit)*Math.PI*2;orbit-=turn;view-=turn}
  view+=(orbit-view)*(1-Math.exp(-dt*12))
 }
 if(cast&&(cast.stage==='reel'||length<.15)){dir='';return}
 if(cast)stopFishing()
 if(length<.15){pace=0;dir='';return}
 endReveal();finishIntro()
 const run=held.has('ShiftLeft')||held.has('ShiftRight')||(pad!==null&&length>1.5)
 const target=(swimming(s)?2.65:run?6.5:4.5)*Math.min(1,length)
 pace+=clamp(target-pace,-dt*30,dt*32)
 const dx=(x*Math.cos(view)+z*Math.sin(view))/length
 const dz=(z*Math.cos(view)-x*Math.sin(view))/length
 const step=pace*Math.min(dt,.06),ox=s.x,oz=s.z
 if(walkable(s,ox+dx*step,oz))s.x+=dx*step
 if(walkable(s,s.x,oz+dz*step))s.z+=dz*step
 const traveled=Math.hypot(s.x-ox,s.z-oz)
 dir=traveled>.0001?'moving':''
 stride+=traveled*3.22
 heading=Math.atan2(dx,dz)*180/Math.PI
 if(!jumpTime)crossThreshold(s)
 show()
}
// A firefly points along the path and pauses beside the next interaction.
const guide=group(),wing=[]
ball(guide,'+fff4ad',0,0,0,.145,.145,.145)
halo(guide,0,0,0,.95)
for(const sign of [-1,1])wing.push(ball(guide,'+b8fff2',sign*.08,.09,0,.07,.2,.042))
function guideLuca(s,dt){
 guide.enabled=!seated&&!cast&&!swimming(s)&&!rest&&!entry&&!gesture&&(!s.rescued||(s.gift&&!s.planted))
 let goal
 if(insideHouse(s.room))goal=s.lamp?[3,-5.6]:[-1.15,-3.65]
 else if(s.room===1)goal=s.rescued?[0,plazaZ]:[0,mouthZ]
 else if(s.room===3)goal=[0,0]
 else if(s.key)goal=[4.2,-5.4]
 else goal=beds.filter((_,i)=>!s.lit[i]).sort((a,b)=>Math.hypot(a[0]-s.x,a[1]-s.z)-Math.hypot(b[0]-s.x,b[1]-s.z))[0]||[0,0]
 const dx=goal[0]-s.x,dz=goal[1]-s.z,k=Math.min(1,1.85/Math.max(.01,Math.hypot(dx,dz)))
 const p=guide.getPosition(),a=1-Math.exp(-dt*5)
 const tx=intro?-2.76+.42*Math.sin(time*1.6):s.x+dx*k+.31*Math.cos(time*2)
 const tz=intro?-2.63+.36*Math.cos(time*1.6):s.z+dz*k+.21*Math.sin(time*2)
 guide.setPosition(p.x+(tx-p.x)*a,(intro?1.29:1.61)+.15*Math.sin(time*3),p.z+(tz-p.z)*a)
 wing.forEach((w,i)=>w.setLocalEulerAngles(0,0,(i?1:-1)*(38+27*Math.sin(time*25))))
}
let reveal=0,leaves=[],phonePaused=false
const phone=()=>navigator.maxTouchPoints>0&&Math.min(innerWidth,innerHeight)<=600
function syncOrientation(){
 phonePaused=phone()&&innerHeight>innerWidth
 $('turn').hidden=!phonePaused
 if(phonePaused)clearInput()
}
// Browser support varies. Keep portrait paused even when fullscreen or lock is denied.
async function lockLandscape(){
 if(!phone())return
 try{
  if(!document.fullscreenElement&&document.documentElement.requestFullscreen)
   await document.documentElement.requestFullscreen()
 }catch{}
 try{await screen.orientation.lock('landscape')}catch{}
 syncOrientation()
}
$('lock').onclick=lockLandscape
document.addEventListener('click',e=>{
 if(!phonePaused&&phone()&&e.target!==$('lock')&&!document.fullscreenElement)lockLandscape()
},{once:true})
function endReveal(){
 if(!reveal)return
 reveal=0
 $('arrival').hidden=true
 document.body.classList.remove('reveal')
 show()
}
// The acorn carries the three flower notes back into the village.
let family
const amber=color("ffb333"),green=color("65ff88"),lampTint=new pc.Color()
// The two hanging lanterns are built into Renzo's GLB.
function forestGifts(){
 const grove=group(world)
 for(const [x,y,z] of [[-7.22,9.52,.87],[7.4,9.53,.51]]){
  const lantern=group(grove,x,y,treeZ+z)
  ball(lantern,'+ffe68a',0,0,.33,.71,.88,.63)
  halo(lantern,0,0,.69,4.6)
  point(lantern,0,-.5,.9,'ffb94d',10,5)
 }
 for(const side of [-1,1])point(grove,side*3.9,2.3,mouthZ+.5,'ffda78',9,2.9)
 const swarm=Array.from({length:68},(_,i)=>{
  const fly=group(grove)
  ball(fly,i%3?'+fff99e':'+baff96',0,0,0,.085,.085,.085)
  halo(fly,0,0,0,1.06)
  return fly
 })
 const apple=group(grove)
 for(const side of [-1,1])ball(apple,'e42b24',side*.054,0,0,.27,.32,.33,side*15)
 disc(apple,wood,0,.18,0,.028,.18,.028,-12)
 ball(apple,'85c544',.092,.21,0,.18,.062,.09,26)
 ball(apple,'+ffbe79',-.08,.07,.132,.045,.065,.018)
 halo(apple,0,0,-.07,.82)
 grove.enabled=apple.enabled=false
 return {grove,swarm,apple}
}
function visitRenzo(s,dt){
 const f=family,{grove,swarm,apple,tori}=f
 grove.enabled=s.z< -6
 if(s.z> -20)s.receivedApple=false
 // Approach along the left edge of the trail, keeping the mouth clear.
 if(s.z< -13)f.visiting=true
 if(s.z> -9)f.visiting=false
 const before=f.flightToTree
 f.flightToTree=clamp(before+(f.visiting?dt:-dt)/5.7,0,1)
 const t=f.flightToTree,air=Math.sin(Math.PI*t)
 const x=1.58-4.18*smooth(t*4),z=plazaZ+.46+(mouthZ-plazaZ-.46)*t
 tori.setPosition(x,.13+air*2.8+t*(.47+.12*Math.sin(time*2)),z)
 const facing=t===1?147+6*Math.sin(time):t===0?Math.atan2(s.x-x,s.z-z)*180/Math.PI:f.visiting?180:0
 tori.setLocalEulerAngles(0,facing,0)
 f.spark.enabled=t===1
 if(t===1){
  const palm=toririg?handPoint(toririg.arms[0]):new pc.Vec3(x,1.6,z)
  f.spark.setPosition(palm.x,palm.y+.16,palm.z-.18)
  f.spark.setLocalScale(.82+.16*Math.sin(time*3),.85,.85)
 }
 if(before!==t&&(before===0||t===0||t===1))show()
 if(!grove.enabled)return
 for(const [i,fly] of swarm.entries()){
  const a=time*(.42+i%7*.062)+i*2.4
  const close=i<40
  const fx=(close?9:3.3)*Math.sin(i*17.9)+.78*Math.cos(a)
  const fz=(close?mouthZ-2+(i*3.73)%12:-13-(i*4.27)%34)+Math.sin(a)
  fly.enabled=Math.abs(fz-s.z)<22&&Math.abs(fz-camera.getPosition().z)>1.8
  if(!fly.enabled)continue
  fly.setPosition(fx,.85+(i*1.37)%(close?6:2.6)+.46*Math.sin(a*1.5),fz)
  const k=.78+.39*Math.sin(2*a)
  fly.setLocalScale(k,k,k)
 }
 const picking=gesture?.kind==='apple',eating=gesture?.kind==='biteApple'
 apple.enabled=picking||eating&&gesture.p<.72
 if(!apple.enabled)return
 const p=gesture.p,angle=yaw*Math.PI/180
 const u=picking?smooth(p/.58):1
 const h=picking?2.42-.96*smooth((p-.83)/.17):2.3-.83*smooth(p/.46)
 const side=picking?.42:.42*(1-smooth(p/.46))
 apple.setPosition((s.x+.36*Math.sin(angle)+side*Math.cos(angle))*u,6*(1-u)+h*u+.44*Math.sin(Math.PI*u),mouthZ+(s.z+.36*Math.cos(angle)-side*Math.sin(angle)-mouthZ)*u)
 const size=picking?1.32:1.32*(1-smooth((p-.45)/.27))
 apple.setLocalScale(size,size,size)
 apple.setEulerAngles(0,yaw,360*u)
}
function applePrompt(s){
 if(s.receivedApple&&s.apples)return ['Puedes comer la manzana o llevarla a casa para el pie.','Comer',()=>perform('biteApple',1.3,[s.x,s.z],.72,()=>{
  s.apples--;note(659)
 })]
 if(s.receivedApple)return ['Vuelve a visitarme y tendré otra manzana para ti.']
 return ['¡Luca! Te guardé una manzana de mis ramas.','Recibir',()=>perform('apple',2.1,[0,mouthZ],.78,()=>{
  s.receivedApple=true;s.apples++;note(784);sound('Fairy-Wings-Soft-Flutter',.38)
 })]
}

function toriInPlaza(){return state.won&&state.room===1&&family.flightToTree===0}
function byRenzo(){return state.won&&state.room===1&&near(0,mouthZ,6)}
function prepareFinale(){
 const tori=group(world,1.5,.13,.23)
 if(models.tori)character('tori',tori)
 else person(tori,true)
 tori.setLocalEulerAngles(0,-40,0)
 if(!state.won)heading=yaw=140
 const soil=group(world,0,.09,plazaZ)
 const seedling=group(soil)
 const spark=group(world)
 ball(spark,'+69ff88',0,0,0,.23,.23,.23)
 point(spark,0,0,0,'40ff65',2,3)
 halo(spark,0,0,0,1.15)
 const wave=group(soil)
 const ripple=group(wave,0,.46,0)
 ripple.setLocalEulerAngles(90,0,0)
 ring(ripple,0,0,0,1,'+7cffa1',.009)
 for(let i=0;i<72;i++){
  const a=i*Math.PI/36
  ball(wave,'+99ffac',Math.sin(a),.55+.19*Math.cos(3*a),Math.cos(a),.035,.21,.035)
 }
 const glowLight=point(soil,0,1.45,.6,'78ff93',6,0)
 sweep(seedling,[[0,0,0,.18],[-.1,.75,.04,.13],[.08,1.35,0,.095],[0,2.34,0,.026]],wood)
 const blooms=[[-.86,1.62,'+bb74ff'],[.86,1.73,'+65baff'],[0,2.4,'+ffad3d']].map(([x,y,c],i)=>{
  if(x)sweep(seedling,[[0,.82,0,.095],[x*.8,1.2,0,.067],[x,y,0,.03]],wood)
  for(let j=0;j<5;j++){
   const a=j*1.257
   ball(seedling,j%2?'7aa43b':'4b812f',x+.25*Math.cos(a),y-.22+.23*Math.sin(a),-.1,.61,.29,.27,j*72)
  }
  const blossom=group(seedling,x,y,.13)
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4
   ball(blossom,c,Math.sin(a)*.24,Math.cos(a)*.24,0,.24,.45,.15,-j*45)
  }
  ball(blossom,'+fff8b5',0,0,.09,.28,.28,.19)
  halo(blossom,0,0,.15,1.4)
  return blossom
 })
 const sparks=Array.from({length:64},(_,i)=>ball(soil,[gold,'+fff39b','+9bfaf4'][i%3],0,0,0,.06,.08,.06))
 family={...forestGifts(),flightToTree:state.z< -13?1:0,tori,spark,wave,soil,seedling,blooms,sparks,glowLight,elapsed:state.won?11:0,beat:state.won?6:0}
 soil.enabled=state.won
 wave.enabled=spark.enabled=!state.won
 if(state.won){tori.setPosition(1.58,.13,plazaZ+.46);glowLight.intensity=3.5}
}
function finalePrompt(s){
 if(s.planted)return [family.elapsed>8?'Luca, ¿me traes tres flores doradas para el árbol?':family.elapsed<3?'Escucha, Luca…':'¡Las flores recuerdan tu canción!']
 if(!s.gift)return ['Luca, te doy mi luz. Planta tu linterna en el centro de la plaza.','Aceptar',()=>perform('gift',1.85,[1.5,.23],1,()=>{
  s.gift=true;heading=180;centerView();note(659)
 })]
 if(!near(0,plazaZ,1.85))return ['Sigue la luz hasta el centro de la plaza.']
 return ['Planta aquí tu linterna de bellota.','Plantar',()=>perform('plant',1.76,[0,plazaZ],1,()=>{
  s.planted=true;clearInput();centerView();sound("Lantern-Warm-Glow",.72)
  family.from=[s.x,s.z];family.soil.enabled=true;note(392)
 })]
}
function familyShot(s,dt){
 const f=family
 if(s.won){
  visitRenzo(s,dt)
  return
 }
 if(!s.gift){
  camera.setPosition(3.85,1.68,3.68)
  camera.lookAt(.82,1.43,1.04);camera.camera.fov=49
  return
 }
 f.flight=(f.flight||0)+dt
 const glide=smooth(f.flight/1.9)
 f.tori.setPosition(1.5+.08*glide,.13+.49*Math.sin(Math.PI*glide),.23-2.17*glide)
 f.tori.setLocalEulerAngles(0,-40-29*glide-27*Math.sin(Math.PI*glide),0)
 if(!s.planted){

  return
 }
 f.elapsed+=dt
 const t=f.elapsed,k=smooth(t/1.05)
 s.x=f.from[0]*(1-k)-1.4*k;s.z=f.from[1]*(1-k)-1.67*k
 heading=116
 light.setPosition(0,.46-.9*k,plazaZ)
 light.enabled=t<.82
 f.spark.setPosition(0,.54+.35*k,plazaZ)
 f.spark.enabled=t<1.25
 const radius=dawn()*27
 f.wave.enabled=radius>0&&radius<27
 f.wave.setLocalScale(.01+radius,1,.01+radius)
 const grow=smooth((t-.85)/2.55)
 f.seedling.setLocalScale(.001+grow,.001+grow,.001+grow)
 f.glowLight.intensity=grow*3.5
 f.blooms.forEach((b,i)=>{
  const scale=.001+smooth((t-2.6-i*.72)/.58)
  b.setLocalScale(scale,scale,scale)
 })
 const notes=[523,659,784,1046,1318,1568]
 while(f.beat<notes.length&&t>=2.6+f.beat*.72){
  note(notes[f.beat++]);show()
 }
 f.sparks.forEach((e,i)=>{
  const u=(i*.618+t*.21)%1,angle=i*2.4+t*1.7
  const radius=(.24+u*2.65)*grow
  e.enabled=grow>.03&&u<.95
  e.setLocalPosition(Math.sin(angle)*radius,u*4.7*grow,Math.cos(angle)*radius)
 })
 const wide=pulse(t,2,6.6,7.4,11)
 camera.setPosition(1.8*(1-wide)-4*wide,1.35+wide*15,2.66+wide*11)
 camera.lookAt(0,1.07+wide*.5,plazaZ)
 camera.camera.fov=51+wide*17
 if(t>=8&&!f.requested){f.requested=true;show()}
 if(t>=11){
  s.won=true;clearInput();placeTreasures()
  $('trail').hidden=false
  show()
 }
}
function villageShot(s,dt){
 updateFriends(s,dt)
 if(s.won)for(const item of pickups){
  if(!item.root.enabled)continue
  const taking=gesture?.kind==='collect'&&gesture.x===item.x&&gesture.z===item.z
  const rise=taking?smooth((gesture.p-.14)/.42):0
  const size=taking?1-smooth((gesture.p-.78)/.17):1
  item.root.setLocalScale(size,size,size)
  item.root.setLocalPosition(item.x+(s.x-item.x)*rise,.14+.07*Math.sin(time*2.6+item.id)+rise*2.04,item.z+(s.z-item.z)*rise)
  item.root.setLocalEulerAngles(0,view*180/Math.PI,0)
 }
 for(const [glow,d] of villageLights)glow.enabled=dawn()*27>d
 const elapsed=4.6-reveal
 if(reveal){
  const k=smooth(elapsed/4.6)
  camera.setPosition(-1.3*(1-k),10.5-7.9*k,-.8+17.85*k)
  camera.setEulerAngles(-30+17*k,0,0)
  $('arrival').style.opacity=Math.min(smooth(elapsed/.65),smooth(reveal/.9))
  if(reveal<=dt)endReveal()
  else reveal-=dt
 }else if(s.rescued)familyShot(s,dt)
 const place=s.z< -14?(s.won?'Sendero de las luciérnagas':'Sendero de las sombras'):'Pueblito de hadas'
 if($('place').textContent!==place)$('place').textContent=place
 $('pin').setAttribute('transform','translate('+(58+s.x*2.35)+' '+(s.z< -10?29.5+(s.z+10)*.36:55+s.z*2.55)+') rotate('+(180-yaw)+')')
 for(const [i,e] of leaves.entries()){
  const t=(time*.17+i*.618)%1
  e.setPosition(4.6*Math.sin(i*61)+1.3*Math.sin(t*6+i),5.7*(1-t),-3+(i*7.31)%17+Math.sin(t*8))
  e.setEulerAngles(t*310,i*42,t*480+i)
 }
}
const wakeDuration=5.9

let rest=null
function sleep(){
 clearInput();centerView();view=0
 light.enabled=false
 rest={t:wakeDuration,waking:false}
}
function advanceRest(dt){
 rest.t=clamp(rest.t+(rest.waking?1:-1)*dt*1.8,0,wakeDuration)
 const fade=smooth((rest.t-5.36)/.54)
 canvas.style.opacity=Math.abs(2*fade-1)
 if(fade<.5){
  state.x=followX=-1.95;state.z=followZ=-2.09;heading=yaw=180
 }
 if(rest.waking&&rest.t===wakeDuration){
  rest=null;canvas.style.opacity=''
  light.enabled=carrying()
  hips?.setLocalEulerAngles(0,0,0)
  clearInput();show()
 }
}
function bedPose(t){
 const ease=(a,b)=>smooth((t-a)/(b-a))
 const sit=ease(.76,2.08),turn=ease(1.97,3.19),edge=ease(2.27,3.52)
 const plant=ease(3.04,3.66),stand=ease(3.82,4.61)
 const push=pulse(t,3.4,3.93,4.03,4.7)

 // Bend from the hip. Once the soles touch, raise the pelvis with the thighs.
 const thighAngle=-90+25*plant+65*stand
 const kneeRad=-thighAngle*Math.PI/180
 const base=1.86*(.206+.144*Math.cos(kneeRad))
 const hipY=.625*(1-plant)+(base+.032)*plant
 const x=-3.25+.826*edge+.474*stand,z=-2.09
 const facing=90*turn+90*ease(4.41,5.32)
 actor.setPosition(x,0,z)
 actor.setEulerAngles(0,0,0)
 body.setLocalEulerAngles(0,facing,0)
 body.setLocalPosition(0,hipY-.651,0)
 const chest=-89+94*sit+10*pulse(t,1.13,1.76,1.87,2.3)+22*push-5*stand
 waist?.setLocalEulerAngles(chest+1.3*Math.sin(3*(rest&&t===0?time:t)),8*pulse(t,1.63,2.18,2.47,3.12),0)
 lucaHead?.setLocalEulerAngles(14*pulse(t,.4,1,1.34,2.12)+11*pulse(t,2.34,3.18,3.56,4.3),-12*pulse(t,.23,.81,1.18,2.12)+15*pulse(t,1.67,2.2,2.55,3.15),4*Math.sin(3*t)*(1-sit))
 hips?.setLocalEulerAngles(thighAngle,0,0)
 for(const {arm,leg,foot,side} of joints){
  const lag=side<0?0:.17
  const fold=ease(2.41+lag,3.38+lag)
  const shin=-90*(1-fold)+7*push

  leg.setLocalPosition(side*.07,.35-.144*Math.cos(kneeRad),.025+.144*Math.sin(kneeRad))
  leg.setLocalEulerAngles(shin,0,0)
  foot.setLocalEulerAngles(-7*push,0,0)
  const brace=pulse(t,.87+lag,1.68+lag,2.93,3.59)
  const reach=pulse(t,3.28,3.79,3.96,4.67)
  shoulderPose(arm,23*brace-30*reach,0,-side*(69-13*brace))
  arm.elbow.setLocalEulerAngles(0,-side*(15+22*brace+8*reach),0)
 }
 const pull=ease(3.25,5.9)
 const start=innerWidth<innerHeight?new pc.Vec3(.8,3.8,.5):new pc.Vec3(-.62,2.05,-.35)
 camera.setPosition(start.lerp(start,new pc.Vec3(-1.59,2.799,2.29),pull))
 camera.lookAt(-3.23+1.525*pull,.76+.58*sit-.32*pull,-2.26-1.18*pull)

}

function resize(){
 syncOrientation()
 app.resizeCanvas(innerWidth,innerHeight)
 camera.camera.orthoHeight=Math.max(6.4,7.5*innerHeight/innerWidth)
}
app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW)
app.setCanvasResolution(pc.RESOLUTION_AUTO)
window.addEventListener('resize',resize)
document.addEventListener('fullscreenchange',resize)
resize()
app.on('update',dt=>{
 if(phonePaused)return
 time+=dt
 const s=state
 if(rest)advanceRest(dt)
 else if(entry)advanceEntry(s,dt)
 else if(gesture)advanceGesture(s,dt)
 else if(!seated&&!cookbook.open&&(s.won||!s.rescued||(s.gift&&!s.planted)))moveLuca(s,dt)
 if(jumpTime){
  jumpTime=Math.max(0,jumpTime-dt)
  if(!jumpTime){crossThreshold(s);show()}
 }
 const wet=swimming(s)
 swim+=((wet?1:0)-swim)*(1-Math.exp(-dt*10))
 if(!wet&&swim<.01)swim=0
 if(s.room===1&&(!s.planted||s.won))light.enabled=carrying()&&!wet&&!cast&&!seated
 movementSound(s)
 guideLuca(s,dt)
 yaw+=((heading-yaw+540)%360-180)*(1-Math.exp(-dt*12))
 boots.forEach((foot,i)=>{
  const step=dir?Math.sin(stride+i*Math.PI):0
  foot.setLocalPosition(i*.3-.15,.15+Math.max(0,step)*.13,step*.22)
 })
 followX+=(s.x-followX)*(1-Math.exp(-dt*8))
 followZ+=(s.z-followZ)*(1-Math.exp(-dt*8))
 lanternPivot.setLocalEulerAngles(dir?12*Math.sin(stride):2*Math.sin(time*2),0,0)

 const u=jumpTime/jumpDuration
 actor.setPosition(s.x,(s.room===1?.09:.032)+4.4*u*(1-u)-swim*(.87+.045*Math.sin(time*4)),s.z)
 body.setLocalPosition(0,dir?Math.abs(Math.sin(stride))*.067:.009*Math.sin(time*3),0)
 poseTori(s,dt);poseLuca(s,dt)
 if(insideHouse(s.room)){
  flames.forEach((f,i)=>f.setLocalScale(1,1+.21*Math.sin(time*9+i*4)+.12*Math.cos(time*17+i),1))
  hearthLight.intensity=4.5+.35*Math.sin(time*11)
 }
 const aspect=innerWidth/innerHeight
 if(s.room===1){
  const dx=Math.sin(view),dz=Math.cos(view)
  trailLight(s.z)
  updateRiver(s,dt)
  const approach=smooth((-s.z-34)/12)*smooth(dz)
  let radius=5.8+approach*2.4
  if(s.z< -12&&s.z> -48&&Math.abs(dx)>.01)radius=Math.min(radius,(3.25-Math.sign(dx)*followX)/Math.abs(dx))
  for(const [x,z] of cameraObstacles){
   const depth=(x-followX)*dx+(z-followZ)*dz
   const lateral=Math.abs((x-followX)*dz-(z-followZ)*dx)
   const r=z===treeZ?8:houseRadius(z)+1.65
   if(depth>0&&lateral<r)radius=Math.min(radius,Math.max(1.2,depth-Math.sqrt(r*r-lateral*lateral)))
  }
  camera.camera.fov=(aspect<.8?74:55)+approach*23+Math.max(0,3.7-radius)*10
  camera.setPosition(followX+radius*dx,1.62+radius*(.32-.24*approach),followZ+radius*dz)
  camera.lookAt(followX-1.4*dx,1.55+3.37*approach+tilt*.088,followZ-1.4*dz)
  if(cast||swim>.01){
   const focus=cast?1:swim
   const tx=cast?(s.x+cast.x)*.5:s.x,tz=cast?(s.z+cast.z)*.5:s.z
   camera.setPosition(followX+radius*dx+dz*focus,1.62+radius*.32+.77*focus,followZ+radius*dz-dx*focus)
   camera.lookAt(tx,1.55-.82*focus+tilt*.065,tz)
  }
  villageShot(s,dt)
  updatePorch()
 }else{
  const rescue=s.room===3
  const dx=Math.sin(view),dz=Math.cos(view)
  // Shorten the camera boom before it crosses any interior wall.
  const limitX=(6.33-Math.sign(dx)*followX)/Math.max(.001,Math.abs(dx))
  const limitZ=((dz>0?(s.room===2||rescue?7.04:8.2):5.48)-Math.sign(dz)*followZ)/Math.max(.001,Math.abs(dz))
  let radius=Math.max(1.07,Math.min(rescue?4.65:aspect<.85?5.28:4.38,limitX,limitZ))
  // Avoid looking through Tori when orbiting the rescue dais.
  const depth=-followX*dx-followZ*dz
  const lateral=Math.abs(followX*dz-followZ*dx)
  const blocked=rescue?smooth(depth/1.15)*smooth((2.05-lateral)/1.1):0
  radius+=(Math.min(radius,Math.max(1.1,depth-1.23))-radius)*blocked
  const shoulder=rescue?-.98+.74*blocked:aspect<.85?.12:.36
  camera.camera.fov=(aspect<.85?(rescue?74:83):59)+Math.max(0,3.4-radius)*9
  camera.setPosition(followX+dx*radius+dz*shoulder,1.66+radius*(rescue?.21:.26),followZ+dz*radius-dx*shoulder)
  camera.lookAt(followX-dx*1.35+dz*shoulder*.68,(rescue?1.43:1.02)+tilt*.063-.55*blocked,followZ-dz*1.35-dx*shoulder*.68)
 }
 if(s.room===0){
  updateKitchen()
  if(cookbook.open||['cook','dine'].includes(gesture?.kind)){
   camera.setPosition(1.45,2.4,.72)
   camera.lookAt(4.62,1.28,cookbook.open?-.18:-1.5)
  }
 }
 if(entry)entryCamera()
 if(intro){
  intro=Math.max(0,intro-dt)
  bedPose(wakeDuration-intro)
  if(!intro){hips?.setLocalEulerAngles(0,0,0);show()}
 }else if(rest&&rest.t<5.63)bedPose(rest.t)
 if(gesture){
  const g=gesture,k=pulse(g.p,0,.42,.66,1)
  if(g.kind==='release'){
   const start=camera.getPosition().clone(),rot=camera.getRotation().clone()
   const ease=smooth(g.p/.65)
   camera.setPosition(start.lerp(start,new pc.Vec3(2.6,2.35,4.48),ease))
   camera.lookAt(.05,1.72,.45)
   camera.setRotation(new pc.Quat().slerp(rot,camera.getRotation(),ease))
  }else if(['flower','key','lamp'].includes(g.kind)){
   const offset=g.kind==='key'?1:-1
   const end=new pc.Vec3(s.x+offset*2.36,2.02,s.z+2.25)
   end.x=clamp(end.x,-5.8,5.8)
   camera.setPosition(new pc.Vec3().lerp(camera.getPosition(),end,k*.69))
   const target=new pc.Vec3(s.x,1.18,s.z)
   if(g.kind!=='key')target.lerp(target,new pc.Vec3(g.x,1,g.z),.49)
   const rot=camera.getRotation().clone()
   camera.lookAt(target)
   camera.setRotation(new pc.Quat().slerp(rot,camera.getRotation(),k*.84))
  }
 }
 if(s.room===1&&s.open&&mouth.enabled){
  if(mouth.interior){
   mouth.interior.enabled=true
   mouth.setLocalScale(1,Math.max(.001,mouth.getLocalScale().y-dt*1.45),1)
  }else mouth.setLocalPosition(0,Math.max(-3,mouth.getLocalPosition().y-dt*5),0)
 }
 if(s.room===2&&s.gate)gate.setLocalScale(1,Math.max(.001,gate.getLocalScale().y-dt*1.8),1)
 if(s.room===2&&gesture?.kind!=='key'){key.setLocalPosition(0,1.34+.12*Math.sin(time*3),0);key.setLocalEulerAngles(0,time*75,0)}
 fireflies.forEach((e,i)=>{const p=e.getPosition();e.enabled=p.distance(camera.getPosition())>3.4;e.setPosition(p.x,1.25+Math.sin(time+i),p.z)})
})
$('place').textContent='The Legend of Luca'
$('hint').textContent='Preparando el bosque…'
$('action').disabled=$('reset').disabled=true
Promise.all(['luca','renzo','tori','acorn','ornamental','luma','milo','fairy','goldkey'].map(loadModel)).then(()=>{
 for(const name of ['acorn','ornamental'])handheld[name]=lanternModel(group(lanternPivot,0,-.61,0),name,.61)
 handheld.blue=blueLantern()
 if(models.luca){character('luca',body);proxy.enabled=false}
 reset()
 $('action').disabled=$('reset').disabled=false
 window.readGame=()=>({...state,keyVisible:state.room===2&&key.enabled})
 app.start()
})
