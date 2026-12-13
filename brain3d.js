import * as THREE from 'three';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.164.1/examples/jsm/loaders/GLTFLoader.js';

// Procedurally folded brain sculpture: demonstrative anatomy, NOT a subject-derived brain mesh.
// The two markers are schematic; the accompanying Mango figure contains the measured fMRI voxels.
export {THREE};
function createFallbackBrain(options={}){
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

/* MRI-derived FreeSurfer fsaverage model: tkrRAS, not a registered MNI statistical map.
 * Geometry source: takuhironishimura/Brain_Model (pinned revision).
 * FreeSurfer attribution and terms: see BRAIN_MODEL_LICENSE.md.
 * Only the exterior anatomy is shown; internal structures would obscure the cortex.
 */
const MODEL_URLS = [
  'https://cdn.jsdelivr.net/gh/takuhironishimura/Brain_Model@1e30bf3beba09a4672913991dab612b3090d0bf2/brain.glb',
  'https://raw.githubusercontent.com/takuhironishimura/Brain_Model/1e30bf3beba09a4672913991dab612b3090d0bf2/brain.glb'
];
const exterior = /^(Cortex_[LR]|Cerebellum_[LR]|BrainStem)$/;
let anatomyPromise;
function loadAnatomy(){
 if(anatomyPromise)return anatomyPromise;
 anatomyPromise=(async()=>{
   const loader=new GLTFLoader();
   let lastError;
   for(const url of MODEL_URLS){
     try{
       const gltf=await loader.loadAsync(url);
       const model=gltf.scene;
       const keep=[];
       model.traverse(o=>{
         if(!o.isMesh)return;
         let name=o.name;
         for(let p=o; p && p!==model; p=p.parent)if(exterior.test(p.name)){name=p.name;break;}
         o.visible=exterior.test(name);
         if(!o.visible)return;
         keep.push(o);
         o.material=new THREE.MeshStandardMaterial({
           color:name.startsWith('Cortex')?0xc8a29a:name.startsWith('Cerebellum')?0xb58c80:0xd2b3a1,
           roughness:.82,metalness:0,side:THREE.DoubleSide
         });
       });
       if(keep.length!==5)throw new Error('Unexpected exterior anatomy mesh count: '+keep.length);
       // Convert native FreeSurfer RAS (X=right, Y=anterior, Z=superior)
       // to Three.js Y-up: posterior faces +Z. Preserve proportions.
       const oriented=new THREE.Group();
       model.rotation.x=-Math.PI/2;oriented.add(model);oriented.updateMatrixWorld(true);
       const bounds=new THREE.Box3();
       for(const mesh of keep){mesh.geometry.computeBoundingBox();bounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld));}
       const size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
       const scale=2.48/Math.max(size.x,size.y,size.z);
       const normalized=new THREE.Group();
       oriented.scale.setScalar(scale);oriented.position.copy(center).multiplyScalar(-scale);
       normalized.add(oriented);
       normalized.userData.anatomySource='FreeSurfer fsaverage MRI-derived surface';
       return normalized;
     }catch(e){lastError=e;}
   }
   throw lastError||new Error('No anatomy asset could be loaded');
 })().catch(e=>{anatomyPromise=null;throw e;});
 return anatomyPromise;
}
export function createBrain(options={}){
 // Existing sculpture serves only as an immediate loading/error fallback.
 const group=createFallbackBrain(options);
 const markers=group.userData.markers;
 const markerSet=new Set(markers.map(m=>m.g));
 const fallback=group.children.filter(child=>!markerSet.has(child));
 group.userData.modelStatus='loading';
 const done=loadAnatomy().then(template=>{
   if(group.userData.disposed)return;
   const geometries=new Set(),materials=new Set();
   for(const child of fallback){
     child.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);});
     group.remove(child);
   }
   geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
   group.add(template.clone(true));
   // These are illustrative posterior pointers, not a tkrRAS-to-MNI registration.
   markers[0].g.position.set(.055,.46,.84);
   markers[1].g.position.set(.51,.15,.69);
   for(const marker of markers){
     marker.g.traverse(o=>{
       if(o.isPointLight)o.visible=false;
       if(o.isMesh){o.material.depthTest=false;o.material.depthWrite=false;o.renderOrder=10;}
     });
   }
   group.userData.modelStatus='ready';
 }).catch(e=>{
   group.userData.modelStatus='fallback';
   console.warn('NeuroQuest: MRI anatomy unavailable; schematic fallback retained.',e);
 });
 group.userData.modelReady=done;
 return group;
}

export function createBrainStage(el,{stereo=false,interactive=true,initialYaw=.55}={}){
 const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(40,1,.1,50);camera.position.set(0,.18,5.6);
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;el.appendChild(renderer.domElement);
 const brain=createBrain();scene.add(brain);brain.rotation.y=initialYaw;
 scene.add(new THREE.HemisphereLight(0xffffff,0x6a5b55,1.65));
 const a=new THREE.DirectionalLight(0xfff1e8,2.15);a.position.set(-2,3,5);scene.add(a);
 const b=new THREE.DirectionalLight(0xd6e6ff,1.0);b.position.set(3,0,-3);scene.add(b);
 const c=new THREE.DirectionalLight(0xffddc9,.45);c.position.set(0,-3,-1);scene.add(c);
 const status=document.createElement('div');status.setAttribute('role','status');status.style.cssText='position:absolute;bottom:10px;left:0;right:0;text-align:center;font:11px system-ui;color:#d7e6ee;pointer-events:none';status.textContent='Loading anatomical brain…';el.appendChild(status);brain.userData.modelReady.then(()=>{if(brain.userData.disposed)return;status.textContent=brain.userData.modelStatus==='ready'?'':'Anatomical model unavailable · schematic preview';});
 let disposed=false,drag=false,px=0,py=0,targetYaw=initialYaw,targetPitch=0,zoom=5.6,last=0,auto=true;
 function resize(){const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 const ro=new ResizeObserver(resize);ro.observe(el);resize();
 function start(e){drag=true;px=e.clientX;py=e.clientY;auto=false;renderer.domElement.setPointerCapture?.(e.pointerId)}
 function move(e){if(!drag)return;targetYaw+=(e.clientX-px)*.008;targetPitch=Math.max(-.55,Math.min(.55,targetPitch+(e.clientY-py)*.006));px=e.clientX;py=e.clientY}
 const end=()=>drag=false;
 if(interactive){renderer.domElement.addEventListener('pointerdown',start);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',end);renderer.domElement.addEventListener('pointercancel',end);renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(3.4,Math.min(8.1,zoom+e.deltaY*.006));},{passive:false});}
 let raf;function frame(t){if(disposed)return;raf=requestAnimationFrame(frame);if(auto)targetYaw+=.003;brain.rotation.y+=(targetYaw-brain.rotation.y)*.09;brain.rotation.x+=(targetPitch-brain.rotation.x)*.11;camera.position.z+=(zoom-camera.position.z)*.09;brain.userData.animate(t);renderer.render(scene,camera);}
 raf=requestAnimationFrame(frame);
 return {brain,scene,camera,renderer,reset(){auto=true;targetYaw=.45;targetPitch=0;zoom=5.6;},zoomIn(){zoom=Math.max(3.4,zoom-.7);auto=false;},zoomOut(){zoom=Math.min(8.1,zoom+.7);auto=false;},select(index){brain.userData.markers.forEach((m,i)=>m.g.scale.setScalar(i===index?1.5:.85));},dispose(){disposed=true;brain.userData.disposed=true;cancelAnimationFrame(raf);ro.disconnect();renderer.dispose();renderer.domElement.remove();status.remove()}};
}
