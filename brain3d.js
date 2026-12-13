import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js';

// Procedurally folded brain sculpture: demonstrative anatomy, NOT a subject-derived brain mesh.
// The two markers are schematic; the accompanying Mango figure contains the measured fMRI voxels.
export {THREE};
export function createBrain(options={}){
 const group=new THREE.Group(); const foldsMat=new THREE.MeshPhysicalMaterial({color:0xa7a1e8,metalness:.08,roughness:.48,clearcoat:.57,clearcoatRoughness:.28,side:THREE.FrontSide});
 const cereMat=new THREE.MeshStandardMaterial({color:0x718bc2,roughness:.5,metalness:.16});
 const stemMat=new THREE.MeshStandardMaterial({color:0x9387bc,metalness:.06,roughness:.54});
 const sulcusMat=new THREE.LineBasicMaterial({color:0x58538c,transparent:true,opacity:.26});
 function hemispherical(side){
   const U=128,V=76,verts=[],inds=[],uv=[];let profile=[];
   for(let j=0;j<=V;j++){
    let theta=Math.PI*j/V,s=Math.sin(theta),c=Math.cos(theta);
    for(let i=0;i<=U;i++){
     let phi=2*Math.PI*i/U;
     // Complex, non-periodic folds imitate the visible alternating gyral ridges and sulci.
     let g1=Math.sin(14*phi+3*Math.sin(5*theta)+1.2*Math.sin(3*phi));
     let g2=Math.sin(19*theta+2.7*Math.sin(4*phi));
     let g3=Math.sin(8*phi-12*theta)*Math.sin(15*phi+8*theta);
     let furrow=1-0.16*Math.pow(Math.abs(g1),8)-0.045*Math.pow(Math.abs(g2),10)+.027*g3;
     let x=side*(.15 + .76*s*Math.cos(phi)*furrow);
     let y=.21 + 1.00*c*furrow +.07*Math.cos(phi*2)*s;
     let z=.05+1.24*s*Math.sin(phi)*furrow;
     // Flatten the medial aspect along the longitudinal fissure.
     if(side*x<.17)x=side*(.15+(side*x-.15)*.62);
     // Posterior/inferior shape definition
     y-=.12*Math.max(0,-z)*Math.max(0,-c);
     verts.push(x,y,z);uv.push(i/U,j/V);
    }
   }
   for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i,b=a+U+1; if(side<0)inds.push(a,b,a+1,b,b+1,a+1);else inds.push(a,a+1,b,b,a+1,b+1);}
   const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geom.setIndex(inds);geom.computeVertexNormals();
   const mesh=new THREE.Mesh(geom,foldsMat);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
   // Sulcal curves on the outer hemispheric surface
   for(let n=0;n<20;n++){
     const a=.21+n*.117;const pts=[];
     for(let k=0;k<=85;k++){
       let phi=.5 + .064*k + .19*Math.sin(a*2.8+.44*k);let theta=.43+2.35*n/20 +.07*Math.sin(k*.22+n);
       let s=Math.sin(theta),c=Math.cos(theta),furrow=.987 - .04*Math.abs(Math.sin(15*phi+3*Math.sin(5*theta)));
       pts.push(new THREE.Vector3(side*(.15+.76*s*Math.cos(phi)*furrow),.21+1.0*c*furrow,.05+1.24*s*Math.sin(phi)*furrow));
     }
     const curve=new THREE.CatmullRomCurve3(pts);const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(180)),sulcusMat);group.add(line);
   }
 }
 hemispherical(-1);hemispherical(1);
 // Cerebellum and brainstem, low-poly for phone compatibility.
 const sphere=(rad,scale,pos,mat)=>{let m=new THREE.Mesh(new THREE.IcosahedronGeometry(rad,4),mat);m.scale.set(...scale);m.position.set(...pos);group.add(m);return m};
 sphere(.66,[1.13,.61,.78],[0,-.78,-.8],cereMat);
 sphere(.33,[.58,1.5,.7],[0,-1.06,-.22],stemMat);
 sphere(.23,[.65,.65,1.05],[0,-.95,-.05],stemMat);
 // Cerebellar folds
 for(let n=0;n<13;n++){
  const curve=[];let yy=-1.09+n*.043;
  for(let k=0;k<=65;k++){
    let phi=2*Math.PI*k/65;
    let rad=Math.sqrt(Math.max(0,1-Math.pow((yy+.78)/.42,2)));
    curve.push(new THREE.Vector3(.74*rad*Math.cos(phi),yy,-.8+.52*rad*Math.sin(phi)));
  }
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve),new THREE.LineBasicMaterial({color:0x55669c,transparent:true,opacity:.28})));
 }
 const markers=[];
 function marker(color,position){
   const g=new THREE.Group();g.position.set(...position);const core=new THREE.Mesh(new THREE.SphereGeometry(.074,18,14),new THREE.MeshBasicMaterial({color}));g.add(core);
   const ring=new THREE.Mesh(new THREE.TorusGeometry(.13,.012,8,60),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95}));ring.rotation.x=.55;g.add(ring);
   const ring2=new THREE.Mesh(new THREE.TorusGeometry(.18,.008,8,60),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.48}));ring2.rotation.y=.8;g.add(ring2);
   const light=new THREE.PointLight(color,.9,1.1);g.add(light); group.add(g);markers.push({g,ring,ring2});
 }
 // These are diagrammatic approximate posterior markers, not voxel-accurate projections.
 marker(0xffb45e,[.14,.63,-.92]);marker(0x65e7ff,[.64,.29,-.75]);
 group.rotation.y=.43;
 group.userData.markers=markers;
 group.userData.animate=(ms)=>markers.forEach((m,i)=>{const v=1+.13*Math.sin(ms*.003+i*2);m.ring.scale.setScalar(v);m.ring2.scale.setScalar(1.05+.12*Math.sin(ms*.002+i));});
 return group;
}
export function createBrainStage(el,{stereo=false,interactive=true,initialYaw=.55}={}){
 const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(40,1,.1,50);camera.position.set(0,.18,5.6);
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.45;el.appendChild(renderer.domElement);
 const brain=createBrain();scene.add(brain);brain.rotation.y=initialYaw;
 scene.add(new THREE.HemisphereLight(0xcee9ff,0x2c195f,2.4));
 const a=new THREE.DirectionalLight(0xece0ff,2.3);a.position.set(-2,3,5);scene.add(a);
 const b=new THREE.DirectionalLight(0x4ddcff,2.4);b.position.set(3,0,-3);scene.add(b);
 const c=new THREE.DirectionalLight(0xff8f53,1.3);c.position.set(0,-3,-1);scene.add(c);
 let disposed=false,drag=false,px=0,py=0,targetYaw=initialYaw,targetPitch=0,zoom=5.6,last=0,auto=true;
 function resize(){const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 const ro=new ResizeObserver(resize);ro.observe(el);resize();
 function start(e){drag=true;px=e.clientX;py=e.clientY;auto=false;renderer.domElement.setPointerCapture?.(e.pointerId)}
 function move(e){if(!drag)return;targetYaw+=(e.clientX-px)*.008;targetPitch=Math.max(-.55,Math.min(.55,targetPitch+(e.clientY-py)*.006));px=e.clientX;py=e.clientY}
 const end=()=>drag=false;
 if(interactive){renderer.domElement.addEventListener('pointerdown',start);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',end);renderer.domElement.addEventListener('pointercancel',end);renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(3.4,Math.min(8.1,zoom+e.deltaY*.006));},{passive:false});}
 let raf;function frame(t){if(disposed)return;raf=requestAnimationFrame(frame);if(auto)targetYaw+=.003;brain.rotation.y+=(targetYaw-brain.rotation.y)*.09;brain.rotation.x+=(targetPitch-brain.rotation.x)*.11;camera.position.z+=(zoom-camera.position.z)*.09;brain.userData.animate(t);renderer.render(scene,camera);}
 raf=requestAnimationFrame(frame);
 return {brain,scene,camera,renderer,reset(){auto=true;targetYaw=.45;targetPitch=0;zoom=5.6;},zoomIn(){zoom=Math.max(3.4,zoom-.7);auto=false;},zoomOut(){zoom=Math.min(8.1,zoom+.7);auto=false;},select(index){brain.userData.markers.forEach((m,i)=>m.g.scale.setScalar(i===index?1.5:.85));},dispose(){disposed=true;cancelAnimationFrame(raf);ro.disconnect();renderer.dispose();renderer.domElement.remove()}};
}
