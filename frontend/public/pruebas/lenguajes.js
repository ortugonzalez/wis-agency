const elements=(count,tag='i')=>Array.from({length:count},(_,i)=>'<'+tag+' style="--i:'+i+'"></'+tag+'>').join('');
const visualDirections=[
  ['aurora','Aurora líquida','<div class="silk">'+elements(3)+'</div>'],
  ['manifiesto','Manifiesto tipográfico','<div class="type-band"><div>WIS　/　WIS　/　WIS　/　WIS　/　</div></div>'],
  ['cine','Cine panorámico','<video muted playsinline loop preload="metadata" poster="/og-image.png"><source src="/wis-loop.mp4" type="video/mp4"></video><div class="film-mask"></div>'],
  ['movil','Móvil escultórico','<div class="mobile-art"><div class="rod"><i></i><b></b><span></span></div><div class="rod lower"><i></i><b></b><span></span></div></div>'],
  ['frecuencia','Frecuencia sonora','<canvas></canvas>'],
  ['bauhaus','Bauhaus en movimiento','<div class="blocks"><i></i><b></b><em></em><span></span></div>'],
  ['relieve','Relieve topográfico','<canvas></canvas>'],
  ['prisma','Óptica de vidrio','<div class="prism"><i></i><i></i><i></i></div>'],
  ['dialogo','Interfaz conversacional','<div class="conversation"><small>DUGAS · Recepción de pedidos</small><div>Solicitud de pedido</div><div>Datos del pedido</div><div>Listo para el equipo <b>✓</b></div></div>'],
  ['eclipse','Eclipse orbital','<div class="corona"><i></i></div>'],
  ['danza','Coreografía de puntos','<canvas></canvas>'],
  ['escenario','Escenario teatral','<div class="curtains"><i></i><i></i></div>'],
  ['arquitectura','Arquitectura modular','<div class="towers">'+elements(7)+'</div>'],
  ['tinta','Tinta gestual','<canvas></canvas>'],
  ['cromia','Cartel cromático','<div class="poster"><i></i><b></b><span></span></div>']
];
const stages=[
 ['Auditoría','Auditoría operativa','Relevamos cómo entra la información, quién decide y dónde se acumula trabajo.'],
 ['Factibilidad','Análisis de factibilidad','Evaluamos qué se puede automatizar con los datos disponibles y qué decisiones conserva el equipo.'],
 ['Prototipo','Diseño y prototipo','Probamos el recorrido con un ejemplo de la operación y acordamos el alcance.'],
 ['Implementación','Implementación y evolución','Ponemos el sistema en marcha, capacitamos al equipo y revisamos cómo funciona en el uso diario.']
];
