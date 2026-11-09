import * as THREE from './vendor/three.module.js';
import { createPlayer, createPlayerMaterials } from './art3d/player.js';
import { createStadium } from './art3d/stadium.js';

const DEFAULT_PLAYERS=[
  {id:'culp',role:'P',team:'home',x:0,z:18.44,angle:Math.PI},
  {id:'catcher',role:'C',team:'home',x:0,z:-1.8,angle:0},
  {id:'first',role:'1B',team:'home',x:-23,z:25,angle:2.4},
  {id:'second',role:'2B',team:'home',x:-14,z:39,angle:Math.PI},
  {id:'third',role:'3B',team:'home',x:23,z:25,angle:-2.4},
  {id:'short',role:'SS',team:'home',x:13,z:39,angle:Math.PI},
  {id:'left',role:'LF',team:'home',x:38,z:64,angle:Math.PI},
  {id:'center',role:'CF',team:'home',x:0,z:79,angle:Math.PI},
  {id:'right',role:'RF',team:'home',x:-38,z:64,angle:Math.PI},
  {id:'batter',role:'B',team:'away',x:1.25,z:.1,angle:-Math.PI/2},
];

function mergeStaticMeshes(root,exclude=new Set()) {
  // Batch authored architectural pieces by material. Seats remain GPU instances;
  // animated players, flags and the ball remain independent scene objects.
  root.updateMatrixWorld(true);const buckets=new Map();
  root.traverse(obj=>{
    if(!obj.isMesh||obj.isInstancedMesh||exclude.has(obj)||Array.isArray(obj.material))return;
    const key=`${obj.material.uuid}:${obj.castShadow}:${obj.receiveShadow}`;
    if(!buckets.has(key))buckets.set(key,{material:obj.material,cast:obj.castShadow,receive:obj.receiveShadow,objects:[]});
    buckets.get(key).objects.push(obj);
  });
  for(const bucket of buckets.values()) {
    if(bucket.objects.length<2)continue;
    const geometries=bucket.objects.map(obj=>{const g=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone();g.applyMatrix4(obj.matrixWorld);return g;});
    const count=geometries.reduce((sum,g)=>sum+g.attributes.position.count,0);
    const out=new THREE.BufferGeometry();
    for(const name of ['position','normal','uv']) {
      const size=name==='uv'?2:3,array=new Float32Array(count*size);let offset=0;
      for(const g of geometries){const attr=g.getAttribute(name);if(attr)array.set(attr.array,offset);offset+=g.attributes.position.count*size;}
      out.setAttribute(name,new THREE.BufferAttribute(array,size));
    }
    out.computeBoundingSphere();
    const batched=new THREE.Mesh(out,bucket.material);batched.castShadow=bucket.cast;batched.receiveShadow=bucket.receive;batched.name='Batched ballpark architecture';
    for(const obj of bucket.objects)obj.removeFromParent();root.add(batched);
    for(const g of geometries)g.dispose();
  }
}

function createBallTexture(){
  const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#fff5d9';x.fillRect(0,0,256,128);
  x.strokeStyle='#a83d38';x.lineWidth=2;
  for(const shift of [0,128])for(let y=0;y<128;y+=7){const pos=shift+34+Math.sin(y/128*Math.PI*2)*17;x.beginPath();x.moveTo(pos-4,y-2);x.lineTo(pos+4,y+2);x.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}

/** Three.js presentation only; baseball rules remain in the simulation module. */
export function createScene(canvas) {
  if(!canvas)throw new TypeError('createScene requires a canvas');
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,window.innerWidth<900?1.25:1.5));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#83bed5');scene.fog=new THREE.Fog('#9bc6d1',135,340);
  const camera=new THREE.PerspectiveCamera(49,1,.08,600);
  const hemi=new THREE.HemisphereLight('#d5edfa','#8d794c',1.15);scene.add(hemi);
  const sun=new THREE.DirectionalLight('#fff0ce',3.1);sun.position.set(-42,70,-30);sun.target.position.set(0,0,28);scene.add(sun,sun.target);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-70;sun.shadow.camera.right=70;sun.shadow.camera.top=100;sun.shadow.camera.bottom=-40;sun.shadow.camera.near=1;sun.shadow.camera.far=180;sun.shadow.normalBias=.045;sun.shadow.bias=-.00015;sun.shadow.radius=2;
  const fill=new THREE.DirectionalLight('#b5dded',.35);fill.position.set(40,25,70);scene.add(fill);
  const stadium=createStadium(scene);
  const flags=new Set();stadium.root.traverse(o=>{if(o.geometry?.type==='PlaneGeometry'&&o.geometry.parameters.width===3.2)flags.add(o);});
  mergeStaticMeshes(stadium.root,flags);
  const materials=createPlayerMaterials(),players=new Map();
  const playerRoot=new THREE.Group();playerRoot.name='Articulated baseball players';scene.add(playerRoot);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.10,16,12),new THREE.MeshStandardMaterial({color:'#fff7de',map:createBallTexture(),roughness:.76}));ball.name='Baseball';ball.castShadow=true;scene.add(ball);
  const ballShadow=new THREE.Mesh(new THREE.CircleGeometry(.22,20),new THREE.MeshBasicMaterial({color:'#172c20',transparent:true,opacity:.25,depthWrite:false}));ballShadow.rotation.x=-Math.PI/2;ballShadow.position.y=.042;scene.add(ballShadow);
  const ballHalo=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),new THREE.MeshBasicMaterial({color:'#fdf4bf',transparent:true,opacity:.10,depthWrite:false,side:THREE.BackSide}));ball.add(ballHalo);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.55,.65,48),new THREE.MeshBasicMaterial({color:'#f9df7d',transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.055;scene.add(ring);
  const arrow=new THREE.Mesh(new THREE.ConeGeometry(.17,.38,3),new THREE.MeshBasicMaterial({color:'#ffdf79'}));arrow.rotation.x=Math.PI;scene.add(arrow);
  const trailPositions=new Float32Array(28*3);
  const trailGeometry=new THREE.BufferGeometry();trailGeometry.setAttribute('position',new THREE.BufferAttribute(trailPositions,3));
  const trail=new THREE.Line(trailGeometry,new THREE.LineBasicMaterial({color:'#ffd26b',transparent:true,opacity:.8}));trail.frustumCulled=false;scene.add(trail);
  let trailHistory=[];
  let width=canvas.clientWidth||1280,height=canvas.clientHeight||720,time=0,cameraMode='plate',cameraCutPending=true,disposed=false;
  let lastState={},activePlayerCount=0;
  const renderCallTimes=[];let renderCallTotal=0,renderCallLast=0,renderCallMaximum=0,renderSamples=0;
  let frameInvalidated=true,lastPausedFingerprint='',skippedUnchangedFrames=0,shadowAge=0,shadowUpdates=0;
  let frameSubmissionEnabled=true,skippedFrameSubmissions=0,cpuUpdates=0;
  const targetPosition=new THREE.Vector3(),targetLook=new THREE.Vector3(),lookAt=new THREE.Vector3(0,1.2,23),projected=new THREE.Vector3();
  camera.position.set(-1.75,3.0,-7.0);camera.lookAt(lookAt);
  const aliases={pitching:'plate',pitch:'plate',batting:'plate',broadcast:'plate',plate:'plate',fielding:'field',field:'field',overview:'overview',park:'overview',orbit:'overview',hero:'plate'};

  function setCamera(name){const next=aliases[name]||'plate';if(next!==cameraMode){cameraMode=next;cameraCutPending=true;frameInvalidated=true;}}
  function resize(w,h){width=Math.max(1,w||canvas.clientWidth||1280);height=Math.max(1,h||canvas.clientHeight||720);renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();frameInvalidated=true;}
  function setFrameSubmissionEnabled(enabled=true){frameSubmissionEnabled=enabled!==false;}
  function presentFrame(){
    if(disposed)return false;
    // Submit the already-updated scene. In particular, do not call update(0):
    // recomputing an actor can change a speed-derived pose at the same time.
    const shadowPending=renderer.shadowMap.enabled&&renderer.shadowMap.needsUpdate;
    const renderStarted=performance.now();
    renderer.render(scene,camera);
    renderCallLast=performance.now()-renderStarted;renderSamples++;renderCallMaximum=Math.max(renderCallMaximum,renderCallLast);renderCallTimes.push(renderCallLast);renderCallTotal+=renderCallLast;if(renderCallTimes.length>120)renderCallTotal-=renderCallTimes.shift();
    if(shadowPending)shadowUpdates++;
    frameInvalidated=false;
    return true;
  }
  function update(state={},dt=1/60) {
    if(disposed)return;dt=Math.min(Math.max(Number.isFinite(dt)?dt:1/60,0),.1);
    if(dt===0){const fingerprint=JSON.stringify([state.phase,state.ruleset,state.inning,state.half,state.score,state.hits,state.errors,state.lineScore,state.balls,state.strikes,state.outs,state.ball,state.pitch?.special,state.specialActive,state.selectedFielderId,state.players]);if(!frameInvalidated&&!cameraCutPending&&fingerprint===lastPausedFingerprint){skippedUnchangedFrames++;return;}lastPausedFingerprint=fingerprint;}else lastPausedFingerprint='';
    time+=dt;lastState=state;
    const data=Array.isArray(state.players)&&state.players.length?state.players:DEFAULT_PLAYERS;
    const seen=new Set();activePlayerCount=data.length;
    for(const p of data) {
      const id=String(p.id??`${p.team}-${p.role}`);seen.add(id);
      // The batting athlete owns a bat-capable rig for both B and R roles.
      // Equipment changes on that rig; contact never replaces its model.
      const modelRole=id==='batter'?'B':p.role;
      let model=players.get(id);
      if(!model||model.team!==(p.team==='away'?'away':'home')||model.role!==modelRole){
        if(model)model.dispose();
        model=createPlayer({...p,id,role:modelRole},materials);players.set(id,model);playerRoot.add(model.group);
      }
      model.group.visible=!p.hidden;
      const contact=id===state.contact?.batterId?state.contact:null;
      const poseStart=contact?.followThroughDuration??.24,poseEnd=contact?(contact.runBlendStart??.12)+(contact.runBlendDuration??.32):.44;
      const poseBlend=contact?THREE.MathUtils.smoothstep(contact.age,poseStart,poseEnd):1;
      const presentation=modelRole==='B'?{...p,poseBlend,contactTarget:p.contactTarget||contact?.position||{x:(state.pitch?.aimX||0)*.65,y:.95+(state.pitch?.aimY||0)*.75,z:0}}:p;
      model.update(presentation,time,dt);
    }
    for(const [id,model] of players)if(!seen.has(id)){model.dispose();players.delete(id);}
    const b=state.ball;
    ball.visible=!!b;ballShadow.visible=!!b;
    if(b){
      ball.position.set(b.x||0,Math.max(.095,b.y||0),b.z||0);ball.rotation.x+=dt*18;ball.rotation.z+=dt*7;
      // A small distance-dependent readability boost, never a giant decorative orb.
      const distance=camera.position.distanceTo(ball.position);ball.scale.setScalar(THREE.MathUtils.clamp(distance/24,.9,2.3));
      ballShadow.position.set(b.x||0,.045,b.z||0);ballShadow.scale.setScalar(1+Math.min(b.y||0,12)*.06);ballShadow.material.opacity=.28/(1+(b.y||0)*.08);
      trailHistory.unshift(ball.position.clone());if(trailHistory.length>28)trailHistory.pop();
      for(let i=0;i<28;i++){const point=trailHistory[Math.min(i,trailHistory.length-1)];trailPositions[i*3]=point.x;trailPositions[i*3+1]=point.y;trailPositions[i*3+2]=point.z;}trailGeometry.attributes.position.needsUpdate=true;
    } else trailHistory=[];
    trail.visible=!!b&&String(state.ruleset).toLowerCase()==='arcade'&&!!(state.pitch?.special||state.specialActive||state.ball?.special);
    const selected=data.find(p=>String(p.id)===String(state.selectedFielderId));
    // A defensive control indicator belongs to user-controlled live fielding,
    // not to the opposing catcher during a plate-view contact sequence.
    ring.visible=arrow.visible=!!selected&&!state.isPlayerBatting&&['live','throw'].includes(state.phase)&&cameraMode==='field';
    if(selected){ring.position.set(selected.x||0,.058,selected.z||0);arrow.position.set(selected.x||0,2.7+Math.sin(time*4)*.05,selected.z||0);}

    if(cameraMode==='field') {
      const focus=selected?new THREE.Vector3(selected.x||0,0,selected.z||0):new THREE.Vector3(0,0,29);
      if(b){focus.x=(focus.x+(b.x||0))*.5;focus.z=(focus.z+(b.z||0))*.5;}
      focus.x=THREE.MathUtils.clamp(focus.x,-30,30);focus.z=THREE.MathUtils.clamp(focus.z,20,57);
      targetPosition.set(focus.x*.28,42,Math.max(-9,focus.z-43));targetLook.set(focus.x*.6,0,focus.z+3);
      camera.fov=64;
    } else if(cameraMode==='overview') {
      const drift=Math.sin(time*.05)*5;targetPosition.set(79+drift,49,-33);targetLook.set(0,3,44);camera.fov=52;
    } else {
      // A low three-quarter plate view retains the batter's complete silhouette,
      // release point and urban outfield. No television UI is baked into the scene.
      targetPosition.set(-1.75,3.0,-7.0);targetLook.set(0,1.25,20);camera.fov=40;
    }
    const ease=cameraCutPending?1:1-Math.exp(-dt*6.5);camera.position.lerp(targetPosition,ease);lookAt.lerp(targetLook,ease);camera.lookAt(lookAt);camera.updateProjectionMatrix();cameraCutPending=false;
    if(arrow.visible){const distance=camera.position.distanceTo(arrow.position),pixelsPerMetre=height/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*Math.max(distance,.1));arrow.scale.setScalar(THREE.MathUtils.clamp(12/(.38*pixelsPerMetre),.15,3));}
    stadium.update(state,time);
    // renderer.render normally refreshes these CPU transform caches. A sampled
    // update must also leave projections and actor transforms current before
    // the later submission, including the HUD's projectPoint() calls.
    if(!frameSubmissionEnabled){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);}
    // The sun and architecture are static. Refresh quiet shadows at 5 Hz;
    // live baseball retains one shadow update per submitted frame.
    shadowAge+=dt;const moving=['pitch','live','throw'].includes(state.phase)||data.some(p=>['run','windup','pitch','swing','throw'].includes(p.action));
    if(frameInvalidated||shadowUpdates===0||moving||shadowAge>=.2){renderer.shadowMap.needsUpdate=true;shadowAge=0;}
    cpuUpdates++;
    if(frameSubmissionEnabled)presentFrame();else skippedFrameSubmissions++;
  }
  function projectPoint(point){projected.set(point.x||0,point.y||0,point.z||0);projected.project(camera);return{x:(projected.x*.5+.5)*width,y:(-.5*projected.y+.5)*height,visible:projected.z>-1&&projected.z<1&&Math.abs(projected.x)<1&&Math.abs(projected.y)<1};}
  function getStats(){const i=renderer.info;return{renderer:'Three.js',revision:THREE.REVISION,drawCalls:i.render.calls,triangles:i.render.triangles,geometries:i.memory.geometries,textures:i.memory.textures,players:activePlayerCount,allocatedPlayers:players.size,crowd:stadium.crowdCount,camera:cameraMode,width,height,pixelRatio:renderer.getPixelRatio(),shadowMapSize:sun.shadow.mapSize.x,shadowUpdates,skippedUnchangedFrames,cpuUpdates,frameSubmissionEnabled,submittedFrames:renderSamples,skippedFrameSubmissions,contactActor:players.get(lastState.contact?.batterId||'batter')?.getDiagnostics()||null,selectionMarkerVisible:arrow.visible,renderCallTiming:{lastMs:renderCallLast,meanMs:renderCallTimes.length?renderCallTotal/renderCallTimes.length:0,maxMs:renderCallMaximum,samples:renderSamples,windowSamples:renderCallTimes.length,method:'Synchronous renderer.render wall time; excludes asynchronous GPU completion. Not FPS.'}};}
  function dispose(){if(disposed)return;disposed=true;for(const model of players.values())model.dispose();const geometries=new Set(),mats=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])mats.add(m);});for(const kit of Object.values(materials)){if(Array.isArray(kit))for(const m of kit)mats.add(m);else if(kit?.isMaterial)mats.add(kit);else for(const m of Object.values(kit))if(m?.isMaterial)mats.add(m);}for(const m of mats)for(const value of Object.values(m))if(value?.isTexture)textures.add(value);for(const g of geometries)g.dispose();for(const m of mats)m.dispose();for(const t of textures)t.dispose();renderer.dispose();players.clear();}
  resize(width,height);
  return{update,resize,setCamera,setFrameSubmissionEnabled,presentFrame,projectPoint,getStats,dispose};
}
