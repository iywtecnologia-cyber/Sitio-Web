(function(){
  var form=document.getElementById('pedido'),vista=document.getElementById('vista'),
      estado=document.getElementById('estado'),rubro=document.getElementById('rubro');
  function texto(){
    var sel=[].slice.call(form.querySelectorAll('input[type=checkbox]:checked')).map(function(c){return '- '+c.value});
    var nom=document.getElementById('nombre').value.trim();
    var t='Hola, tecnoros.'+(nom?' Soy '+nom+'.':'')+' Quiero un diagnóstico sin costo.';
    if(rubro.value.trim()) t+='\nRubro: '+rubro.value.trim();
    var tam=document.getElementById('tam').value,plazo=document.getElementById('plazo').value;
    if(tam) t+='\nTamaño: '+tam;
    if(plazo) t+='\nPlazo: '+plazo;
    t+='\nMe interesa:\n'+(sel.length?sel.join('\n'):'- (marcá al menos una opción)');
    return t;
  }
  function pintar(){
    vista.textContent=texto();estado.textContent='';
    document.getElementById('wa-pedido').href='https://wa.me/5491125079568?text='+encodeURIComponent(texto());
  }
  function falta(){
    if(form.querySelector('input[type=checkbox]:checked'))return false;
    estado.textContent='Marcá al menos una opción para armar el pedido.';
    document.getElementById('t1').focus();return true;
  }
  var CRM='https://crm-tecnoros.vercel.app/api/lead', ultimoLead='';
  function enviarLead(){
    var sel=[].slice.call(form.querySelectorAll('input[type=checkbox]:checked')).map(function(c){return c.value});
    var lead={
      name: document.getElementById('nombre').value.trim(),
      rubro: rubro.value.trim(),
      size: document.getElementById('tam').value,
      deadline: document.getElementById('plazo').value,
      services: sel,
      message: '',
      source: 'sitio-diagnostico'
    };
    var clave=JSON.stringify(lead);
    if(clave===ultimoLead) return;        // no mandar dos veces el mismo lead
    ultimoLead=clave;
    try{
      fetch(CRM,{method:'POST',headers:{'Content-Type':'application/json'},body:clave,keepalive:true}).catch(function(){});
    }catch(e){}                            // si falla, no pasa nada: el WhatsApp sigue
  }
  document.getElementById('wa-pedido').addEventListener('click',function(e){if(falta()){e.preventDefault();return}enviarLead();});
  form.addEventListener('input',pintar);
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(falta())return;
    enviarLead();
    var t=texto();
    function ok(){estado.textContent='Pedido copiado. Pegalo en tu mensaje.'}
    function manual(){
      var r=document.createRange();r.selectNodeContents(vista);
      var s=window.getSelection();s.removeAllRanges();s.addRange(r);
      estado.textContent='No se pudo copiar solo. El texto quedó seleccionado: copialo con Ctrl+C.';
    }
    try{navigator.clipboard.writeText(t).then(ok,manual)}catch(err){manual()}
  });
  pintar();
})();

(function(){
  function $(id){return document.getElementById(id)}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function pesos(n){return '$ '+Math.round(n).toLocaleString('es-AR')}

  /* Pestañas */
  var tabs=[].slice.call(document.querySelectorAll('.tabs button'));
  function show(id){
    tabs.forEach(function(b){
      var on=b.getAttribute('data-d')===id;
      b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1;
      $('d-'+b.getAttribute('data-d')).hidden=!on;
    });
  }
  tabs.forEach(function(b){b.setAttribute('aria-controls','d-'+b.getAttribute('data-d'));b.addEventListener('click',function(){show(b.getAttribute('data-d'))})});
  document.querySelector('.tabs').addEventListener('keydown',function(e){
    var i=tabs.indexOf(document.activeElement);if(i<0)return;
    var n=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?tabs.length-1:null;
    if(n===null)return;e.preventDefault();n=(n+tabs.length)%tabs.length;show(tabs[n].getAttribute('data-d'));tabs[n].focus();
  });
  show('chat');
  [].slice.call(document.querySelectorAll('[data-demo]')).forEach(function(b){
    b.addEventListener('click',function(){show(b.getAttribute('data-demo'));$('demos').scrollIntoView()});
  });

  /* Chatbot */
  var log=$('chat-log');
  function say(t,me){var d=document.createElement('div');d.className='msg'+(me?' me':'');d.textContent=t;log.appendChild(d);log.scrollTop=log.scrollHeight}
  function reply(q){
    var s=q.toLowerCase();
    if(/hora|abren|cierran|abierto/.test(s))return 'Atendemos de lunes a viernes de 8 a 18 y sábados de 9 a 13. Por acá respondo las 24 horas.';
    if(/env[ií]o|entrega|mandan/.test(s))return 'Sí, hacemos envíos en Rosario y alrededores. Los pedidos confirmados antes de las 12 salen en el día.';
    if(/presupuesto|precio|cu[aá]nto|sale|cuesta/.test(s))return 'Te lo armo. Decime qué producto necesitás y qué cantidad, y te paso el presupuesto por este chat.';
    if(/persona|humano|asesor|vendedor/.test(s))return 'Te derivo con alguien del equipo. Le dejo el resumen de esta charla para que no tengas que repetir nada.';
    if(/turno|reserv/.test(s))return 'Tengo lugar mañana a las 10:00 o a las 15:30. ¿Cuál te queda mejor?';
    if(/hola|buen/.test(s))return '¡Hola! Soy el asistente de Comercio Demo. ¿En qué te ayudo?';
    if(/gracias/.test(s))return '¡De nada! Cualquier otra cosa, escribime.';
    return 'Anotado. En esta demo respondo sobre horarios, envíos, presupuestos y turnos. Si es otra cosa, te derivo con una persona.';
  }
  var WA='https://wa.me/5491125079568?text=';
  function humano(q){
    var d=document.createElement('div');d.className='msg';
    d.appendChild(document.createTextNode('Te paso con una persona del equipo de tecnoros. Tocá el botón y se abre WhatsApp con tu mensaje listo para enviar al +54 9 11 2507-9568. '));
    var a=document.createElement('a');a.className='chip on';a.target='_blank';a.rel='noopener';a.style.display='inline-block';a.style.marginTop='6px';a.style.textDecoration='none';
    a.textContent='Abrir WhatsApp';
    a.href=WA+encodeURIComponent('Hola, tecnoros. Vengo de la web y quiero hablar con una persona.'+(q?'\nMi consulta: '+q:''));
    d.appendChild(a);log.appendChild(d);log.scrollTop=log.scrollHeight;
  }
  var ultima='';
  function ask(q){
    q=q.trim();if(!q)return;say(q,true);
    var esHumano=/persona|humano|asesor|vendedor|alguien/.test(q.toLowerCase());
    if(!esHumano)ultima=q;
    setTimeout(function(){esHumano?humano(ultima):say(reply(q))},350);
  }
  say('¡Hola! Soy el asistente de Comercio Demo. Preguntame por horarios, envíos, presupuestos o turnos.');
  $('chat-chips').addEventListener('click',function(e){if(e.target.classList.contains('chip'))ask(e.target.textContent)});
  $('chat-form').addEventListener('submit',function(e){e.preventDefault();ask($('chat-in').value);$('chat-in').value=''});

  /* Turnos */
  var horas=['9:00','9:30','10:00','10:30','11:00','11:30','15:00','15:30','16:00'];
  var ocupados={Lunes:[0,3,6],Martes:[1,2,7],'Miércoles':[4,5],Jueves:[0,1,8],Viernes:[2,3,4,6]};
  var elegido=null;
  function turnos(){
    var dia=$('tu-dia').value,box=$('tu-slots');box.innerHTML='';
    horas.forEach(function(h,i){
      var b=document.createElement('button');b.type='button';b.className='chip';b.textContent=h;
      if(ocupados[dia].indexOf(i)>-1)b.disabled=true;
      if(elegido&&elegido.dia===dia&&elegido.h===h)b.classList.add('on');
      b.addEventListener('click',function(){elegido={dia:dia,h:h};turnos()});
      box.appendChild(b);
    });
    $('tu-out').innerHTML=elegido
      ?'<span class="pill ok">Turno reservado</span><strong>'+esc(elegido.dia)+' a las '+esc(elegido.h)+'</strong><span>Recordatorio que recibe el paciente el día anterior:</span><em>"Hola, te recordamos tu turno del '+esc(elegido.dia.toLowerCase())+' a las '+esc(elegido.h)+' en Consultorio Demo. Respondé 1 para confirmar o 2 para reprogramar."</em>'
      :'<span class="pill warn">Sin turno</span><span>Elegí un horario libre para ver la reserva y el recordatorio automático.</span>';
  }
  $('tu-dia').addEventListener('change',turnos);turnos();

  /* Presupuesto */
  var items=[['Instalación de cámara de seguridad',85000,2],['Cable UTP por metro',900,30],['Configuración y puesta en marcha',60000,1],['Mantenimiento mensual',25000,0]];
  $('pr-body').innerHTML=items.map(function(it,i){
    return '<tr><td>'+esc(it[0])+'</td><td class="num">'+pesos(it[1])+'</td><td class="num"><input type="number" min="0" max="999" id="pr'+i+'" value="'+it[2]+'" aria-label="Cantidad de '+esc(it[0])+'"></td></tr>';
  }).join('');
  function presu(){
    var sub=0,lin=[];
    items.forEach(function(it,i){var c=Math.max(0,Math.min(999,parseInt($('pr'+i).value,10)||0));if(c){sub+=c*it[1];lin.push('<div style="display:flex;justify-content:space-between;gap:12px"><span>'+c+' × '+esc(it[0])+'</span><span>'+pesos(c*it[1])+'</span></div>')}});
    var iva=sub*0.21;
    $('pr-out').innerHTML='<span class="pill ok">Presupuesto N.º 0001 (demo)</span>'+(lin.join('')||'<span>Cargá alguna cantidad.</span>')
      +'<div style="display:flex;justify-content:space-between;gap:12px;border-top:1px dashed var(--line);padding-top:8px"><span>Subtotal</span><span>'+pesos(sub)+'</span></div>'
      +'<div style="display:flex;justify-content:space-between;gap:12px"><span>IVA 21 %</span><span>'+pesos(iva)+'</span></div>'
      +'<div style="display:flex;justify-content:space-between;gap:12px"><strong>Total</strong><strong>'+pesos(sub+iva)+'</strong></div>';
  }
  $('pr-body').addEventListener('input',presu);
  $('pr-body').addEventListener('change',function(e){if(e.target.type==='number'){e.target.value=Math.max(0,Math.min(999,parseInt(e.target.value,10)||0));presu()}});presu();

  /* Clientes */
  var clientes=[['Ferretería El Tornillo',12,false],['Estudio Contable Paraná',47,false],['Agro Insumos del Sur',63,false],['Panadería La Espiga',5,false],['Clínica San Martín',38,false]];
  function cli(){
    var solo=$('cl-f').checked,pend=0;
    $('cl-body').innerHTML=clientes.map(function(c,i){
      if(c[1]>30&&!c[2])pend++;
      if(solo&&c[1]<=30)return '';
      var est=c[2]?'<span class="pill ok">Llamado</span>':(c[1]>30?'<button class="chip" type="button" data-i="'+i+'">Marcar llamado</button>':'<span class="pill ok">Al día</span>');
      return '<tr><td>'+esc(c[0])+'</td><td class="num">'+c[1]+'</td><td>'+est+'</td></tr>';
    }).join('');
    $('cl-out').innerHTML=pend?'<span class="pill warn">Pendiente</span><strong>'+pend+(pend===1?' cliente':' clientes')+' para llamar</strong><span>El sistema te avisa cada mañana quién dejó de comprar.</span>'
      :'<span class="pill ok">Todo al día</span><strong>No quedan llamados pendientes</strong>';
  }
  $('cl-f').addEventListener('change',cli);
  $('cl-body').addEventListener('click',function(e){var i=e.target.getAttribute('data-i');if(i!==null){clientes[+i][2]=true;cli()}});
  cli();

  /* Sensores */
  function sens(){
    var t=+$('se-t').value,s=+$('se-s').value;
    $('se-tv').textContent=t+' °C';$('se-sv').textContent=s+' bolsas';
    var h='';
    h+=t>8?'<span class="pill bad">Alerta de temperatura</span><span>La cámara está a '+t+' °C, por encima del máximo de 8 °C. Se envía aviso al encargado.</span>'
          :'<span class="pill ok">Temperatura normal</span><span>'+t+' °C, dentro del rango.</span>';
    h+=s<20?'<span class="pill bad">Stock bajo</span><span>Quedan '+s+' bolsas, menos que el mínimo de 20. Se genera el pedido de reposición.</span>'
           :'<span class="pill ok">Stock suficiente</span><span>'+s+' bolsas disponibles.</span>';
    $('se-out').innerHTML=h;
  }
  $('se-t').addEventListener('input',sens);$('se-s').addEventListener('input',sens);sens();

  /* Seguridad */
  var tips=['Programar copias de seguridad automáticas y probar una restauración.','Activar el segundo factor en el mail y los sistemas clave.','Dar un usuario propio a cada persona y eliminar claves compartidas.','Definir una rutina de actualización de equipos y programas.','Capacitar al equipo para reconocer mensajes falsos.'];
  function seg(){
    var n=0,faltan=[];
    for(var i=1;i<=5;i++){if($('sg'+i).checked)n++;else faltan.push(tips[i-1])}
    var niv=n>=4?['ok','Exposición baja']:n>=2?['warn','Exposición media']:['bad','Exposición alta'];
    $('sg-out').innerHTML='<span class="pill '+niv[0]+'">'+niv[1]+'</span><strong>'+n+' de 5 prácticas básicas</strong><div class="meter"><i style="width:'+(n*20)+'%"></i></div>'
      +(faltan.length?'<span>Por dónde empezar:</span><ul style="margin:0;padding-left:18px">'+faltan.map(function(f){return '<li>'+f+'</li>'}).join('')+'</ul>':'<span>Buena base. El siguiente paso es una evaluación técnica para confirmarlo.</span>');
  }
  $('sg-q').addEventListener('change',seg);seg();

  /* Robot */
  var RT={transportar:['Plataforma de carga','Motores de tracción y sensor de peso'],inspeccionar:['Unidad de inspección','Cámara y sensores de temperatura y vibración'],clasificar:['Celda de clasificación','Cámara con visión artificial y actuador de descarte'],pulverizar:['Unidad de pulverización','Tanque, bomba dosificadora y picos regulables']};
  var RL={planta:'ruedas para piso liso',deposito:'ruedas con sensores para pasillos angostos',campo:'orugas o ruedas todoterreno y protección contra polvo y agua'};
  var RA={remoto:'Lo maneja un operador desde un control o el celular.',asistido:'Sigue un recorrido cargado y pide confirmación en los puntos críticos.',auto:'Planifica el recorrido y evita obstáculos por su cuenta, con parada de emergencia.'};
  function robot(){
    var t=RT[$('rb-t').value],l=$('rb-l').value,a=$('rb-a').value;
    $('rb-out').innerHTML='<span class="pill ok">Ficha preliminar</span><strong>'+t[0]+'</strong><span><b>Equipamiento:</b> '+t[1]+'.</span><span><b>Movilidad:</b> '+RL[l]+'.</span><span><b>Operación:</b> '+RA[a]+'</span><span><b>Conexión:</b> reporta su estado a un tablero web.</span>';
  }
  ['rb-t','rb-l','rb-a'].forEach(function(id){$(id).addEventListener('change',robot)});robot();

  /* Predicción */
  var base=[120,135,128,150,162,171];
  $('ml-in').innerHTML=base.map(function(v,i){return '<label>Sem. '+(i+1)+'<input type="number" min="0" max="99999" id="ml'+i+'" value="'+v+'"></label>'}).join('');
  function ml(){
    var y=base.map(function(_,i){return Math.max(0,Math.min(99999,parseFloat($('ml'+i).value)||0))}),n=6,sx=21,sxx=91,sy=0,sxy=0;
    y.forEach(function(v,i){sy+=v;sxy+=(i+1)*v});
    var m=(n*sxy-sx*sy)/(n*sxx-sx*sx),b=(sy-m*sx)/n;
    var f=[7,8].map(function(x){return Math.max(0,Math.round(m*x+b))});
    var all=y.concat(f),mx=Math.max.apply(null,all)||1,top=mx*1.2;
    function X(i){return 30+i*38}function Y(v){return 140-v/top*115}
    var real=y.map(function(v,i){return X(i)+','+Y(v).toFixed(1)}).join(' ');
    var fut=[X(5)+','+Y(y[5]).toFixed(1)].concat(f.map(function(v,i){return X(6+i)+','+Y(v).toFixed(1)})).join(' ');
    var s='<line class="ax" x1="20" y1="140" x2="310" y2="140"/><polyline class="real" points="'+real+'"/><polyline class="fut" points="'+fut+'"/>';
    all.forEach(function(v,i){
      s+='<circle cx="'+X(i)+'" cy="'+Y(v).toFixed(1)+'" r="3" fill="'+(i<6?'var(--ink)':'var(--petrol)')+'"/>'
        +'<text x="'+X(i)+'" y="'+(Y(v)-8).toFixed(1)+'" text-anchor="middle">'+Math.round(v)+'</text>'
        +'<text x="'+X(i)+'" y="156" text-anchor="middle">S'+(i+1)+'</text>';
    });
    $('ml-svg').innerHTML=s;
    var dir=m>1?['ok','Tendencia en alza']:m<-1?['bad','Tendencia en baja']:['warn','Tendencia estable'];
    $('ml-out').innerHTML='<span class="pill '+dir[0]+'">'+dir[1]+'</span><strong>Semana 7: '+f[0]+' u. · Semana 8: '+f[1]+' u.</strong><span>Variación estimada: '+(m>=0?'+':'')+m.toFixed(1).replace('.',',')+' unidades por semana.</span>';
  }
  $('ml-in').addEventListener('input',ml);
  $('ml-in').addEventListener('change',function(e){e.target.value=Math.max(0,Math.min(99999,Math.round(parseFloat(e.target.value)||0)));ml()});ml();
})();

(function(){
  function fallback(el){var c=el.querySelector('.scene-cap');if(c)c.textContent='Vista 3D no disponible en este navegador.'}
  var hero=document.getElementById('hero3d'),rob=document.getElementById('robot3d');
  var gl=null;try{var tc=document.createElement('canvas');gl=tc.getContext('webgl')||tc.getContext('experimental-webgl')}catch(e){}
  if(!window.THREE||!gl){fallback(hero);fallback(rob);return}
  var T=window.THREE,still=window.matchMedia('(prefers-reduced-motion: reduce)').matches,themed=[];
  function tok(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()||'#888888'}
  function tmat(m,n){m.color.set(tok(n));themed.push([m,n]);return m}
  var hooks=[];
  function recolor(){themed.forEach(function(p){p[0].color.set(tok(p[1]))});hooks.forEach(function(f){f()})}
  try{window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',recolor)}catch(e){}
  try{new MutationObserver(recolor).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})}catch(e){}

  function viewer(el,camZ,tick){
    var r=new T.WebGLRenderer({antialias:true,alpha:true});
    r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    el.insertBefore(r.domElement,el.firstChild);
    var scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,0.1,100);
    cam.position.set(0,1.1,camZ);cam.lookAt(0,0,0);
    scene.add(new T.AmbientLight(0xffffff,0.8));
    var d=new T.DirectionalLight(0xffffff,0.9);d.position.set(3,5,4);scene.add(d);
    var g=new T.Group();scene.add(g);g.userData={scene:scene,renderer:r,light:d,camera:cam};
    var drag=false,px=0,py=0,w=0,h=0,c=r.domElement,vis=true;
    try{new IntersectionObserver(function(en){vis=en[0].isIntersecting}).observe(el)}catch(x){}
    c.addEventListener('pointerdown',function(e){drag=true;px=e.clientX;py=e.clientY;try{c.setPointerCapture(e.pointerId)}catch(x){}});
    c.addEventListener('pointermove',function(e){if(!drag)return;g.rotation.y+=(e.clientX-px)*0.01;g.rotation.x=Math.max(-0.7,Math.min(0.7,g.rotation.x+(e.clientY-py)*0.01));px=e.clientX;py=e.clientY});
    function up(){drag=false}
    c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
    (function frame(){
      requestAnimationFrame(frame);if(!vis)return;
      var cw=c.clientWidth,ch=c.clientHeight;if(!cw||!ch)return;
      if(cw!==w||ch!==h){w=cw;h=ch;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
      if(tick)tick(g,drag);else if(!drag&&!still)g.rotation.y+=0.004;
      r.render(scene,cam);
    })();
    return g;
  }

  window.__t3={viewer:viewer,tok:tok,tmat:tmat,hooks:hooks,still:still};

  /* Hero: núcleo y seis nodos */
  try{
    var g=viewer(hero,10.5);g.rotation.x=0.25;
    var blue=new T.MeshStandardMaterial({color:0x2447F9,flatShading:true,roughness:0.5});
    g.add(new T.Mesh(new T.IcosahedronGeometry(0.8,0),blue));
    g.add(new T.LineSegments(new T.WireframeGeometry(new T.IcosahedronGeometry(1.5,1)),tmat(new T.LineBasicMaterial(),'--ink')));
    var liveM=tmat(new T.MeshStandardMaterial({flatShading:true,roughness:0.5}),'--live'),nodeM=tmat(new T.MeshStandardMaterial({flatShading:true,roughness:0.6}),'--ink'),lineM=tmat(new T.LineBasicMaterial(),'--muted');
    var nodos=[];
    for(var i=0;i<6;i++){
      var a=i/6*Math.PI*2,y=(i%2?0.9:-0.9),p=new T.Vector3(Math.cos(a)*2.7,y,Math.sin(a)*2.7);
      var n=new T.Mesh(new T.BoxGeometry(0.5,0.5,0.5),i%3===0?liveM:nodeM);n.position.copy(p);n.rotation.set(a,a,0);n.userData.i=i;nodos.push(n);g.add(n);
      g.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0,0,0),p]),lineM));
    }
    /* tocar un cubo muestra el área que representa */
    var AREAS=['Profesionalismo: trabajamos por objetivos y entregables, con fechas claras.','Transparencia: ves cada avance y aprobás cada etapa.','Compromiso: seguimos con vos después de entregar.','Seguridad: cuidamos tus datos desde el primer día.','Innovación: si lo que necesitás no existe, lo creamos.','Cercanía: te hablamos claro, sin vueltas técnicas.'];
    var hc=g.userData.renderer.domElement,ray=new T.Raycaster(),pt=new T.Vector2(),dx=0,dy=0,cap=document.getElementById('hero-cap');
    hc.addEventListener('pointerdown',function(e){dx=e.clientX;dy=e.clientY});
    hc.addEventListener('pointerup',function(e){
      if(Math.abs(e.clientX-dx)>6||Math.abs(e.clientY-dy)>6)return;
      var b=hc.getBoundingClientRect();pt.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height)*2+1);
      ray.setFromCamera(pt,g.userData.camera);var hit=ray.intersectObjects(nodos)[0];if(!hit)return;
      var n=hit.object;if(cap)cap.textContent=AREAS[n.userData.i];
      nodos.forEach(function(x){x.scale.setScalar(1)});n.scale.setScalar(1.7);
    });
  }catch(e){fallback(hero)}

  /* Robot: se arma con las opciones elegidas */
  try{
    var rg=viewer(rob,8),root=new T.Group();root.position.y=-1.1;rg.add(root);rg.rotation.y=-0.6;
    var M={body:new T.MeshStandardMaterial({color:0xA8A8A8,roughness:0.6}),dark:new T.MeshStandardMaterial({color:0x393939,roughness:0.8}),
           blue:new T.MeshStandardMaterial({color:0x2447F9,roughness:0.5}),light:new T.MeshStandardMaterial({color:0xDDE1E6,roughness:0.7}),
           crate:new T.MeshStandardMaterial({color:0xC89B5A,roughness:0.9}),plant:new T.MeshStandardMaterial({color:0x3F7D3A,roughness:0.9,flatShading:true}),lamp:new T.MeshStandardMaterial({color:0xFFF3C4,emissive:0xFFE08A,emissiveIntensity:0.8})};
    function add(geo,mat,x,y,z,rx,rz){var m=new T.Mesh(geo,mat);m.position.set(x,y,z);if(rx)m.rotation.x=rx;if(rz)m.rotation.z=rz;m.castShadow=true;m.receiveShadow=true;root.add(m);return m}
    /* sombras, fondo y base según el lugar de trabajo */
    var U=rg.userData;U.renderer.shadowMap.enabled=true;U.renderer.shadowMap.type=T.PCFSoftShadowMap;
    U.light.castShadow=true;U.light.shadow.mapSize.set(1024,1024);U.light.shadow.bias=-0.0006;
    var sc=U.light.shadow.camera;sc.left=-5;sc.right=5;sc.top=5;sc.bottom=-5;sc.near=0.5;sc.far=20;sc.updateProjectionMatrix();
    function hex(n){return '#'+('000000'+n.toString(16)).slice(-6)}
    function sky(top,bot){var cv=document.createElement('canvas');cv.width=4;cv.height=256;var x=cv.getContext('2d'),gr=x.createLinearGradient(0,0,0,256);
      gr.addColorStop(0,hex(top));gr.addColorStop(1,hex(bot));x.fillStyle=gr;x.fillRect(0,0,4,256);if(U.scene.background&&U.scene.background.dispose)U.scene.background.dispose();U.scene.background=new T.CanvasTexture(cv)}
    var ENV={planta:[0x9AA3AD,0xEEF1F5,0xB4BDC8],deposito:[0xB9A88C,0xF4EDE2,0xCDBFA8],campo:[0x6E8F4E,0xB5DBF5,0xEDF6E4]};
    function stage(l){
      var C=ENV[l],H=Math.PI/2,yel=new T.MeshBasicMaterial({color:0xF1C21B});
      sky(C[1],C[2]);
      add(new T.CylinderGeometry(3.1,3.1,0.14,64),new T.MeshStandardMaterial({color:C[0],roughness:0.9}),0,-0.07,0).castShadow=false;
      add(new T.CylinderGeometry(3.25,3.35,0.1,64),M.dark,0,-0.19,0).castShadow=false;
      add(new T.TorusGeometry(3.1,0.03,8,96),M.blue,0,0,0,H).castShadow=false;
      if(l==='planta'){var rgm=add(new T.RingGeometry(2.5,2.6,64),yel,0,0.006,0,-H);rgm.castShadow=false}
      if(l==='deposito'){[-2.1,2.1].forEach(function(x){add(new T.BoxGeometry(0.08,0.012,4.2),yel,x,0.006,0).castShadow=false});
        add(new T.BoxGeometry(0.7,0.7,0.7),M.crate,-0.45,0.35,-2.35);add(new T.BoxGeometry(0.7,0.7,0.7),M.crate,0.35,0.35,-2.35);add(new T.BoxGeometry(0.7,0.7,0.7),M.crate,-0.05,1.05,-2.35)}
      if(l==='campo'){[-2.7,-2.3,2.3,2.7].forEach(function(z){var lim=Math.abs(z)>2.5?1.2:1.8;for(var x=-lim;x<=lim+0.01;x+=0.45)add(new T.ConeGeometry(0.12,0.36,6),M.plant,x,0.18,z)})}
    }
    function build(){
      while(root.children.length)root.remove(root.children[0]);
      var t=document.getElementById('rb-t').value,l=document.getElementById('rb-l').value,a=document.getElementById('rb-a').value,H=Math.PI/2;
      stage(l);
      add(new T.BoxGeometry(2.4,0.6,1.5),M.body,0,0.65,0);add(new T.BoxGeometry(2.42,0.07,1.52),M.dark,0,0.92,0);
      [-0.45,0.45].forEach(function(z){add(new T.BoxGeometry(0.06,0.12,0.26),M.lamp,1.22,0.72,z)});
      if(l==='campo'){[-0.9,0.9].forEach(function(z){add(new T.BoxGeometry(2.9,0.55,0.4),M.dark,0,0.3,z)})}
      else{var rad=l==='deposito'?0.3:0.4;[-0.85,0.85].forEach(function(x){[-0.85,0.85].forEach(function(z){add(new T.CylinderGeometry(rad,rad,0.3,24),M.dark,x,rad,z,H);add(new T.CylinderGeometry(rad*0.45,rad*0.45,0.33,16),M.blue,x,rad,z,H)})});
        if(l==='deposito')add(new T.BoxGeometry(0.1,0.15,1.2),M.blue,1.25,0.65,0)}
      if(t==='transportar'){add(new T.BoxGeometry(2.2,0.1,1.4),M.blue,0,1.0,0);add(new T.BoxGeometry(0.9,0.7,0.9),M.light,-0.2,1.4,0)}
      if(t==='inspeccionar'){add(new T.CylinderGeometry(0.07,0.07,1.4,12),M.dark,0,1.65,0);add(new T.BoxGeometry(0.5,0.35,0.35),M.blue,0.05,2.45,0);add(new T.CylinderGeometry(0.1,0.1,0.15,16),M.dark,0.35,2.45,0,0,H)}
      if(t==='clasificar'){add(new T.CylinderGeometry(0.3,0.3,0.3,20),M.dark,-0.4,1.1,0);add(new T.BoxGeometry(0.18,1.2,0.18),M.body,-0.4,1.8,0);add(new T.BoxGeometry(1.1,0.16,0.16),M.blue,0.1,2.4,0);add(new T.BoxGeometry(0.12,0.4,0.3),M.dark,0.65,2.2,0)}
      if(t==='pulverizar'){add(new T.CylinderGeometry(0.5,0.5,1.4,24),M.blue,0.2,1.45,0,0,H);add(new T.BoxGeometry(0.08,0.08,3.4),M.dark,-1.3,0.9,0);
        for(var i=-2;i<=2;i++)add(new T.ConeGeometry(0.07,0.2,10),M.dark,-1.3,0.76,i*0.75)}
      var ah=a==='remoto'?1.0:0.6;add(new T.CylinderGeometry(0.02,0.02,ah,8),M.dark,-1.0,0.95+ah/2,-0.55);add(new T.SphereGeometry(0.06,12,12),M.blue,-1.0,0.95+ah,-0.55);
      if(a==='auto'){add(new T.CylinderGeometry(0.2,0.2,0.12,20),M.dark,0.95,1.0,0.5);add(new T.SphereGeometry(0.17,16,16),M.blue,0.95,1.12,0.5)}
    }
    ['rb-t','rb-l','rb-a'].forEach(function(id){document.getElementById(id).addEventListener('change',build)});build();
  }catch(e){fallback(rob)}
})();

/* Proceso: seis etapas, la elegida viene al frente */
(function(){
  function $(id){return document.getElementById(id)}
  var lis=[].slice.call(document.querySelectorAll('.steps li')),cur=0,paint3d=null;
  function select(i){
    cur=(i+lis.length)%lis.length;
    var li=lis[cur];
    $('pc-n').textContent='Etapa '+li.querySelector('.n').textContent+' de 06';
    $('pc-t').textContent=li.querySelector('h3').textContent;
    $('pc-d').textContent=li.querySelector('p').textContent;
    lis.forEach(function(l,j){l.classList.toggle('on',j===cur);if(j===cur)l.setAttribute('aria-current','step');else l.removeAttribute('aria-current')});
    if(paint3d)paint3d();
  }
  lis.forEach(function(l,i){
    var h3=l.querySelector('h3'),bt=document.createElement('button');
    bt.type='button';bt.className='stepbtn';bt.textContent=h3.textContent;h3.textContent='';h3.appendChild(bt);
    l.addEventListener('click',function(){
      select(i);
      var r=$('proc3d').getBoundingClientRect();
      if(r.bottom<80||r.top>window.innerHeight-80)$('proc3d').scrollIntoView({block:'start'});
    });
  });
  $('pc-prev').addEventListener('click',function(){select(cur-1)});
  $('pc-next').addEventListener('click',function(){select(cur+1)});

  var el=$('proc3d'),K=window.__t3,T=window.THREE;
  if(K&&T){try{
    var R=3.2,st=[],H=Math.PI/2;
    var g=K.viewer(el,10.5,function(g,drag){
      if(st[cur]&&!K.still)st[cur].obj.rotation.y+=0.02;
      if(drag)return;
      var d=cur*Math.PI/3-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));
      g.rotation.y+=K.still?d:d*0.08;g.rotation.x+=(0.12-g.rotation.x)*0.08;
    });
    var root=new T.Group();root.position.y=-0.9;g.add(root);
    var ring=new T.Mesh(new T.TorusGeometry(R,0.02,8,96),K.tmat(new T.MeshBasicMaterial(),'--muted'));ring.rotation.x=H;root.add(ring);
    var ped=new T.MeshStandardMaterial({color:0xA8A8A8,roughness:0.8});
    function part(o,geo,m,x,y,z,rx,rz){var p=new T.Mesh(geo,m);p.position.set(x||0,y||0,z||0);if(rx)p.rotation.x=rx;if(rz)p.rotation.z=rz;o.add(p)}
    var make=[
      function(o,m){part(o,new T.TorusGeometry(0.34,0.07,12,32),m,-0.08,0.1,0);part(o,new T.CylinderGeometry(0.055,0.055,0.5,10),m,0.33,-0.31,0,0,Math.PI/4)},
      function(o,m,lm){o.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(0.75,0.75,0.75)),lm));part(o,new T.BoxGeometry(0.32,0.32,0.32),m)},
      function(o,m){part(o,new T.BoxGeometry(0.13,0.4,0.13),m,-0.24,-0.1,0,0,Math.PI/4);part(o,new T.BoxGeometry(0.13,0.8,0.13),m,0.14,0.05,0,0,-Math.PI/4)},
      function(o,m){part(o,new T.BoxGeometry(0.6,0.22,0.5),m,0,-0.28,0);part(o,new T.BoxGeometry(0.6,0.22,0.5),m,0.12,0,0);part(o,new T.BoxGeometry(0.6,0.22,0.5),m,-0.08,0.28,0)},
      function(o,m){part(o,new T.CylinderGeometry(0.17,0.17,0.6,20),m,0,-0.05,0);part(o,new T.ConeGeometry(0.17,0.32,20),m,0,0.41,0);part(o,new T.BoxGeometry(0.6,0.16,0.05),m,0,-0.3,0);part(o,new T.BoxGeometry(0.05,0.16,0.6),m,0,-0.3,0)},
      function(o,m){part(o,new T.TorusGeometry(0.36,0.06,12,32),m,0,0,0,H*0.75);part(o,new T.SphereGeometry(0.13,16,16),m)}
    ];
    make.forEach(function(fn,i){
      var a=H+i*Math.PI/3,x=Math.cos(a)*R,z=Math.sin(a)*R;
      part(root,new T.CylinderGeometry(0.62,0.62,0.12,32),ped,x,0.06,z);
      var m=new T.MeshStandardMaterial({roughness:0.5}),lm=new T.LineBasicMaterial(),o=new T.Group();
      o.position.set(x,0.95,z);fn(o,m,lm);root.add(o);st.push({obj:o,mats:[m,lm]});
    });
    paint3d=function(){st.forEach(function(s,j){
      var c=j===cur?'#2447F9':K.tok('--muted');
      s.mats.forEach(function(m){m.color.set(c)});s.obj.scale.setScalar(j===cur?1.4:1);
    })};
    K.hooks.push(paint3d);
  }catch(e){el.querySelector('.scene-cap').textContent='Vista 3D no disponible en este navegador.'}}
  if(!(K&&T))el.querySelector('.scene-cap').textContent='Vista 3D no disponible en este navegador.';
  select(0);
})();

/* Tema claro/oscuro y sección activa en el menú */
(function(){
  var root=document.documentElement,tb=document.getElementById('tema'),mq=window.matchMedia('(prefers-color-scheme: dark)');
  function cur(){return root.getAttribute('data-theme')||(mq.matches?'dark':'light')}
  function lab(){var d=cur()==='dark';tb.textContent=d?'Modo claro':'Modo oscuro';tb.setAttribute('aria-pressed',d?'true':'false')}
  tb.addEventListener('click',function(){var n=cur()==='dark'?'light':'dark';root.setAttribute('data-theme',n);try{localStorage.setItem('tema',n)}catch(e){}lab()});
  try{mq.addEventListener('change',lab)}catch(e){}
  lab();
  var links=[].slice.call(document.querySelectorAll('header nav a')),map={};
  links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a});
  try{
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting){var o=map[e.target.id];if(o&&o.classList.contains('cur')){o.classList.remove('cur');o.removeAttribute('aria-current')}return}
      links.forEach(function(a){a.classList.remove('cur');a.removeAttribute('aria-current')});
      var a=map[e.target.id];if(a){a.classList.add('cur');a.setAttribute('aria-current','true')}
    })},{rootMargin:'-45% 0px -50% 0px'});
    [].slice.call(document.querySelectorAll('main section[id]')).forEach(function(s){io.observe(s)});
  }catch(e){}
})();

/* Bloques comerciales: guía, calculadora, progreso, compartir */
(function(){
  function $(id){return document.getElementById(id)}
  function pesos(n){return '$ '+Math.round(n).toLocaleString('es-AR')}
  var WA='https://wa.me/5491125079568?text=';

  /* Guía: por dónde empezar */
  var G={consultas:['Chatbot de atención 24/7','Responde las consultas repetidas a cualquier hora y te pasa solo las que necesitan a una persona.','chat','Probar el chatbot'],
    turnos:['Agenda de turnos con recordatorios','Tus clientes reservan solos y reciben un recordatorio, así bajan las ausencias.','turnos','Probar la agenda'],
    presu:['Automatización de presupuestos','El presupuesto se arma con tu lista de precios y sale listo para enviar.','presu','Probar el presupuesto'],
    stock:['Sensores y alertas','Te avisa cuando el stock baja o un equipo sale de rango, antes de que sea un problema.','sens','Probar sensores y alertas'],
    seg:['Evaluación de ciberseguridad','Revisamos qué tan expuesta está tu empresa y por dónde conviene empezar a protegerla.','seg','Hacer el chequeo rápido'],
    fisica:['Robótica a medida','Diseñamos un robot o equipo para esa tarea puntual de tu planta, depósito o campo.','robot','Diseñar un robot'],
    cambio:['Xcambios, plataforma para casas de cambio','Tus clientes cotizan, operan dentro de tus límites y siguen cada envío de punta a punta.','xc','Probar gratis la demo'],
    agro:['TecnoRos Agro','Explorás equipos, negociás y pedís el traslado con los datos ya cargados, todo en un mismo lugar.','agro','Probar la demo']};
  var gq=$('g-q'),go=$('g-out');
  function guia(k){
    [].slice.call(gq.children).forEach(function(b){var on=b.getAttribute('data-k')===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')});
    if(!k){go.innerHTML='<span class="muted">Todavía no elegiste ninguna opción.</span>';return}
    var r=G[k],txt=gq.querySelector('[data-k="'+k+'"]').textContent;
    go.innerHTML='<span class="pill ok">Te recomendamos empezar por</span><strong class="big"></strong><span class="g-d"></span><div class="cta"><button class="btn" type="button" id="g-demo"></button><a class="btn alt" id="g-wa" target="_blank" rel="noopener">Consultar por WhatsApp</a></div>';
    go.querySelector('.big').textContent=r[0];go.querySelector('.g-d').textContent=r[1];
    var d=$('g-demo');d.textContent=r[3];
    d.addEventListener('click',function(){var t=document.querySelector('.tabs button[data-d="'+r[2]+'"]');if(t)t.click();$('demos').scrollIntoView()});
    $('g-wa').href=WA+encodeURIComponent('Hola, tecnoros. Lo que más tiempo me quita es: '+txt.toLowerCase()+'. Me interesa: '+r[0]+'.');
  }
  gq.addEventListener('click',function(e){var k=e.target.getAttribute('data-k');if(k)guia(k)});
  guia(null);

  /* Calculadora de ahorro */
  function num(id,min,max){var v=parseFloat($(id).value);if(isNaN(v))v=min;return Math.max(min,Math.min(max,v))}
  function ahorro(){
    var p=num('ah-p',1,500),h=num('ah-h',1,60),c=num('ah-c',0,9999999),a=num('ah-a',10,90);
    $('ah-av').textContent=a+' %';
    var horas=p*h*4.33*a/100,mes=horas*c;
    $('ah-out').innerHTML='<span class="pill ok">Estimación</span><strong class="big">'+Math.round(horas).toLocaleString('es-AR')+' horas por mes</strong>'
      +'<span>Es el tiempo que tu equipo podría dedicar a otra cosa.</span>'
      +'<div style="display:flex;justify-content:space-between;gap:12px;border-top:1px dashed var(--line);padding-top:8px"><span>Valor de esas horas por mes</span><strong>'+pesos(mes)+'</strong></div>'
      +'<div style="display:flex;justify-content:space-between;gap:12px"><span>Valor por año</span><strong>'+pesos(mes*12)+'</strong></div>';
    $('ah-wa').href=WA+encodeURIComponent('Hola, tecnoros. Hice este cálculo en el sitio:'
      +'\n- Personas con tareas repetitivas: '+p
      +'\n- Horas por semana cada una: '+h
      +'\n- Costo por hora: '+pesos(c)
      +'\n- Parte automatizable: '+a+' %'
      +'\nResultado estimado: '+Math.round(horas)+' horas por mes, que valen '+pesos(mes)+' por mes y '+pesos(mes*12)+' por año.'
      +'\nQuiero un diagnóstico.');
  }
  ['ah-p','ah-h','ah-c','ah-a'].forEach(function(id){$(id).addEventListener('input',ahorro)});
  ['ah-p','ah-h','ah-c'].forEach(function(id){$(id).addEventListener('change',function(){var e=$(id);e.value=num(id,+e.min,+e.max);ahorro()})});
  ahorro();

  /* Progreso de lectura y volver arriba */
  var bar=$('prog'),up=$('arriba'),tick=false;
  function onScroll(){
    tick=false;var d=document.documentElement,max=d.scrollHeight-window.innerHeight,y=window.pageYOffset||d.scrollTop;
    bar.style.width=(max>0?Math.min(100,y/max*100):0)+'%';up.hidden=y<900;
  }
  window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});
  up.addEventListener('click',function(){window.scrollTo(0,0);var m=$('inicio');if(m)m.focus({preventScroll:true})});
  onScroll();

  /* Compartir e imprimir */
  var fe=$('f-estado');
  $('compartir').addEventListener('click',function(){
    var url='https://tecnoros.ar/';
    function ok(){fe.textContent='Enlace copiado: '+url}
    function no(){fe.textContent='Copiá este enlace: '+url}
    try{navigator.clipboard.writeText(url).then(ok,no)}catch(e){no()}
  });
  $('imprimir').addEventListener('click',function(){
    [].slice.call(document.querySelectorAll('.faq details')).forEach(function(d){d.open=true});
    try{window.print()}catch(e){fe.textContent='Usá Ctrl + P para imprimir o guardar como PDF.'}
  });
})();

/* Vista previa de TERO Security (simulación con datos ficticios) */
(function(){
  var view=document.getElementById('te-view'),nav=document.getElementById('te-nav');
  if(!view)return;
  var SEV={alta:['bad','Alta'],media:['warn','Media'],baja:['ok','Baja']};
  var alerts=[
    {id:1,sev:'alta',t:'Muchos intentos fallidos de inicio de sesión desde una misma dirección',src:'Servidor de correo',est:'abierta'},
    {id:2,sev:'media',t:'Inicio de sesión fuera del horario habitual',src:'PC de administración',est:'abierta'},
    {id:3,sev:'baja',t:'Equipo sin reportar desde hace 24 horas',src:'Notebook de ventas',est:'abierta'}];
  var pool=[
    ['alta','Archivo sospechoso bloqueado antes de ejecutarse','PC de recepción'],
    ['media','Escaneo de puertos desde una dirección externa','Router de la oficina'],
    ['alta','Envío masivo de correo desde una cuenta interna','Servidor de correo'],
    ['baja','Usuario nuevo creado con permisos de administrador','Servidor de archivos']];
  var vulns=[
    {id:'VUL-001',sev:'alta',t:'Sistema operativo sin actualizaciones de seguridad',src:'PC de administración',ok:false},
    {id:'VUL-002',sev:'alta',t:'Acceso remoto expuesto a internet sin segundo factor',src:'Servidor de archivos',ok:false},
    {id:'VUL-003',sev:'media',t:'Contraseña por defecto en un equipo de red',src:'Router de la oficina',ok:false},
    {id:'VUL-004',sev:'baja',t:'Certificado del sitio interno próximo a vencer',src:'Intranet',ok:false}];
  var cases=[],seq=3,nc=0,np=0,cur='panel';
  function pill(s){return '<span class="pill '+SEV[s][0]+'">'+SEV[s][1]+'</span>'}
  function open(){return alerts.filter(function(a){return a.est==='abierta'})}
  function pend(){return vulns.filter(function(v){return !v.ok})}
  function activos(){return cases.filter(function(c){return !c.cerrado})}
  function controls(){
    return [['Copias de seguridad verificadas',true],['Registro de eventos centralizado',true],['Equipos con protección activa',true],
      ['Vulnerabilidades altas corregidas',!pend().some(function(v){return v.sev==='alta'})],
      ['Alertas altas con caso asignado',!open().some(function(a){return a.sev==='alta'})],
      ['Sin alertas abiertas sin revisar',open().length===0]];
  }
  function tabla(head,rows,label){
    return '<div class="scroll" tabindex="0" role="region" aria-label="'+label+'"><table class="tbl"><thead><tr>'+head.map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
  }
  var V={
    panel:function(){
      var alta=open().some(function(a){return a.sev==='alta'})||pend().some(function(v){return v.sev==='alta'});
      var niv=alta?['bad','Riesgo alto']:(open().length||pend().length)?['warn','Riesgo medio']:['ok','Riesgo bajo'];
      return '<span class="pill '+niv[0]+'">'+niv[1]+'</span>'
        +'<div class="kpis"><div class="kpi"><b>'+open().length+'</b><span>Alertas abiertas</span></div><div class="kpi"><b>'+pend().length+'</b><span>Vulnerabilidades pendientes</span></div><div class="kpi"><b>'+activos().length+'</b><span>Casos en curso</span></div><div class="kpi"><b>24</b><span>Equipos monitoreados</span></div></div>'
        +'<h3 class="th">Últimos eventos</h3>'
        +tabla(['Severidad','Evento','Origen','Estado'],alerts.slice().reverse().slice(0,5).map(function(a){return '<tr><td>'+pill(a.sev)+'</td><td>'+a.t+'</td><td class="mut">'+a.src+'</td><td class="mut">'+a.est+'</td></tr>'}),'Últimos eventos');
    },
    alertas:function(){
      return '<h3 class="th">Alertas</h3>'+tabla(['Severidad','Alerta','Origen','Estado','Acciones'],alerts.slice().reverse().map(function(a){
        var act=a.est==='abierta'?'<div class="acts"><button class="chip" type="button" data-act="caso" data-id="'+a.id+'">Abrir caso</button><button class="chip" type="button" data-act="desc" data-id="'+a.id+'">Descartar</button></div>':'<span class="mut">Sin acciones</span>';
        return '<tr><td>'+pill(a.sev)+'</td><td>'+a.t+'</td><td class="mut">'+a.src+'</td><td class="mut">'+a.est+'</td><td>'+act+'</td></tr>'}),'Alertas');
    },
    vulns:function(){
      return '<h3 class="th">Vulnerabilidades detectadas</h3>'+tabla(['Código','Severidad','Vulnerabilidad','Equipo','Estado'],vulns.map(function(v){
        return '<tr><td class="mut">'+v.id+'</td><td>'+pill(v.sev)+'</td><td>'+v.t+'</td><td class="mut">'+v.src+'</td><td>'+(v.ok?'<span class="pill ok">Corregida</span>':'<button class="chip" type="button" data-act="fix" data-id="'+v.id+'">Marcar corregida</button>')+'</td></tr>'}),'Vulnerabilidades');
    },
    casos:function(){
      if(!cases.length)return '<h3 class="th">Casos</h3><p class="mut">Todavía no hay casos. Abrí uno desde una alerta para hacerle seguimiento.</p>';
      return '<h3 class="th">Casos</h3>'+tabla(['Caso','Alerta de origen','Severidad','Estado'],cases.slice().reverse().map(function(c){
        return '<tr><td class="mut">CASO-'+('00'+c.n).slice(-3)+'</td><td>'+c.t+'</td><td>'+pill(c.sev)+'</td><td>'+(c.cerrado?'<span class="pill ok">Cerrado</span>':'<button class="chip" type="button" data-act="cerrar" data-id="'+c.n+'">Cerrar caso</button>')+'</td></tr>'}),'Casos');
    },
    reporte:function(){
      var cs=controls(),ok=cs.filter(function(c){return c[1]}).length,pc=Math.round(ok/cs.length*100);
      return '<h3 class="th">Reporte de cumplimiento</h3><div class="kpis"><div class="kpi"><b>'+pc+' %</b><span>Controles cumplidos</span></div><div class="kpi"><b>'+ok+' de '+cs.length+'</b><span>Controles revisados</span></div></div><div class="meter"><i style="width:'+pc+'%"></i></div>'
        +tabla(['Control','Estado'],cs.map(function(c){return '<tr><td>'+c[0]+'</td><td>'+(c[1]?'<span class="pill ok">Cumple</span>':'<span class="pill warn">Pendiente</span>')+'</td></tr>'}),'Controles de cumplimiento');
    }};
  function show(v){
    cur=v;[].slice.call(nav.children).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-v')===v?'true':'false')});
    view.innerHTML=V[v]();
  }
  nav.addEventListener('click',function(e){var v=e.target.getAttribute('data-v');if(v)show(v)});
  document.getElementById('te-sim').addEventListener('click',function(){
    var p=pool[np%pool.length];np++;seq++;alerts.push({id:seq,sev:p[0],t:p[1],src:p[2],est:'abierta'});show('alertas');
  });
  view.addEventListener('click',function(e){
    var act=e.target.getAttribute('data-act'),id=e.target.getAttribute('data-id');if(!act)return;
    if(act==='caso'||act==='desc'){var a=alerts.filter(function(x){return x.id===+id})[0];if(!a)return;
      if(act==='caso'){nc++;cases.push({n:nc,t:a.t,sev:a.sev,aid:a.id,cerrado:false});a.est='en caso';show('casos')}else{a.est='descartada';show('alertas')}}
    if(act==='fix'){vulns.forEach(function(v){if(v.id===id)v.ok=true});show('vulns')}
    if(act==='cerrar'){cases.forEach(function(c){if(c.n===+id){c.cerrado=true;alerts.forEach(function(a){if(a.id===c.aid)a.est='resuelta'})}});show('casos')}
  });
  show('panel');
})();

/* Chajá: simulación de aprendizaje por repetición y detección de lo inusual */
(function(){
  function $(id){return document.getElementById(id)}
  if(!$('cj-hab'))return;
  var N={exportar:'Exportar el reporte de ventas',enviar:'Enviar el reporte al contador',factura:'Cargar una factura',pendrive:'Copiar la base de clientes a un pendrive',madrugada:'Entrar al sistema a las 3 de la mañana'};
  var HAB=['exportar','enviar','factura'],UMBRAL=3,c,par,auto,prev,log,alerta;
  function reset(){c={exportar:0,enviar:0,factura:0};par=0;auto=false;prev=null;log=[];alerta=null;pintar()}
  function anotar(t,cls){log.unshift([t,cls||'']);if(log.length>6)log.pop()}
  function hacer(a){
    if(HAB.indexOf(a)<0){alerta=N[a];anotar('Fuera de lo habitual: '+N[a],'bad');prev=null;pintar();return}
    c[a]++;anotar(N[a]);
    if(a==='exportar'&&auto){c.enviar++;anotar('Chajá envió el reporte al contador por vos','ok');prev=null;pintar();return}
    if(a==='enviar'&&prev==='exportar')par++;
    prev=a;pintar();
  }
  function pintar(){
    var h='<strong>Lo que aprendió Chajá</strong>';
    HAB.forEach(function(a){var n=Math.min(c[a],UMBRAL),ok=c[a]>=UMBRAL;
      h+='<div class="cj-row"><span>'+N[a]+'</span>'+(ok?'<span class="pill ok">Tarea habitual</span>':'<span class="meter" role="img" aria-label="'+n+' de '+UMBRAL+' repeticiones"><i style="width:'+(n/UMBRAL*100)+'%"></i></span>')+'</div>'});
    if(auto)h+='<span class="pill ok">Rutina automatizada</span><span>Cada vez que Laura exporta el reporte, Chajá lo envía al contador.</span>';
    else if(par>=UMBRAL)h+='<span class="pill warn">Rutina detectada</span><span>Después de exportar el reporte, Laura siempre lo envía al contador.</span><button class="chip on" type="button" id="cj-auto">Automatizar esta rutina</button>';
    else h+='<span class="muted">Repetí tres veces una tarea para que la reconozca. Si exportás y enviás el reporte tres veces seguidas, detecta la rutina.</span>';
    $('cj-aprendido').innerHTML=h;
    var l='<strong>Actividad</strong>';
    if(alerta)l+='<span class="pill bad">Alerta de seguridad</span><span>'+alerta+' no coincide con lo que Laura hace normalmente. Chajá lo marca para que alguien lo revise.</span>';
    l+=log.length?log.map(function(x){return '<span'+(x[1]?' class="'+x[1]+'"':'')+'>'+x[0]+'</span>'}).join(''):'<span class="muted">Todavía no hay actividad.</span>';
    $('cj-log').innerHTML=l;
    var b=$('cj-auto');if(b)b.addEventListener('click',function(){auto=true;anotar('Rutina automatizada','ok');pintar()});
  }
  function clic(e){var a=e.target.getAttribute('data-a');if(a)hacer(a)}
  $('cj-hab').addEventListener('click',clic);$('cj-raro').addEventListener('click',clic);
  $('cj-reset').addEventListener('click',reset);
  reset();
})();

/* Xcambios: prueba limitada con datos simulados (sin dinero ni cotizaciones reales) */
(function(){
  function $(id){return document.getElementById(id)}
  if(!$('xc-ruta'))return;
  var LIM=3,COM=0.015;
  var R={'ARS-BOB':{de:'ARS',a:'BOB',tasa:0.0072,min:20000,max:10000000},
         'BOB-ARS':{de:'BOB',a:'ARS',tasa:135,min:150,max:70000},
         'ARS-USD':{de:'ARS',a:'USD',tasa:0.00068,min:20000,max:10000000}};
  var EST=['Creada','Pago recibido','Enviada','Completada'],ops=[],n=0;
  function f(v,m){return v.toLocaleString('es-AR',{minimumFractionDigits:m==='ARS'?0:2,maximumFractionDigits:m==='ARS'?0:2})+' '+m}
  function calc(){
    var r=R[$('xc-ruta').value],monto=parseFloat($('xc-monto').value);if(isNaN(monto))monto=0;
    var com=monto*COM,rec=(monto-com)*r.tasa,ok=monto>=r.min&&monto<=r.max;
    return {r:r,monto:monto,com:com,rec:rec,ok:ok};
  }
  function cot(){
    var c=calc();$('xc-mon').textContent=c.r.de;
    var h='<span class="pill warn">Tasa de ejemplo</span><strong class="big">Recibís '+f(Math.max(0,c.rec),c.r.a)+'</strong>'
      +'<div class="cj-row"><span>Tipo de cambio simulado</span><span>1 '+c.r.de+' = '+c.r.tasa.toLocaleString('es-AR',{maximumFractionDigits:5})+' '+c.r.a+'</span></div>'
      +'<div class="cj-row"><span>Comisión simulada (1,5 %)</span><span>'+f(c.com,c.r.de)+'</span></div>';
    if(!c.ok)h+='<span class="bad">El monto tiene que estar entre '+f(c.r.min,c.r.de)+' y '+f(c.r.max,c.r.de)+'.</span>';
    $('xc-cot').innerHTML=h;
    $('xc-crear').disabled=!c.ok||ops.length>=LIM;
  }
  function lista(){
    var hechas=ops.filter(function(o){return o.e===3}).length;
    $('xc-res').innerHTML='<strong>Tu prueba</strong><div class="cj-row"><span>Operaciones usadas</span><span>'+ops.length+' de '+LIM+'</span></div><div class="meter"><i style="width:'+(ops.length/LIM*100)+'%"></i></div><div class="cj-row"><span>Completadas</span><span>'+hechas+'</span></div>'
      +(ops.length>=LIM?'<span class="pill warn">Límite de la demo alcanzado</span><span>Para ver la plataforma completa, con tus monedas y tus límites, escribinos.</span><a class="chip on" style="text-decoration:none;align-self:flex-start" target="_blank" rel="noopener" href="https://wa.me/5491125079568?text='+encodeURIComponent('Hola, tecnoros. Probé la demo de Xcambios y quiero ver la plataforma completa.')+'">Pedir una prueba completa</a>':'');
    var h='<strong>Operaciones simuladas</strong>';
    if(!ops.length)h+='<span class="muted">Todavía no creaste ninguna. Cotizá y tocá "Crear operación simulada".</span>';
    ops.slice().reverse().forEach(function(o){
      h+='<div class="xc-op"><span><b>'+o.id+'</b> · '+f(o.monto,o.de)+' a '+f(o.rec,o.a)+'</span><span class="pill '+(o.e===3?'ok':'warn')+'">'+EST[o.e]+'</span>'
        +(o.e<3?'<button class="chip" type="button" data-op="'+o.id+'">Avanzar a "'+EST[o.e+1]+'"</button>':'')+'</div>';
    });
    $('xc-ops').innerHTML=h;
  }
  $('xc-ruta').addEventListener('change',function(){var r=R[$('xc-ruta').value];$('xc-monto').value=r.de==='BOB'?2000:250000;$('xc-msg').textContent='';cot()});
  $('xc-monto').addEventListener('input',function(){$('xc-msg').textContent='';cot()});
  $('xc-crear').addEventListener('click',function(){
    var c=calc();if(!c.ok||ops.length>=LIM)return;
    n++;ops.push({id:'XC-'+('000'+n).slice(-4),monto:c.monto,rec:c.rec,de:c.r.de,a:c.r.a,e:0});
    $('xc-msg').textContent='Operación '+ops[ops.length-1].id+' creada. Avanzá su estado para ver el seguimiento.';
    lista();cot();
  });
  $('xc-ops').addEventListener('click',function(e){var id=e.target.getAttribute('data-op');if(!id)return;ops.forEach(function(o){if(o.id===id&&o.e<3)o.e++});lista()});
  cot();lista();
})();

/* Portada: la palabra resaltada va cambiando */
(function(){
  var el=document.getElementById('rot');if(!el)return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var w=['el software','un chatbot','un robot','un sensor'],i=0;
  setInterval(function(){if(document.hidden)return;i=(i+1)%w.length;el.textContent=w[i]},2400);
})();

/* TecnoRos Agro: recorrido simulado de explorar, negociar, pedir traslado y seguir la operación */
(function(){
  function $(id){return document.getElementById(id)}
  var main=$('ag-main'),mesa=$('ag-mesa');if(!main)return;
  function usd(n){return 'USD '+Math.round(n).toLocaleString('es-AR')}
  var E=[
    {id:1,n:'Tractor de 180 HP',tipo:'Venta',anio:2019,uso:'3.200 horas',lugar:'Venado Tuerto, Santa Fe',cond:'Muy buen estado, service al día',precio:68000,peso:'7,2 t',dim:'5,1 × 2,5 × 3,0 m'},
    {id:2,n:'Cosechadora axial',tipo:'Venta',anio:2017,uso:'4.100 horas',lugar:'Marcos Juárez, Córdoba',cond:'Buen estado, con plataforma',precio:145000,peso:'16 t',dim:'9,0 × 3,5 × 3,9 m'},
    {id:3,n:'Sembradora de 16 surcos',tipo:'Alquiler',anio:2021,uso:'2 campañas',lugar:'Pergamino, Buenos Aires',cond:'Lista para la campaña',precio:1800,peso:'6,5 t',dim:'8,2 × 3,2 × 2,8 m'},
    {id:4,n:'Pulverizadora autopropulsada',tipo:'Alquiler',anio:2020,uso:'2.600 horas',lugar:'Rafaela, Santa Fe',cond:'Revisada, botalón de 28 m',precio:2500,peso:'9,8 t',dim:'7,4 × 3,3 × 3,7 m'},
    {id:5,n:'Tolva autodescargable de 28 t',tipo:'Venta',anio:2018,uso:'5 campañas',lugar:'Río Cuarto, Córdoba',cond:'Buen estado, cubiertas nuevas',precio:22000,peso:'5,4 t',dim:'7,8 × 3,0 × 3,4 m'}];
  var DEST=['Rosario, Santa Fe','Pehuajó, Buenos Aires','Villa María, Córdoba','Gualeguaychú, Entre Ríos'];
  var PASOS=['Explorar equipos','Negociar','Acuerdo cerrado','Traslado cotizado','En viaje','Entregado'];
  var s;
  function reset(){s={paso:0,filtro:'Todos',eq:null,contra:null,acuerdo:null,dest:0,flete:null,msg:''};pintar()}
  function unidad(e){return e.tipo==='Alquiler'?' por semana':''}
  function fletes(){var km=140+((s.eq.id*37+s.dest*83)%380),t=parseFloat(s.eq.peso.replace(',','.'));
    return [['Transporte Demo Norte',km*(2.1+t*0.05),2],['Carretones Demo Centro',km*(2.4+t*0.05),1],['Logística Demo Sur',km*(1.9+t*0.05),4]].map(function(x){return {n:x[0],p:x[1],d:x[2],km:km}})}
  function vistaMain(){
    var e=s.eq,h='';
    if(s.paso===0&&!e){
      h='<h3>Explorá los equipos</h3><div class="chips" id="ag-f">'+['Todos','Venta','Alquiler'].map(function(f){return '<button class="chip'+(s.filtro===f?' on':'')+'" type="button" data-f="'+f+'" aria-pressed="'+(s.filtro===f)+'">'+f+'</button>'}).join('')+'</div>';
      E.filter(function(x){return s.filtro==='Todos'||x.tipo===s.filtro}).forEach(function(x){
        h+='<div class="ag-item"><span><b>'+x.n+'</b><small>'+x.tipo+' · '+x.lugar+' · '+usd(x.precio)+unidad(x)+'</small></span><button class="chip" type="button" data-ver="'+x.id+'">Ver condiciones</button></div>'});
      return h;
    }
    if(s.paso<=1){
      h='<h3>'+e.n+'</h3><dl class="ag-dl"><dt>Operación</dt><dd>'+e.tipo+'</dd><dt>Año</dt><dd>'+e.anio+'</dd><dt>Uso</dt><dd>'+e.uso+'</dd><dt>Ubicación</dt><dd>'+e.lugar+'</dd><dt>Condición</dt><dd>'+e.cond+'</dd><dt>Precio pedido</dt><dd>'+usd(e.precio)+unidad(e)+'</dd></dl>'
        +'<label>Tu oferta, en dólares'+unidad(e)+'<input type="number" id="ag-of" min="1" max="9999999" step="100" value="'+(s.oferta||Math.round(e.precio*0.9))+'"></label>'
        +'<div class="cta"><button class="btn" type="button" data-act="ofertar">Enviar oferta</button><button class="btn alt" type="button" data-act="volver">Ver otros equipos</button></div>';
      if(s.contra)h+='<div class="out"><span class="pill warn">Contraoferta del vendedor</span><span>Te propone cerrar en <b>'+usd(s.contra)+unidad(e)+'</b>.</span><button class="chip on" type="button" data-act="aceptar">Aceptar la contraoferta</button></div>';
      if(s.msg)h+='<span class="bad">'+s.msg+'</span>';
      return h;
    }
    if(s.paso===2){
      h='<h3>Pedí el traslado</h3><p class="muted">Los datos del equipo ya están cargados. Solo elegí el destino.</p><dl class="ag-dl"><dt>Equipo</dt><dd>'+e.n+'</dd><dt>Peso</dt><dd>'+e.peso+'</dd><dt>Medidas</dt><dd>'+e.dim+'</dd><dt>Origen</dt><dd>'+e.lugar+'</dd></dl>'
        +'<label>Destino<select id="ag-dest">'+DEST.map(function(d,i){return '<option value="'+i+'"'+(i===s.dest?' selected':'')+'>'+d+'</option>'}).join('')+'</select></label><strong>Cotizaciones recibidas</strong>';
      fletes().forEach(function(f,i){h+='<div class="ag-item"><span><b>'+f.n+'</b><small>'+f.km+' km · llega en '+f.d+(f.d===1?' día':' días')+' · '+usd(f.p)+'</small></span><button class="chip" type="button" data-flete="'+i+'">Elegir</button></div>'});
      return h;
    }
    h='<h3>Tu operación está en marcha</h3><p class="muted">Desde la mesa de trabajo seguís cada paso hasta la entrega.</p>';
    if(s.paso<5)h+='<button class="btn" type="button" data-act="avanzar">'+(s.paso===3?'Simular la salida del camión':'Simular la entrega')+'</button>';
    else h+='<span class="pill ok">Equipo entregado</span><span>Así se cierra una operación completa. Si querés usar TecnoRos Agro cuando salga, pedí acceso anticipado.</span><a class="btn" target="_blank" rel="noopener" href="https://wa.me/5491125079568?text='+encodeURIComponent('Hola, tecnoros. Probé la demo de TecnoRos Agro y quiero acceso anticipado.')+'">Pedir acceso anticipado</a>';
    return h;
  }
  function vistaMesa(){
    var h='<strong>Mesa de trabajo</strong><ol class="ag-steps">'+PASOS.map(function(p,i){return '<li class="'+(i<s.paso?'hecho':i===s.paso?'ahora':'')+'">'+p+'</li>'}).join('')+'</ol>';
    if(s.eq)h+='<div class="cj-row"><span>Equipo</span><span>'+s.eq.n+'</span></div>';
    if(s.acuerdo)h+='<div class="cj-row"><span>Acuerdo</span><span>'+usd(s.acuerdo)+unidad(s.eq)+'</span></div>';
    if(s.flete)h+='<div class="cj-row"><span>Traslado</span><span>'+s.flete.n+', '+usd(s.flete.p)+'</span></div><div class="cj-row"><span>Destino</span><span>'+DEST[s.dest]+'</span></div>';
    if(!s.eq)h+='<span class="muted">Elegí un equipo para empezar.</span>';
    return h;
  }
  function pintar(){main.innerHTML=vistaMain();mesa.innerHTML=vistaMesa()}
  main.addEventListener('click',function(e){
    var t=e.target,f=t.getAttribute('data-f'),v=t.getAttribute('data-ver'),act=t.getAttribute('data-act'),fl=t.getAttribute('data-flete');
    if(f){s.filtro=f;pintar();return}
    if(v){s.eq=E.filter(function(x){return x.id===+v})[0];s.paso=1;s.contra=null;s.msg='';s.oferta=null;pintar();return}
    if(fl!==null){s.flete=fletes()[+fl];s.paso=3;pintar();return}
    if(act==='volver'){s.eq=null;s.paso=0;s.contra=null;s.msg='';pintar();return}
    if(act==='ofertar'){var o=parseFloat($('ag-of').value);s.msg='';s.oferta=isNaN(o)?null:o;
      if(isNaN(o)||o<=0){s.msg='Escribí un monto mayor que cero.';pintar();return}
      if(o>=s.eq.precio*0.93){s.acuerdo=Math.min(o,s.eq.precio);s.paso=2;s.contra=null}else{s.contra=Math.round((o+s.eq.precio)/2/100)*100}
      pintar();return}
    if(act==='aceptar'){s.acuerdo=s.contra;s.contra=null;s.paso=2;pintar();return}
    if(act==='avanzar'){if(s.paso<5)s.paso++;pintar()}
  });
  main.addEventListener('change',function(e){if(e.target.id==='ag-dest'){s.dest=+e.target.value;pintar()}});
  $('ag-reset').addEventListener('click',reset);
  reset();
})();
