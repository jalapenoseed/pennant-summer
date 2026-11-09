import * as THREE from '../vendor/three.module.js';
import { FIELD_RADIUS, WALL_HEIGHT } from '../simulation.js';

// Original architectural interpretation of a compact, mid-century urban park.
// Coordinates and advertisements are authored art, not historical source data.
function canvasTexture(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
function material(color,extras={}){return new THREE.MeshStandardMaterial({color,roughness:.92,...extras});}
function mesh(parent,geo,mat,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function box(parent,mat,w,h,d,x,y,z){return mesh(parent,new THREE.BoxGeometry(w,h,d),mat,x,y,z);}
function rod(parent,mat,a,b,r=.08){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),d=bv.clone().sub(av);const m=mesh(parent,new THREE.CylinderGeometry(r,r,d.length(),6),mat,...av.clone().add(bv).multiplyScalar(.5).toArray());m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;}
function flatShape(parent,points,mat,y){const s=new THREE.Shape();s.moveTo(points[0][0],-points[0][1]);for(const p of points.slice(1))s.lineTo(p[0],-p[1]);s.closePath();const geometry=new THREE.ShapeGeometry(s);if(mat.map){const p=geometry.attributes.position,uv=geometry.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/140,p.getY(i)/140);uv.needsUpdate=true;}const m=mesh(parent,geometry,mat);m.rotation.x=-Math.PI/2;m.position.y=y;m.castShadow=false;return m;}
function planeGround(parent,mat,w,h,x,z,y=.012){const m=mesh(parent,new THREE.PlaneGeometry(w,h),mat,x,y,z);m.rotation.x=-Math.PI/2;m.castShadow=false;return m;}

export function createStadium(scene) {
  const root=new THREE.Group();root.name='Original urban ballpark';scene.add(root);
  let seed=1963;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296;};
  const turf=canvasTexture(512,512,(c,w,h)=>{
    c.fillStyle='#56833e';c.fillRect(0,0,w,h);
    for(let y=0;y<8;y++)for(let x=0;x<8;x++){c.fillStyle=(x+y)%2?'#629046':'#53823e';c.fillRect(x*64,y*64,64,64);}
    for(let i=0;i<180;i++){c.fillStyle=random()>.5?'rgba(179,191,94,.035)':'rgba(28,75,31,.035)';c.beginPath();c.ellipse(random()*w,random()*h,8+random()*23,3+random()*11,0,0,Math.PI*2);c.fill();}
    for(let i=0;i<14000;i++){c.fillStyle=random()>.5?'rgba(221,228,143,.10)':'rgba(22,67,31,.10)';c.fillRect(random()*w,random()*h,1,2);}
  });turf.wrapS=turf.wrapT=THREE.RepeatWrapping;turf.repeat.set(3,3);
  const soil=canvasTexture(256,256,(c,w,h)=>{c.fillStyle='#b98a60';c.fillRect(0,0,w,h);for(let i=0;i<300;i++){c.fillStyle=random()>.5?'rgba(220,182,126,.08)':'rgba(103,69,43,.055)';c.beginPath();c.ellipse(random()*w,random()*h,3+random()*15,1+random()*5,random(),0,Math.PI*2);c.fill();}for(let i=0;i<6000;i++){c.fillStyle=random()>.5?'rgba(241,205,153,.25)':'rgba(112,73,44,.16)';c.fillRect(random()*w,random()*h,1+random()*2,1);}});soil.wrapS=soil.wrapT=THREE.RepeatWrapping;soil.repeat.set(8,8);
  const brick=canvasTexture(256,256,(c,w,h)=>{c.fillStyle='#b67c60';c.fillRect(0,0,w,h);for(let y=0;y<16;y++)for(let x=-1;x<9;x++){c.fillStyle=['#9f5843','#a7634c','#a85c48','#92503e','#b56d52'][Math.floor(random()*5)];c.fillRect(x*34+(y%2)*17,y*16+2,31,12);}});brick.wrapS=brick.wrapT=THREE.RepeatWrapping;brick.repeat.set(3,2);
  const grass=material('#ffffff',{map:turf}),dirt=material('#ffffff',{map:soil});
  const green=material('#235b48'),greenLight=material('#42775c'),greenDark=material('#163f36'),cream=material('#ece1bd'),brickMat=material('#b5a18a',{map:brick}),rail=material('#a4b7a0'),concrete=material('#a89c7c'),chalk=material('#f4e8c5'),roof=material('#436c58');
  planeGround(root,material('#8e9c62'),420,420,0,60,-.12);
  flatShape(root,[[-95,-34],[95,-34],[106,70],[73,113],[0,132],[-73,113],[-106,70]],grass,0);
  const fieldRadius=FIELD_RADIUS,wallHeight=WALL_HEIGHT;
  const boundary=Array.from({length:37},(_,i)=>{const a=-Math.PI/4+i*Math.PI/72;return[Math.sin(a)*fieldRadius,Math.cos(a)*fieldRadius];});
  const adAnchors=[boundary[0],boundary[8],boundary[18],boundary[28],boundary[36]];
  // Continuous clay apron around the infield, with an inset grass diamond.
  const apron=[[-3,-4],[3,-4],...Array.from({length:33},(_,i)=>{const a=Math.PI/2-i*Math.PI/32;return[Math.sin(a)*28,18.44+Math.cos(a)*28];})];
  flatShape(root,apron,dirt,.015);
  flatShape(root,[[0,5.3],[14.8,20.1],[0,34.9],[-14.8,20.1]],grass,.025);
  const smallSoil=soil.clone();smallSoil.repeat.set(1,1);smallSoil.needsUpdate=true;const closeDirt=material('#f1ddc3',{map:smallSoil});
  const homeClay=mesh(root,new THREE.CircleGeometry(4.8,48),closeDirt,0,.028,0);homeClay.rotation.x=-Math.PI/2;homeClay.castShadow=false;
  const mound=mesh(root,new THREE.CylinderGeometry(2.7,3.1,.30,48),closeDirt,0,.12,18.44);mound.castShadow=false;
  const rake=material('#a87e59');for(let i=0;i<5;i++){const ring=mesh(root,new THREE.RingGeometry(1.4+i*.28,1.415+i*.28,40),rake,0,.275,18.44);ring.rotation.x=-Math.PI/2;ring.castShadow=false;}
  box(root,chalk,.61,.035,.15,0,.29,18.4);
  for(const [x,z] of [[19.4,19.4],[0,38.8],[-19.4,19.4]]){const b=box(root,chalk,.45,.10,.45,x,.07,z);b.rotation.y=Math.PI/4;}
  flatShape(root,[[-.216,.215],[.216,.215],[.216,-.02],[0,-.23],[-.216,-.02]],chalk,.055);
  for(const side of [-1,1]) {
    const lineCenter=fieldRadius/(2*Math.SQRT2);const line=planeGround(root,chalk,.095,fieldRadius,side*lineCenter,lineCenter,.034);line.rotation.z=side*Math.PI/4;
    for(const x of [side*.70,side*1.50])planeGround(root,chalk,.045,1.85,x,-.04,.048);
    for(const z of [-.96,.88])planeGround(root,chalk,.84,.045,side*1.10,z,.048);
    const coach=planeGround(root,chalk,.05,3.3,side*25,18,.035);
    planeGround(root,chalk,1.4,.05,side*25.7,16.35,.036);planeGround(root,chalk,1.4,.05,side*25.7,19.65,.036);
  }
  const warning=material('#bd9163');
  // Outfield wall with top coping, vertical panel rhythm and clay warning track.
  for(let i=0;i<boundary.length-1;i++) {
    const a=boundary[i],b=boundary[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),angle=Math.atan2(dx,dz);
    const center=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    const wall=box(root,green,len,wallHeight,.60,center[0],wallHeight/2,center[1]);wall.rotation.y=-Math.atan2(dz,dx);
    const top=box(root,cream,len,.11,.69,center[0],wallHeight+.04,center[1]);top.rotation.y=wall.rotation.y;
    const track=planeGround(root,warning,len,4.2,center[0],center[1]-.6,.024);track.rotation.z=-Math.atan2(dz,dx);
    const bottom=box(root,brickMat,len,.75,.63,center[0],.375,center[1]);bottom.rotation.y=wall.rotation.y;
    const steps=Math.ceil(len/2.5);for(let j=0;j<=steps;j++){const p=j/steps;box(root,greenDark,.085,wallHeight,.7,a[0]+dx*p,wallHeight/2,a[1]+dz*p);}
  }
  // Green foul poles and a small original pennant.
  for(const side of [-1,1]) {
    const x=side*fieldRadius/Math.SQRT2,z=fieldRadius/Math.SQRT2;rod(root,cream,[x,0,z],[x,21,z],.12);
    for(let y=4;y<20;y+=2)rod(root,cream,[x,y,z],[x-side*.9,y,z],.035);
    rod(root,cream,[x-side*.9,4,z],[x-side*.9,20,z],.035);
  }

  const people=[];
  // Each stand has actual stepped decks, load-bearing columns and steel trusses.
  const stands=[[-77,69],[-65,30],[-40,-2],[-17,-17],[17,-17],[40,-2],[65,30],[77,69]];
  function stand(a,b,upper=true,rows=11,base=0) {
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),ux=dx/length,uz=dz/length;
    let nx=-uz,nz=ux;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
    if(nx*(-mx)+nz*(35-mz)<0){nx=-nx;nz=-nz;}
    const angle=-Math.atan2(dz,dx),yaw=Math.atan2(nx,nz);
    const tiers=upper?[{y:base+.7,offset:1,rows},{y:base+8.0,offset:1.7,rows:9}]:[{y:base+.7,offset:1,rows}];
    const decks=new THREE.Group();root.add(decks);
    for(const tier of tiers) for(let r=0;r<tier.rows;r++) {
      const offset=tier.offset+r*.85,y=tier.y+r*.47;
      const step=box(decks,concrete,length,.18,.88,mx-nx*offset,y,mz-nz*offset);step.rotation.y=angle;
      const bench=box(decks,greenDark,length-.4,.10,.30,mx-nx*(offset+.07),y+.35,mz-nz*(offset+.07));bench.rotation.y=angle;
      const count=Math.floor(length/.9);
      for(let i=0;i<count;i++) {
        if(i%18===0||random()<.27)continue;
        const p=(i+.5)/count,px=a[0]+dx*p-nx*offset,pz=a[1]+dz*p-nz*offset;
        people.push({x:px,y:y+.67,z:pz,angle:yaw,color:Math.floor(random()*9),skin:Math.floor(random()*4)});
      }
    }
    const topY=upper?base+15.4:base+rows*.47+1.5;
    const frontOffset=upper?-.25:.3,backOffset=11;
    const nCols=Math.ceil(length/7.0);
    for(let i=0;i<=nCols;i++) {
      const t=i/nCols,px=a[0]+dx*t,pz=a[1]+dz*t;
      for(const d of [frontOffset,backOffset]) {
        const cx=px-nx*d,cz=pz-nz*d;
        box(root,greenDark,.24,topY,.24,cx,topY/2,cz);
        box(root,greenLight,.48,.16,.48,cx,base+.25,cz);
      }
      if(upper) {
        rod(root,greenLight,[px-nx*frontOffset,topY-.15,pz-nz*frontOffset],[px-nx*backOffset,topY-.15,pz-nz*backOffset],.10);
        rod(root,greenLight,[px-nx*frontOffset,topY-2.0,pz-nz*frontOffset],[px-nx*5,topY-.15,pz-nz*5],.075);
        rod(root,greenLight,[px-nx*backOffset,topY-2.0,pz-nz*backOffset],[px-nx*5,topY-.15,pz-nz*5],.075);
      }
    }
    for(const y of upper?[base+7.2,base+8.2,topY]:[topY]) {
      const beam=box(root,greenLight,length,.36,.28,mx-nx*.2,y,mz-nz*.2);beam.rotation.y=angle;
    }
    if(upper) {
      const canopy=box(root,roof,length+.6,.28,12.6,mx-nx*5.4,topY+.3,mz-nz*5.4);canopy.rotation.y=angle;
      const fascia=box(root,greenLight,length+.6,.55,.3,mx+nx*.9,topY+.18,mz+nz*.9);fascia.rotation.y=angle;
      // Open balustrade instead of a slab obscuring the upper crowd.
      const bar=box(root,rail,length,.07,.07,mx-nx*.5,base+8.85,mz-nz*.5);bar.rotation.y=angle;
      for(let i=0;i<=nCols*4;i++){const t=i/(nCols*4);box(root,rail,.045,.9,.045,a[0]+dx*t-nx*.5,base+8.4,a[1]+dz*t-nz*.5);}
    }
    const facade=box(root,brickMat,length,5.4,.5,mx-nx*11.3,2.7,mz-nz*11.3);facade.rotation.y=angle;
  }
  for(let i=0;i<stands.length-1;i++) stand(stands[i],stands[i+1]);
  stand([-68,72],[-41,94],false,13,3.3);
  stand([-40,95],[-7,106],false,9,3.3);
  stand([8,106],[30,100],false,9,3.3);

  const crowdRoot=new THREE.Group();root.add(crowdRoot);crowdRoot.name='Seated crowd';
  const bodyG=new THREE.SphereGeometry(1,5,3),headG=new THREE.IcosahedronGeometry(1,0);
  const bodies=new THREE.InstancedMesh(bodyG,material('#ffffff'),people.length);
  const heads=new THREE.InstancedMesh(headG,material('#ffffff'),people.length);
  const laps=new THREE.InstancedMesh(new THREE.BoxGeometry(1.6,1.6,1.6),material('#ffffff'),people.length);
  const caps=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,5),material('#ffffff'),people.length);
  bodies.castShadow=false;heads.castShadow=false;laps.castShadow=false;caps.castShadow=false;
  const crowdColors=['#e9d9b2','#ba4940','#8fb5b9','#d0ab65','#6c8a75','#ede7cf','#456474','#db9062','#a0a7a3'];
  const skinColors=['#dba377','#b98059','#8f5a3d','#edbe8e'];const dummy=new THREE.Object3D();
  people.forEach((p,i)=>{
    dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(0,p.angle,0);dummy.scale.set(.23,.30,.16);dummy.updateMatrix();bodies.setMatrixAt(i,dummy.matrix);bodies.setColorAt(i,new THREE.Color(crowdColors[p.color]));
    dummy.position.y=p.y+.43;dummy.scale.set(.14,.18,.14);dummy.updateMatrix();heads.setMatrixAt(i,dummy.matrix);heads.setColorAt(i,new THREE.Color(skinColors[p.skin]));
    dummy.position.set(p.x+Math.sin(p.angle)*.12,p.y-.25,p.z+Math.cos(p.angle)*.12);dummy.scale.set(.22,.13,.27);dummy.updateMatrix();laps.setMatrixAt(i,dummy.matrix);laps.setColorAt(i,new THREE.Color('#46535a'));
    dummy.position.set(p.x,p.y+.54,p.z);dummy.scale.set(.15,.12,.15);dummy.updateMatrix();caps.setMatrixAt(i,dummy.matrix);caps.setColorAt(i,new THREE.Color(p.color%3?'#dbceb0':'#87433a'));
  });crowdRoot.add(bodies,heads,laps,caps);

  // Urban depth: varied brick row buildings, cornices, sash windows and rooftops.
  const buildingColors=['#9c5845','#b26c51','#8d5040','#c08c69','#754b41'];
  const window=material('#314b52'),windowFrame=material('#c1b49a');
  for(let i=0;i<18;i++) {
    const x=-107+i*12.1,z=121+Math.abs(x)*.10+(i%3)*5,w=9+random()*5,h=12+random()*18,d=9+random()*6;
    const bm=material(buildingColors[i%buildingColors.length],{map:brick});
    box(root,bm,w,h,d,x,h/2,z);
    box(root,cream,w+.5,.6,d+.4,x,h+.15,z);box(root,greenDark,w-.5,.15,d-.5,x,h+.5,z);
    box(root,bm,1,2.3,1,x+w*.25,h+1.4,z);
    const columns=Math.floor(w/2.5),floors=Math.floor((h-2)/3.4);
    for(let r=0;r<floors;r++)for(let k=0;k<columns;k++){
      const wx=x+(k-(columns-1)/2)*2.4,wy=2.4+r*3.3;
      box(root,windowFrame,1.3,2.05,.14,wx,wy,z-d/2-.05);
      box(root,window,.98,1.72,.16,wx,wy+.02,z-d/2-.13);
      box(root,windowFrame,1.1,.09,.18,wx,wy,z-d/2-.23);
    }
  }
  // A church-like roof silhouette is invented, not an exact landmark model.
  const tower=box(root,brickMat,8,34,8,-78,17,139);box(root,cream,9,.8,9,-78,33,139);
  const spire=mesh(root,new THREE.ConeGeometry(6.4,14,4),greenDark,-78,41,139);spire.rotation.y=Math.PI/4;
  for(const x of [-93,96]) {
    rod(root,greenDark,[x,0,73],[x,29,73],.3);
    const lamps=new THREE.Group();root.add(lamps);lamps.position.set(x,29,73);
    for(let y=0;y<2;y++)for(let j=0;j<4;j++){const lamp=mesh(lamps,new THREE.CylinderGeometry(.42,.58,.5,10),cream,(j-1.5)*1.3,y*1.2,0);lamp.rotation.x=Math.PI*.42;}
  }

  function ad(text,sub,color,a,b) {
    const tex=canvasTexture(1024,192,(c,w,h)=>{c.fillStyle=color;c.fillRect(0,0,w,h);c.strokeStyle=color==='#e0d2a3'?'#385144':'#efe0b4';c.lineWidth=6;c.strokeRect(9,9,w-18,h-18);c.fillStyle=color==='#e0d2a3'?'#284d3d':'#f4e9c9';c.textAlign='center';c.font='italic bold 73px Georgia';c.fillText(text,w/2,91);c.font='21px sans-serif';c.letterSpacing='5px';c.fillText(sub,w/2,144);});
    const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const sign=mesh(root,new THREE.PlaneGeometry(len*.83,2.55),material('#ffffff',{map:tex}),mid[0],2.05,mid[1]-.42);sign.rotation.y=Math.atan2(-mid[0],-mid[1]);sign.castShadow=false;
  }
  ad('Keystone Soda','A LITTLE SUNSHINE IN EVERY BOTTLE','#873d32',adAnchors[0],adAnchors[1]);
  ad('Fairmount Sporting Goods','OUTFIT YOUR SUMMER','#e0d2a3',adAnchors[1],adAnchors[2]);
  ad('Summer Radio','YOUR BALLGAME. YOUR CITY.','#193d3e',adAnchors[3],adAnchors[4]);

  const boardRoot=new THREE.Group();boardRoot.position.set(43,13.4,105);boardRoot.rotation.y=Math.PI+.38;root.add(boardRoot);
  box(boardRoot,greenDark,23,15,.9,0,0,0);box(boardRoot,cream,23.5,.22,1.1,0,7.55,0);
  for(const x of [-10,10])box(boardRoot,greenDark,.7,15,.7,x,-10,0);
  const boardCanvas=document.createElement('canvas');boardCanvas.width=1400;boardCanvas.height=800;const boardCtx=boardCanvas.getContext('2d');const boardTexture=new THREE.CanvasTexture(boardCanvas);boardTexture.colorSpace=THREE.SRGBColorSpace;
  const board=mesh(boardRoot,new THREE.PlaneGeometry(21.8,12.5),new THREE.MeshBasicMaterial({map:boardTexture}),0,.1,.49);board.castShadow=false;
  let previousBoard='';
  function updateScoreboard(state={}) {
    const signature=JSON.stringify([state.score,state.hits,state.errors,state.lineScore,state.inning,state.half,state.balls,state.strikes,state.outs]);if(signature===previousBoard)return;previousBoard=signature;
    const c=boardCtx,w=1400;c.fillStyle='#15362e';c.fillRect(0,0,w,800);c.strokeStyle='#b5b18a';c.lineWidth=3;
    c.fillStyle='#eadfba';c.textAlign='center';c.font='bold 60px Georgia';c.fillText('PENNANT SUMMER',700,82);
    c.font='22px sans-serif';c.fillText('PHILADELPHIA  •  1963',700,122);
    c.beginPath();c.moveTo(55,153);c.lineTo(1345,153);c.stroke();
    const firstInning=Math.max(1,(state.inning||1)-8);
    c.font='bold 29px monospace';for(let i=0;i<9;i++)c.fillText(String(firstInning+i),330+i*78,208);for(const[label,x]of[['R',1080],['H',1190],['E',1300]])c.fillText(label,x,208);
    const score=state.score||[0,0];
    for(let r=0;r<2;r++){const y=298+r*130,side=r?'home':'away',teamIndex=r?0:1;c.textAlign='left';c.font='bold 76px Georgia';c.fillText(r?'PHI':'HOU',57,y);c.textAlign='center';c.font='bold 57px monospace';for(let i=0;i<9;i++){const inning=state.lineScore?.find(entry=>entry.inning===firstInning+i),value=inning?.[side],status=inning?.[`${side}Status`];c.fillText(status==='not-needed'?'×':Number.isFinite(value)?String(value):'·',330+i*78,y);}for(const[value,x]of[[score[teamIndex],1080],[state.hits?.[teamIndex],1190],[state.errors?.[teamIndex],1300]])c.fillText(Number.isFinite(value)?String(value):'·',x,y);}
    c.beginPath();c.moveTo(55,468);c.lineTo(1345,468);c.stroke();
    c.font='30px sans-serif';for(const [label,x] of [['BALL',260],['STRIKE',700],['OUT',1140]])c.fillText(label,x,542);
    c.font='bold 83px monospace';for(const [value,x] of [[state.balls||0,260],[state.strikes||0,700],[state.outs||0,1140]])c.fillText(String(value),x,645);
    c.font='italic 30px Georgia';c.fillText('An afternoon at the ballpark',700,745);boardTexture.needsUpdate=true;
  }updateScoreboard();
  // Analog clock mounted above the electric board.
  const clockTex=canvasTexture(512,512,(c,w,h)=>{c.fillStyle='#e9dfbb';c.beginPath();c.arc(256,256,245,0,Math.PI*2);c.fill();c.strokeStyle='#183e35';c.lineWidth=18;c.stroke();c.fillStyle='#1d382f';c.textAlign='center';c.textBaseline='middle';c.font='bold 44px Georgia';for(let i=1;i<=12;i++){const a=i*Math.PI/6;c.fillText(String(i),256+Math.sin(a)*190,256-Math.cos(a)*190);}c.strokeStyle='#233e36';c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(256,256);c.lineTo(256,121);c.moveTo(256,256);c.lineTo(338,291);c.stroke();});
  const clock=mesh(boardRoot,new THREE.CircleGeometry(3.3,48),material('#ffffff',{map:clockTex}),0,10.3,.4);clock.castShadow=false;
  const rim=mesh(boardRoot,new THREE.TorusGeometry(3.4,.16,8,48),greenDark,0,10.3,.37);
  for(const x of [-10,10]){rod(boardRoot,greenLight,[x,7.5,0],[x,11.2,0],.13);mesh(boardRoot,new THREE.SphereGeometry(.35,10,8),cream,x,11.2,0);}
  // Cloth pennants on the roofline, each with a real pole and cord.
  const flags=[];for(let i=0;i<5;i++){const x=-55+i*25,z=114;rod(root,greenDark,[x,9,z],[x,26,z],.07);const flag=mesh(root,new THREE.PlaneGeometry(3.2,1.7,6,1),material(i%2?'#ece1bd':'#a43a36',{side:THREE.DoubleSide}),x+1.6,24.5,z);flags.push(flag);}
  // Puffy low-poly cloud forms are distant enough to preserve the game silhouette.
  const cloudMat=new THREE.MeshBasicMaterial({color:'#f4f2dc',transparent:true,opacity:.92});
  for(let i=0;i<11;i++){const cluster=new THREE.Group();cluster.position.set(-170+i*36,48+(i%3)*8,165+(i%2)*30);root.add(cluster);for(let j=0;j<4;j++){const cloud=mesh(cluster,new THREE.SphereGeometry(1,8,6),cloudMat,j*5,(j%2)*1.2,0);cloud.scale.set(7,2.8,2.5);cloud.castShadow=cloud.receiveShadow=false;}}

  return {
    root,crowdCount:people.length,
    update(state,time){updateScoreboard(state);for(let i=0;i<flags.length;i++){const attr=flags[i].geometry.attributes.position;for(let j=0;j<attr.count;j++){const x=attr.getX(j);attr.setZ(j,Math.sin(time*2+x*2+i)*.16*(x+1.6));}attr.needsUpdate=true;flags[i].geometry.computeVertexNormals();}},
  };
}
