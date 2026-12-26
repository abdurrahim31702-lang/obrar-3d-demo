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

/* Real photo slice: scroll separates milhojas strips, then reassembles */
function ease(t){return t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;}
function clamp01(v){return Math.min(1,Math.max(0,v));}
function sliceFrame(){
  progress+=(target-progress)*(reduced?1:0.08);
  if(Math.abs(target-progress)<0.0005)progress=target;
  var explode=ease(clamp01((progress-0.22)/0.30))*(1-ease(clamp01((progress-0.78)/0.18)));
  film.style.setProperty("--explode",explode.toFixed(4));
  film.style.setProperty("--p",progress.toFixed(4));
  if(progress!==target)requestAnimationFrame(sliceFrame);
}
window.addEventListener("scroll",function(){requestAnimationFrame(sliceFrame);},{passive:true});
sliceFrame();
})();
