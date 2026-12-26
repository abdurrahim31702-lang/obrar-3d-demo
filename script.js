(function(){
"use strict";
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var film=document.getElementById("film"),bar=document.getElementById("bar");
var chapters=[].slice.call(document.querySelectorAll(".chapter"));
var progress=0,target=0,flavorTint=null;
function onScroll(){
  var r=film.getBoundingClientRect(),total=film.offsetHeight-window.innerHeight;
  target=total>0?Math.min(1,Math.max(0,-r.top/total)):0;
  var idx=Math.min(4,Math.floor(target*5));
  chapters.forEach(function(c,i){c.classList.toggle("active",i===idx);});
  if(bar)bar.style.height=(target*100)+"%";
}
window.addEventListener("scroll",onScroll,{passive:true});onScroll();

/* Flavor chapters tint the film */
var note=document.getElementById("flavorNote");
var tints={Pistacho:"#dfe8c9",Gianduja:"#f0cf9a","Limón":"#f7e7a1",Vainilla:"#f6d9d2"};
document.querySelectorAll(".flavor").forEach(function(b){
  b.addEventListener("click",function(){
    flavorTint=tints[b.dataset.flavor];
    film.style.background="linear-gradient(160deg,"+flavorTint+",#f3c98b)";
    note.textContent=b.dataset.flavor+": así cambiaría la escena y la carta de temporada. Vuelve arriba y desliza para verlo.";
    document.getElementById("inicio").scrollIntoView({behavior:reduced?"auto":"smooth"});
  });
});

/* Pre-order demo form: sends nowhere */
document.getElementById("orderForm").addEventListener("submit",function(e){
  e.preventDefault();
  var f=e.target,msg=document.getElementById("formMsg");
  if(!f.name.value.trim()||!f.date.value){msg.textContent="Completa nombre y fecha para la demo.";return;}
  msg.textContent="✓ Demo: encargo de "+f.product.value+" para "+f.name.value.trim()+" en "+f.shop.value+" el "+f.date.value+". No se ha enviado nada; en producción se confirmaría por teléfono/WhatsApp.";
});

/* Rule-based AI support */
var panel=document.getElementById("aiPanel"),log=document.getElementById("aiLog");
document.getElementById("aiBtn").addEventListener("click",function(){panel.hidden=!panel.hidden;if(!panel.hidden)document.getElementById("aiInput").focus();});
document.getElementById("aiClose").addEventListener("click",function(){panel.hidden=true;});
function reply(q){
  q=q.toLowerCase();
  if(/horario|hora|abierto|cierra|abre/.test(q))return "Galileo 9: lun–vie 8:00–20:00, sáb–dom 9:00–20:00 (listados públicos; verificar). El horario de Divino Pastor 5 está por confirmar con la tienda.";
  if(/donde|dónde|direccion|dirección|ubic|tienda|llegar/.test(q))return "Dos obradores: Galileo 9, Chamberí 28015 y Divino Pastor 5, Malasaña 28004 (takeaway). Tel. +34 663 600 284.";
  if(/encargo|reserva|panettone|roscon|roscón|pedido/.test(q))return "Los encargos de temporada (panettone 42,00 €* listado, roscón) se recogen en tienda. Usa el formulario de encargos de esta demo o llama al +34 663 600 284.";
  if(/alergen|alérgen|gluten|frutos|ingrediente/.test(q))return "Por seguridad no afirmo alérgenos en esta demo: confirma ingredientes y alérgenos directamente con el obrador antes de consumir.";
  if(/milhojas|precio|carta|menu|menú|cuesta/.test(q))return "Estrella: milhojas clásico (precio en tienda). Listados públicos: plié gianduja 5,80 €*, pain au chocolat 3,60 €*, croissant pistacho 5,90 €*, galleta OBRAR 9,00 €*. Pueden variar en tienda.";
  if(/cola|agota|sold|temprano/.test(q))return "Consejo realista: ven temprano. Las piezas estrella se agotan y suele haber cola, sobre todo fines de semana.";
  if(/hola|buenas/.test(q))return "Hola 🤍 Pregúntame por horarios, tiendas, encargos o productos.";
  return "Puedo ayudarte con horarios, ubicaciones, encargos y productos de la carta. Para alérgenos, confirma siempre con el obrador.";
}
function ask(text){
  if(!text.trim())return;
  var u=document.createElement("p");u.className="user";u.textContent=text;log.appendChild(u);
  var b=document.createElement("p");b.className="bot";b.textContent=reply(text);log.appendChild(b);
  log.scrollTop=log.scrollHeight;
}
document.getElementById("aiForm").addEventListener("submit",function(e){
  e.preventDefault();var i=document.getElementById("aiInput");ask(i.value);i.value="";
});
document.querySelectorAll(".chips button").forEach(function(b){b.addEventListener("click",function(){ask(b.dataset.q);});});

/* Three.js layered pastry */
function init3D(){
  if(!window.THREE){document.body.classList.add("no-webgl");return;}
  var canvas=document.getElementById("scene"),renderer;
  try{renderer=new THREE.WebGLRenderer({canvas:canvas,alpha:true,antialias:true});}
  catch(e){document.body.classList.add("no-webgl");return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  var scene=new THREE.Scene();
  var camera=new THREE.PerspectiveCamera(42,1,0.1,100);camera.position.set(0,2.4,11);
  scene.add(new THREE.AmbientLight(0xfff2dd,0.85));
  var key=new THREE.DirectionalLight(0xffffff,1.15);key.position.set(5,8,6);scene.add(key);
  var warm=new THREE.PointLight(0xffb45e,1.1,30);warm.position.set(-6,3,4);scene.add(warm);

  var group=new THREE.Group();scene.add(group);
  var pastry=new THREE.MeshStandardMaterial({color:0xd9903a,roughness:0.55,metalness:0.05});
  var pastry2=new THREE.MeshStandardMaterial({color:0xb96f24,roughness:0.6});
  var cream=new THREE.MeshStandardMaterial({color:0xfff3dc,roughness:0.35});
  var glaze=new THREE.MeshStandardMaterial({color:0x8a4b16,roughness:0.22,metalness:0.12});
  var layers=[];
  /* milhojas stack: alternating puff + cream slabs, rounded via scaled cylinders */
  for(var i=0;i<7;i++){
    var isCream=i%2===1;
    var geo=new THREE.CylinderGeometry(2.15-(isCream?0.12:0),2.3-(isCream?0.12:0),isCream?0.34:0.42,48);
    var m=new THREE.Mesh(geo,isCream?cream:(i%4===0?pastry:pastry2));
    m.scale.z=0.72;m.userData.baseY=-1.25+i*0.42;m.position.y=m.userData.baseY;
    group.add(m);layers.push(m);
  }
  /* glaze torus + caramel drip ring */
  var glazeMesh=new THREE.Mesh(new THREE.TorusGeometry(1.55,0.34,24,64),glaze);
  glazeMesh.rotation.x=Math.PI/2;glazeMesh.scale.y=1;glazeMesh.scale.z=0.72;
  glazeMesh.userData.baseY=1.85;glazeMesh.position.y=1.85;group.add(glazeMesh);layers.push(glazeMesh);
  /* croissant-ish side torus arcs */
  for(var s=-1;s<=1;s+=2){
    var arc=new THREE.Mesh(new THREE.TorusGeometry(1.05,0.36,20,40,Math.PI*1.25),pastry);
    arc.position.set(s*2.75,-1.15,0.4);arc.rotation.set(0.4,s*0.7,s*1.9);
    arc.userData.baseY=-1.15;arc.userData.side=s;group.add(arc);layers.push(arc);
  }
  /* wheat stalks: thin cylinders + grain spheres */
  var wheatMat=new THREE.MeshStandardMaterial({color:0xd9a94e,roughness:0.7});
  var wheats=[];
  for(var w=0;w<9;w++){
    var stalk=new THREE.Group();
    var stem=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.05,3.4,8),wheatMat);stalk.add(stem);
    for(var g=0;g<6;g++){
      var grain=new THREE.Mesh(new THREE.SphereGeometry(0.14,12,10),wheatMat);
      grain.scale.y=1.8;grain.position.set((g%2?0.16:-0.16),1.15+g*0.24,0);grain.rotation.z=(g%2?-0.5:0.5);stalk.add(grain);
    }
    stalk.position.set(-4.4+w*1.1,-3.4,-2.6);stalk.rotation.z=(w-4)*0.06;
    scene.add(stalk);wheats.push(stalk);
  }
  /* particles: flour / sugar dust */
  var pGeo=new THREE.BufferGeometry(),N=420,pos=new Float32Array(N*3);
  for(var p=0;p<N;p++){pos[p*3]=(Math.random()-0.5)*15;pos[p*3+1]=(Math.random()-0.5)*9;pos[p*3+2]=(Math.random()-0.5)*6-1;}
  pGeo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  var particles=new THREE.Points(pGeo,new THREE.PointsMaterial({color:0xfff6e0,size:0.055,transparent:true,opacity:0.85}));
  scene.add(particles);
  /* plate */
  var plate=new THREE.Mesh(new THREE.CylinderGeometry(3.3,2.6,0.18,56),new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.25}));
  plate.scale.z=0.72;plate.position.y=-1.72;group.add(plate);

  function resize(){
    var w=canvas.clientWidth||window.innerWidth,h=canvas.clientHeight||window.innerHeight;
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    group.position.x=w<820?0:1.9;group.scale.setScalar(w<820?0.78:1);
  }
  window.addEventListener("resize",resize);resize();

  var clock=new THREE.Clock();
  function ease(t){return t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;}
  function frame(){
    requestAnimationFrame(frame);
    progress+=(target-progress)*(reduced?1:0.07);
    var t=clock.getElapsedTime(),p=progress;
    /* explode factor peaks in chapter 4 (p~0.62-0.8), reassembles by end */
    var explode=ease(Math.min(1,Math.max(0,(p-0.38)/0.24)))*(1-ease(Math.min(1,Math.max(0,(p-0.8)/0.16))));
    layers.forEach(function(m,i){
      var spread=(i-3)*0.62*explode;
      m.position.y=m.userData.baseY+spread+(reduced?0:Math.sin(t*1.1+i)*0.03);
      if(m.userData.side)m.position.x=m.userData.side*(2.75+explode*0.9);
      m.rotation.y=explode*(i%2?0.35:-0.35);
    });
    group.rotation.y=-0.5+p*Math.PI*1.7+(reduced?0:Math.sin(t*0.35)*0.06);
    group.rotation.x=0.18-p*0.22;
    group.position.y=-0.25+Math.sin(p*Math.PI)*0.35;
    wheats.forEach(function(stalk,i){
      stalk.position.y=-3.4+Math.max(0,1-p*3.2)*1.6;
      stalk.rotation.z=(i-4)*0.06+(reduced?0:Math.sin(t*0.9+i)*0.03);
      stalk.visible=p<0.42;
    });
    particles.rotation.y=t*0.02;particles.position.y=Math.sin(t*0.4)*0.18;
    camera.position.z=11-p*1.6;camera.lookAt(group.position.x*0.55,0,0);
    renderer.render(scene,camera);
  }
  frame();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init3D);else init3D();
})();
