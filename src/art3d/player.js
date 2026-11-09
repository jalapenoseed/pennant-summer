import * as THREE from '../vendor/three.module.js';

// Original, articulated scene models. These are production prototypes, not scans
// or approved likenesses of historical ballplayers.
const geometry = {
  sphere: new THREE.SphereGeometry(1, 12, 8),
  limb: new THREE.CylinderGeometry(1, .83, 1, 10),
  shoe: new THREE.SphereGeometry(1, 12, 8),
};

function clothTexture(stripe) {
  const canvas = document.createElement('canvas'); canvas.width = 128; canvas.height = 128;
  const c = canvas.getContext('2d'); c.fillStyle = '#eee5d1'; c.fillRect(0,0,128,128);
  for (let i=0;i<128;i+=4) { c.fillStyle = i%8 ? '#e9e0cc' : '#f3ead7'; c.fillRect(0,i,128,1); }
  if(stripe) for(let i=5;i<128;i+=12) { c.fillStyle='#a34f47';c.fillRect(i,0,1,128); }
  const t=new THREE.CanvasTexture(canvas); t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4; return t;
}

export function createPlayerMaterials() {
  const cream=new THREE.MeshStandardMaterial({color:'#fcf2df',map:clothTexture(true),roughness:.94});
  const gray=new THREE.MeshStandardMaterial({color:'#bdc2bb',map:clothTexture(false),roughness:.94});
  return {
    home:{cloth:cream,trim:new THREE.MeshStandardMaterial({color:'#a42d35',roughness:.9})},
    away:{cloth:gray,trim:new THREE.MeshStandardMaterial({color:'#243e50',roughness:.92})},
    skin:[0xd8a06a,0xd49a64,0xba7f53,0x9f6743,0xe1ac7b].map(color=>new THREE.MeshStandardMaterial({color,roughness:.88})),
    leather:new THREE.MeshStandardMaterial({color:'#9d582a',roughness:.86}),
    stitch:new THREE.MeshStandardMaterial({color:'#d5aa60',roughness:1}),
    shoes:new THREE.MeshStandardMaterial({color:'#1b2329',roughness:.65}),
    sole:new THREE.MeshStandardMaterial({color:'#4d4539',roughness:1}),
    dark:new THREE.MeshStandardMaterial({color:'#342b25',roughness:.95}),
    eye:new THREE.MeshStandardMaterial({color:'#eee5cf',roughness:.7}),
    wood:new THREE.MeshStandardMaterial({color:'#c9934e',roughness:.53}),
    pale:new THREE.MeshStandardMaterial({color:'#e9ddc3',roughness:.95}),
  };
}

function ellipsoid(parent, material, sx,sy,sz,x=0,y=0,z=0) {
  const m=new THREE.Mesh(geometry.sphere,material); m.scale.set(sx,sy,sz);m.position.set(x,y,z);
  m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function cylinder(parent, material, radius, length, x,y,z, top=radius) {
  const m=new THREE.Mesh(new THREE.CylinderGeometry(top,radius,length,12),material);
  m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function limb(parent,material,length,thickness) {
  const m=new THREE.Mesh(geometry.limb,material);m.scale.set(thickness,length,thickness*.9);m.position.y=-length/2;
  m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}

function adultHeadGeometry() {
  // Cheek, jaw and chin planes define the silhouette; no stacked face spheres.
  const rings=[[-.205,.073,.103,.075],[-.145,.132,.126,.108],[-.045,.161,.144,.139],[.065,.158,.128,.143],[.145,.142,.114,.122],[.180,.108,.082,.095]];
  const vertices=[],uv=[],indices=[],segments=10;
  for(let r=0;r<rings.length;r++){const[y,rx,front,back]=rings[r];for(let i=0;i<segments;i++){const a=i*Math.PI*2/segments,cos=Math.cos(a);vertices.push(Math.sin(a)*rx,y,cos*(cos>=0?front:back));uv.push(i/segments,r/(rings.length-1));}}
  for(let r=0;r<rings.length-1;r++)for(let i=0;i<segments;i++){const a=r*segments+i,b=r*segments+(i+1)%segments,c=b+segments,d=a+segments;indices.push(a,b,d,b,c,d);}
  for(let i=1;i<segments-1;i++){indices.push(0,i+1,i);const top=(rings.length-1)*segments;indices.push(top,top+i,top+i+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}

function skinArticulatedSurfaces(group,castShadow) {
  // Rigid skin weights retain the authored joints and props while batching all
  // surfaces into one skinned mesh. This is 9–10 material passes per character,
  // rather than a separate draw for every eye, finger, lace and limb.
  group.updateMatrixWorld(true);
  const inverseRoot=group.matrixWorld.clone().invert(),bones=[],surfaces=[];
  group.traverse(o=>{if(o.isBone)bones.push(o);if(o.isMesh)surfaces.push(o);});
  const visible=o=>{for(let p=o;p&&p!==group;p=p.parent)if(!p.visible)return false;return true;};
  const buckets=new Map();for(const m of surfaces)if(visible(m)){if(!buckets.has(m.material))buckets.set(m.material,[]);buckets.get(m.material).push(m);}
  const pieces=[],materialList=[];let count=0;
  for(const [mat,meshes] of buckets){materialList.push(mat);for(const m of meshes){const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(inverseRoot.clone().multiply(m.matrixWorld));pieces.push({g,bone:bones.indexOf(m.parent),material:materialList.length-1});count+=g.attributes.position.count;}}
  const result=new THREE.BufferGeometry();
  for(const name of ['position','normal','uv']){const size=name==='uv'?2:3,array=new Float32Array(count*size);let offset=0;for(const {g} of pieces){if(g.getAttribute(name))array.set(g.getAttribute(name).array,offset);offset+=g.attributes.position.count*size;}result.setAttribute(name,new THREE.BufferAttribute(array,size));}
  const indices=new Uint16Array(count*4),weights=new Float32Array(count*4);let vertex=0;
  for(const p of pieces){const n=p.g.attributes.position.count;for(let i=0;i<n;i++){indices[(vertex+i)*4]=Math.max(0,p.bone);weights[(vertex+i)*4]=1;}const previous=result.groups.at(-1);if(previous&&previous.materialIndex===p.material)previous.count+=n;else result.addGroup(vertex,n,p.material);vertex+=n;p.g.dispose();}
  result.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(indices,4));result.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));result.computeBoundingSphere();
  const skinned=new THREE.SkinnedMesh(result,materialList);skinned.name='Articulated uniform and equipment';skinned.castShadow=castShadow;skinned.receiveShadow=true;skinned.frustumCulled=false;group.add(skinned);
  group.updateMatrixWorld(true);const skeleton=new THREE.Skeleton(bones);skinned.bind(skeleton);
  const shared=new Set(Object.values(geometry)),owned=new Set();for(const m of surfaces){if(!shared.has(m.geometry))owned.add(m.geometry);m.removeFromParent();}for(const g of owned)g.dispose();
  return {skinned,skeleton};
}

export function createPlayer(spec, materials) {
  const team=spec.team==='away'?'away':'home', kit=materials[team];
  const seed=String(spec.id||spec.role).split('').reduce((n,c)=>n+c.charCodeAt(0),0);
  const skin=materials.skin[seed%materials.skin.length];
  const group=new THREE.Group();group.name=`player-${spec.id}`;group.scale.setScalar(1.14);
  const hips=new THREE.Bone();hips.position.y=.93;group.add(hips);
  const seatProfile=[[.125,-.18],[.215,-.13],[.240,-.035],[.235,.035],[.215,.115]].map(([r,y])=>new THREE.Vector2(r,y));
  const seat=new THREE.Mesh(new THREE.LatheGeometry(seatProfile,14),kit.cloth);seat.scale.z=.68;seat.castShadow=seat.receiveShadow=true;hips.add(seat);
  // Tapered wool jersey: a broad adult chest, visible waist, short sleeves.
  const torso=new THREE.Bone();hips.add(torso);
  const profile=[[.205,.045],[.213,.16],[.227,.34],[.265,.49],[.237,.565],[.095,.63]].map(([r,y])=>new THREE.Vector2(r,y));
  const chest = new THREE.Mesh(new THREE.LatheGeometry(profile,16),kit.cloth);
  chest.scale.z=.70;chest.castShadow=chest.receiveShadow=true;torso.add(chest);
  const belt=cylinder(hips,materials.dark,.224,.045,0,.055,0);belt.scale.z=.73;
  const buckle=new THREE.Mesh(new THREE.BoxGeometry(.055,.04,.02),materials.stitch);buckle.position.set(0,.058,.166);hips.add(buckle);
  for(let i=0;i<4;i++) ellipsoid(torso,materials.pale,.013,.013,.007,0,.15+i*.11,.174);
  cylinder(torso,skin,.075,.12,0,.64,0);
  const head=new THREE.Bone();head.name='Articulated head';head.position.set(0,.83,0);torso.add(head);
  const face=new THREE.Mesh(adultHeadGeometry(),skin);face.castShadow=face.receiveShadow=true;head.add(face);
  ellipsoid(head,materials.dark,.158,.12,.139,0,.035,-.019);
  for(const side of [-1,1]) {
    ellipsoid(head,skin,.038,.058,.027,side*.163,-.006,0);
    ellipsoid(head,materials.eye,.034,.021,.014,side*.061,.017,.143);
    ellipsoid(head,materials.dark,.012,.016,.009,side*.061,.017,.156);
    const brow=ellipsoid(head,materials.dark,.042,.012,.014,side*.062,.052,.143);brow.rotation.z=side*-.12;
  }
  const nose=new THREE.Mesh(new THREE.ConeGeometry(.031,.077,4),skin);nose.rotation.x=Math.PI/2;nose.position.set(0,-.022,.169);nose.castShadow=true;head.add(nose);
  ellipsoid(head,materials.dark,.044,.006,.008,0,-.102,.146);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.183,18,10,0,Math.PI*2,0,Math.PI*.54),kit.trim);
  cap.position.set(0,.108,-.002);cap.scale.y=.8;cap.castShadow=true;head.add(cap);
  const capBand=cylinder(head,kit.trim,.18,.032,0,.096,0);capBand.scale.z=.94;
  const bill=ellipsoid(head,kit.trim,.178,.018,.155,0,.083,.141);bill.rotation.x=-.06;
  ellipsoid(head,kit.trim,.026,.015,.026,0,.254,-.004);
  // A plain cap medallion, deliberately not an unlicensed team logo.
  ellipsoid(head,materials.pale,.023,.031,.006,0,.16,.157);

  const arms=[];
  for(const side of [-1,1]) {
    const shoulder=new THREE.Bone();shoulder.position.set(side*.255,.53,0);torso.add(shoulder);
    ellipsoid(shoulder,kit.cloth,.103,.065,.103,0,-.015,0);
    cylinder(shoulder,kit.cloth,.090,.20,0,-.09,0,.102);
    cylinder(shoulder,kit.trim,.083,.045,0,-.195,0,.085);
    limb(shoulder,skin,.29,.073);
    const elbow=new THREE.Bone();elbow.position.y=-.29;shoulder.add(elbow);
    ellipsoid(elbow,skin,.064,.061,.061,0,0,0);
    limb(elbow,skin,.27,.058);
    const hand=new THREE.Bone();hand.position.y=-.28;elbow.add(hand);
    ellipsoid(hand,skin,.064,.082,.053,0,-.01,0);
    arms.push({shoulder,elbow,hand});
  }
  const legs=[];
  for(const side of [-1,1]) {
    const thigh=new THREE.Bone();thigh.position.set(side*.125,-.005,0);hips.add(thigh);
    limb(thigh,kit.cloth,.40,.12);
    const knee=new THREE.Bone();knee.position.y=-.40;thigh.add(knee);
    ellipsoid(knee,kit.cloth,.096,.083,.092,0,.012,0);
    limb(knee,kit.cloth,.19,.095);
    const sock=limb(knee,kit.trim,.37,.069);sock.position.y=-.23;
    const stirrup=limb(knee,materials.pale,.12,.071);stirrup.position.y=-.36;
    const foot=new THREE.Bone();foot.position.set(0,-.44,.045);knee.add(foot);
    const shoe=new THREE.Mesh(geometry.shoe,materials.shoes);shoe.scale.set(.089,.065,.16);shoe.position.z=.035;shoe.castShadow=true;foot.add(shoe);
    const sole=new THREE.Mesh(new THREE.BoxGeometry(.17,.028,.28),materials.sole);sole.position.set(0,-.04,.034);foot.add(sole);
    for(let i=0;i<3;i++) {const lace=new THREE.Mesh(new THREE.BoxGeometry(.09,.009,.009),materials.pale);lace.position.set(0,.046,.012+i*.026);foot.add(lace);}
    legs.push({thigh,knee,foot});
  }

  const glove=new THREE.Bone();glove.name='Leather fielding glove';arms[0].hand.add(glove);glove.position.set(0,-.055,.02);glove.rotation.set(-.4,0,.2);
  ellipsoid(glove,materials.leather,.13,.15,.067,0,0,0);
  ellipsoid(glove,materials.dark,.087,.09,.018,.01,.025,.057);
  for(let i=0;i<4;i++) {const finger=ellipsoid(glove,materials.leather,.032,.105,.042,-.075+i*.046,.09,.012);finger.rotation.z=(1.5-i)*.075;}
  const thumb=ellipsoid(glove,materials.leather,.045,.11,.047,-.11,-.012,.028);thumb.rotation.z=-.65;
  for(let i=0;i<6;i++) ellipsoid(glove,materials.stitch,.012,.015,.009,-.093+i*.036,-.072,.058);
  const bat=new THREE.Bone();bat.name='Wood bat';arms[1].hand.add(bat);bat.rotation.z=Math.PI-.12;
  cylinder(bat,materials.wood,.019,.36,0,.17,0,.025);
  cylinder(bat,materials.wood,.026,.61,0,.65,0,.043);
  ellipsoid(bat,materials.wood,.043,.04,.043,0,.965,0);
  cylinder(bat,materials.dark,.021,.18,0,.08,0);
  cylinder(bat,materials.wood,.029,.018,0,-.018,0);
  bat.visible=spec.role==='B';glove.visible=spec.role!=='B'&&spec.role!=='R';

  // The catcher's chest pad, shin pads and wire mask are distinct equipment.
  const catching=spec.role==='C';
  if(catching) {
    ellipsoid(torso,kit.trim,.215,.27,.055,0,.34,.17);
    for(let i=0;i<4;i++) ellipsoid(torso,materials.dark,.18,.012,.01,0,.16+i*.105,.227);
    for(const leg of legs) ellipsoid(leg.knee,kit.trim,.105,.19,.035,0,-.23,.078);
    const mask=new THREE.Bone();head.add(mask);
    for(const x of [-.13,0,.13]) {const wire=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.33,5),materials.dark);wire.position.set(x,-.02,.19);mask.add(wire);}
    for(let i=0;i<4;i++) {const wire=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.30,5),materials.dark);wire.rotation.z=Math.PI/2;wire.position.set(0,-.16+i*.09,.19);mask.add(wire);}
  }

  const rig=skinArticulatedSurfaces(group,['B','C','P'].includes(spec.role));
  let previousX=spec.x??0,previousZ=spec.z??0;
  let renderedAction='idle',renderedPhase=0,renderedRole=spec.role,renderedTarget=null,batEquipped=spec.role==='B',gloveEquipped=!['B','R'].includes(spec.role),renderedPoseBlend=1;
  const poseBones=[hips,torso,head,...arms.flatMap(a=>[a.shoulder,a.elbow]),...legs.flatMap(l=>[l.thigh,l.knee,l.foot]),bat];
  const down=new THREE.Vector3(0,-1,0),up=new THREE.Vector3(0,1,0);
  function aimArm(arm,target,side) {
    const origin=arm.shoulder.position,delta=target.clone().sub(origin),distance=THREE.MathUtils.clamp(delta.length(),.025,.565),direction=delta.normalize();
    const bend=new THREE.Vector3(side*.8,-.35,-.22);bend.addScaledVector(direction,-bend.dot(direction)).normalize();
    const along=(.29*.29-.28*.28+distance*distance)/(2*distance),height=Math.sqrt(Math.max(0,.29*.29-along*along));
    const elbow=origin.clone().addScaledVector(direction,along).addScaledVector(bend,height);
    arm.shoulder.quaternion.setFromUnitVectors(down,elbow.clone().sub(origin).normalize());
    const forearm=target.clone().sub(elbow).applyQuaternion(arm.shoulder.quaternion.clone().invert()).normalize();
    arm.elbow.quaternion.setFromUnitVectors(down,forearm);
  }
  function plantLeadFoot(leg,target) {
    const origin=leg.thigh.position,delta=target.clone().sub(origin),distance=THREE.MathUtils.clamp(delta.length(),.04,.835),direction=delta.normalize();
    const bend=new THREE.Vector3(0,0,1);bend.addScaledVector(direction,-bend.dot(direction)).normalize();
    const along=(.4*.4-.44*.44+distance*distance)/(2*distance),height=Math.sqrt(Math.max(0,.4*.4-along*along));
    const knee=origin.clone().addScaledVector(direction,along).addScaledVector(bend,height);
    leg.thigh.quaternion.setFromUnitVectors(down,knee.clone().sub(origin).normalize());
    leg.knee.quaternion.setFromUnitVectors(down,target.clone().sub(knee).applyQuaternion(leg.thigh.quaternion.clone().invert()).normalize());
    leg.foot.quaternion.copy(leg.thigh.quaternion).multiply(leg.knee.quaternion).invert();
  }
  function runningPose(time) {
    const wave=Math.sin(time*12+seed),opposite=-wave;
    hips.position.set(0,.93+Math.abs(wave)*.045,0);torso.rotation.set(.16,0,0);head.rotation.set(0,0,0);
    legs[0].thigh.rotation.set(wave*.65,0,0);legs[1].thigh.rotation.set(opposite*.65,0,0);
    legs[0].knee.rotation.x=Math.max(0,-wave)*1.1;legs[1].knee.rotation.x=Math.max(0,wave)*1.1;
    legs[0].foot.rotation.set(0,0,0);legs[1].foot.rotation.set(0,0,0);
    arms[0].shoulder.rotation.set(opposite*.62,0,-.10);arms[1].shoulder.rotation.set(wave*.62,0,.10);
    arms[0].elbow.rotation.set(-1.0,0,0);arms[1].elbow.rotation.set(-1.0,0,0);
  }
  function battingPose(data,phase,followThrough=false) {
    const target=data.contactTarget||{x:0,y:.95,z:0};
    const handedSide=(data.stanceX??spec.x??data.x??0)>0?-1:1;
    const swing=followThrough?1:Math.sin(THREE.MathUtils.clamp(phase,0,1)*Math.PI/2);
    const finish=followThrough?THREE.MathUtils.smoothstep(phase,0,1):0;
    const reach=THREE.MathUtils.clamp((Math.hypot((data.x??0)-target.x,(data.z??0)-target.z)-1.1)/.65,0,1)*swing;
    hips.position.set(0,.87-.15*reach,.40*reach*(1-finish*.35));
    torso.rotation.set(.065+.24*reach,handedSide*(-.45-swing*.30-finish*.65),0);
    head.rotation.set(0,-group.rotation.y-torso.rotation.y,0);
    // Keep both cleats planted during the reach, rather than sliding the actor
    // root to manufacture an impact. The simulation owns the root trajectory.
    plantLeadFoot(legs[0],new THREE.Vector3(-.24,.055-hips.position.y,.035-hips.position.z));
    plantLeadFoot(legs[1],new THREE.Vector3(.24,.055-hips.position.y,.035-hips.position.z));
    group.updateMatrixWorld(true);
    const shoulders=arms[0].shoulder.getWorldPosition(new THREE.Vector3()).add(arms[1].shoulder.getWorldPosition(new THREE.Vector3())).multiplyScalar(.5);
    const contact=new THREE.Vector3(target.x,target.y,target.z),contactDirection=contact.clone().sub(shoulders).normalize();
    // Impact falls on the outer barrel. Reaching derives from the actual pitch
    // endpoint, including low/off-centre pitches, not a centre-plate reset.
    const contactGrip=torso.worldToLocal(contact.clone().addScaledVector(contactDirection,-1.045));
    const loadGrip=new THREE.Vector3(.10*handedSide,.44,.20);
    const grip=loadGrip.lerp(contactGrip,swing);
    if(followThrough)grip.lerp(new THREE.Vector3(-.08*handedSide,.47,.22),finish*.88);
    aimArm(arms[1],grip,1);group.updateMatrixWorld(true);
    const gripWorld=arms[1].hand.getWorldPosition(new THREE.Vector3());
    const loadDirection=torso.localToWorld(grip.clone().add(new THREE.Vector3(.08,.85,-.40))).sub(gripWorld).normalize();
    const direction=loadDirection.lerp(contact.clone().sub(gripWorld).normalize(),swing).normalize();
    if(followThrough){direction.applyAxisAngle(up,-handedSide*finish*1.0);direction.y+=finish*.60;direction.normalize();}
    const localTip=arms[1].hand.worldToLocal(gripWorld.clone().add(direction));
    bat.quaternion.setFromUnitVectors(up,localTip.normalize());
    const leftGrip=torso.worldToLocal(gripWorld.clone().addScaledVector(direction,.055));
    aimArm(arms[0],leftGrip,-1);
  }
  function update(data,time,dt) {
    const x=data.x??previousX,z=data.z??previousZ;
    const speed=Math.hypot(x-previousX,z-previousZ)/Math.max(dt||.016,.001);
    previousX=x;previousZ=z;group.position.set(x,data.y||0,z);
    group.rotation.y=Number.isFinite(data.angle)?data.angle:(data.role==='B'?Math.PI*.5:Math.PI);
    hips.position.set(0,.93,0);hips.rotation.set(0,0,0);torso.rotation.set(0,0,0);head.rotation.set(0,0,0);
    for(const a of arms){a.shoulder.rotation.set(.06,0,0);a.elbow.rotation.set(-.13,0,0);}
    for(const l of legs){l.thigh.rotation.set(0,0,0);l.knee.rotation.set(0,0,0);l.foot.rotation.set(0,0,0);}
    arms[0].shoulder.rotation.z=-.10;arms[1].shoulder.rotation.z=.10;
    const action=(data.action||'idle').toLowerCase(),p=Number.isFinite(data.phase)?data.phase:0;
    renderedAction=action;renderedPhase=p;renderedRole=data.role;renderedTarget=data.contactTarget?{...data.contactTarget}:null;
    batEquipped=data.equipment?.bat??data.role==='B';gloveEquipped=data.equipment?.glove??!['B','R'].includes(data.role);
    // Bat/glove surfaces share the skinned mesh. Bone scale changes equipment
    // explicitly without replacing the athlete or relying on Bone.visible.
    bat.scale.setScalar(1);glove.scale.setScalar(1);
    renderedPoseBlend=Number.isFinite(data.poseBlend)?THREE.MathUtils.clamp(data.poseBlend,0,1):1;
    if(action==='followthrough') {
      battingPose(data,p,true);
    } else if(action.includes('run')||(speed>1.7&&data.role!=='B')) {
      runningPose(time);
      if(spec.role==='B'&&renderedPoseBlend<1&&data.contactTarget){
        const runPose=poseBones.map(b=>({position:b.position.clone(),rotation:b.quaternion.clone()}));
        battingPose(data,1,true);
        poseBones.forEach((b,i)=>{b.position.lerp(runPose[i].position,renderedPoseBlend);b.quaternion.slerp(runPose[i].rotation,renderedPoseBlend);});
      }
    } else if(action==='windup') {
      const wind=Math.sin(Math.min(p,1)*Math.PI*.5);
      hips.position.z=-wind*.035;
      torso.rotation.y=-wind*.6;
      legs[0].thigh.rotation.x=-wind*1.1;legs[0].knee.rotation.x=wind*1.4;
      arms[0].shoulder.rotation.x=-1.0;arms[0].elbow.rotation.x=-.7;
      arms[1].shoulder.rotation.x=wind*2.9;arms[1].shoulder.rotation.z=.35;
      arms[1].elbow.rotation.x=-.85;
    } else if(action.includes('pitch')) {
      const follow=Math.min(p/.7,1);
      hips.position.set(0,.79-follow*.04,.12+follow*.23);
      torso.rotation.y=.25+follow*.6;torso.rotation.x=.12+follow*.32;
      plantLeadFoot(legs[0],new THREE.Vector3(-.125,.055-hips.position.y,.50-hips.position.z));
      legs[1].thigh.rotation.x=.35+follow*.55;legs[1].knee.rotation.x=.15+follow*.90;
      legs[1].foot.rotation.x=-.50;
      arms[0].shoulder.rotation.x=-.6+follow*.8;arms[0].elbow.rotation.x=-.9;
      arms[1].shoulder.rotation.x=-2.45+follow*2.10;arms[1].shoulder.rotation.z=.16-follow*.4;
      arms[1].elbow.rotation.x=-.05-follow*.25;
    } else if(action.includes('throw')) {
      torso.rotation.y=Math.sin(p*Math.PI)*-.65;
      arms[1].shoulder.rotation.x=2.5-Math.min(p*1.5,1)*3.2;arms[1].elbow.rotation.x=-.4;
      arms[0].shoulder.rotation.x=-1.3;legs[0].thigh.rotation.x=-.35;
    } else if(data.role==='B') {
      const swinging=action.includes('swing')||action.includes('bat')&&p>0;
      battingPose(data,swinging?(Number.isFinite(data.contactSwingPhase)?data.contactSwingPhase:p):0,false);
    } else if(catching||action.includes('field')||action.includes('catch')||action.includes('ready')||(action==='idle'&&!['P','R'].includes(data.role))) {
      hips.position.y=catching?.51:.84;torso.rotation.x=catching?.24:.16;
      legs[0].thigh.rotation.set(catching?-1.1:-.35,0,-.19);legs[1].thigh.rotation.set(catching?-1.1:-.35,0,.19);
      legs[0].knee.rotation.x=legs[1].knee.rotation.x=catching?2.0:.58;
      legs[0].foot.rotation.x=legs[1].foot.rotation.x=catching?-.9:-.23;
      arms[0].shoulder.rotation.x=-.78;arms[0].elbow.rotation.x=-.32;
      arms[1].shoulder.rotation.x=-.5;arms[1].elbow.rotation.x=-.55;
      if(action.includes('catch')){arms[0].shoulder.rotation.x=-1.8;arms[0].elbow.rotation.x=-.1;}
    } else if(action==='celebrate') {
      arms[0].shoulder.rotation.set(0,0,-2.6);arms[1].shoulder.rotation.set(0,0,2.6);
      hips.position.y=.93+Math.max(0,Math.sin(time*7))*.12;
    } else {
      torso.rotation.z=Math.sin(time*1.6+seed)*.012;
      if(data.role==='P') {arms[0].shoulder.rotation.x=-.85;arms[0].elbow.rotation.x=-1.0;arms[1].shoulder.rotation.x=-.8;arms[1].elbow.rotation.x=-1.0;}
    }
    bat.scale.setScalar(batEquipped?1:0);glove.scale.setScalar(gloveEquipped?1:0);
  }
  function getDiagnostics(){
    group.updateMatrixWorld(true);const grip=arms[1].hand.getWorldPosition(new THREE.Vector3()),tip=bat.localToWorld(new THREE.Vector3(0,.99,0)),barrelStart=bat.localToWorld(new THREE.Vector3(0,.36,0));
    const leftHand=arms[0].hand.getWorldPosition(new THREE.Vector3());
    const expectedLeft=grip.clone().addScaledVector(tip.clone().sub(grip).normalize(),.055);
    const target=renderedTarget?new THREE.Vector3(renderedTarget.x,renderedTarget.y,renderedTarget.z):null;
    return{id:spec.id,modelId:group.uuid,meshId:rig.skinned.uuid,role:renderedRole,action:renderedAction,phase:renderedPhase,poseBlend:renderedPoseBlend,root:group.position.toArray(),yaw:group.rotation.y,equipment:{bat:batEquipped,glove:gloveEquipped},batAttachment:'right-hand bone',batGrip:grip.toArray(),batBarrelStart:barrelStart.toArray(),batTip:tip.toArray(),leftHand:leftHand.toArray(),leftGripError:batEquipped?leftHand.distanceTo(expectedLeft):null,contactTarget:renderedTarget,barrelDistance:batEquipped&&target?new THREE.Line3(barrelStart,tip).closestPointToPoint(target,true,new THREE.Vector3()).distanceTo(target):null};
  }
  function dispose(){rig.skinned.geometry.dispose();rig.skeleton.dispose();group.removeFromParent();}
  return {group,update,getDiagnostics,dispose,team,role:spec.role};
}
