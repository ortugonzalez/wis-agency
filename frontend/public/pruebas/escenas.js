// Las piezas son ilustraciones de los procesos, con rótulos del portfolio.
const lines = '<i class="lines"></i>';
const bars = '<i class="bars"></i>';
const repeat = (count, draw) => Array.from({length:count},(_,i)=>draw(i)).join('');
const card = (client, title, footer, extra='') => '<article class="paper '+extra+'"><small>'+client+'</small><b>'+title+'</b>'+lines+'<em>'+footer+'</em></article>';
const label = (text, style='') => '<span class="label '+style+'">'+text+'</span>';
const cards = [
  card('Administración Bruno','Extracto<br>bancario','Movimientos del día'),
  card('Hotel Bristol','Correo para<br>revisión','CRM de ventas'),
  card('IMEPHO','Documento<br>digitalizado','Datos para revisión')
];
const make = (id,title,layout,surface,caption,art)=>({id,title,layout,surface,caption,art});
const aperturas = [
  make('abanico','Abanico','marfil','#d0be99','Tres proyectos se abren sobre la mesa.',cards.join('')+'<i class="pin"></i>'),
  make('barrido','Mesa de luz','noche','#192b27','IMEPHO · Del archivo a los datos para revisión.',
    card('IMEPHO','Archivo<br>original','Digitalización')+'<section class="fields">'+label('Campos extraídos')+['Documento','Fecha','Referencia'].map(s=>'<p>↳ '+s+'</p>').join('')+'</section><i class="beam"></i>'),
  make('plano','Plano desplegable','reverso','#cbcfc4','Movimientos Indumec · De la presentación comercial al sistema de gestión.',
    '<div class="fold">'+['Landing','Consulta','Gestión'].map((s,i)=>'<section><small>Movimientos Indumec</small><i class="plan-icon icon-'+i+'"></i><b>'+s+'</b></section>').join('')+'</div>'),
  make('imprenta','Imprenta','marfil','#cab18b','Administración Bruno · El reporte diario sale de la impresora.',
    '<div class="printer"><div class="slot"></div><small>Administración Bruno</small></div><div class="receipt"><small>REPORTE DIARIO</small><b>Movimientos<br>bancarios</b>'+lines+bars+'</div>'),
  make('agenda','Agenda de ventas','reverso','#a9bcb7','Hotel Bristol · La agenda se actualiza cada día.',
    '<div class="calendar"><div class="rings">●　　　　 ●</div>'+['Datos nuevos','Congresos','Seguimiento'].map((s,i)=>'<div class="leaf l'+i+'"><small>Hotel Bristol / Agenda comercial</small><b>'+s+'</b><i class="days"></i></div>').join('')+'</div>'),
  make('cajon','Fichero','noche','#59483c','Administración Pacífico · Un fichero reúne conversaciones, tareas y próximos pasos.',
    '<div class="drawer">'+['Conversaciones','Clientes','Tareas'].map((s,i)=>'<div class="file f'+i+'"><small>'+s+'</small><b>Administración<br>Pacífico</b>'+lines+'</div>').join('')+'<div class="front">'+label('CRM interno')+'</div></div>'),
  make('sobre','Correspondencia','marfil','#d6c9b3','Hotel Bristol · El borrador queda listo para la decisión del equipo.',
    '<div class="envelope"><div class="letter"><small>Hotel Bristol</small><b>Correo para<br>revisión</b>'+lines+'</div><div class="pocket"></div><span>CRM de ventas</span></div>'),
  make('lente','Lupa de lectura','reverso','#b5c4b4','IMEPHO · Una lente recorre el documento y destaca los campos.',
    '<div class="folio">'+label('IMEPHO / Digitalización')+'<b>Registro documental</b>'+['Referencia','Fecha','Detalle','Revisión'].map(s=>'<p>'+s+'<i></i></p>').join('')+'</div><div class="lens"><span>Datos</span></div>'),
  make('contactos','Hoja de contactos','noche','#212321','Un recorrido por las marcas y los proyectos de WIS.',
    '<div class="film">'+Array.from({length:2},()=>[['bristol.png','CRM de ventas'],['imepho.webp','Digitalización'],['qualityhard.png','Asistente interno']].map(([logo,title])=>'<div class="still"><img src="/cases/'+logo+'" alt=""><b>'+title+'</b></div>').join('')).join('')+'</div>'),
  make('sello','El visto bueno','reverso','#d0bcac','Hotel Bristol · El equipo conserva la decisión de envío.',
    '<div class="proof">'+label('Hotel Bristol')+'<b>Propuesta<br>de correo</b>'+lines+'<strong>REVISADO</strong></div><div class="stamp"><i></i><b></b></div>'),
  make('telar','Trama de pedidos','marfil','#ccbf9e','Metzeler Joyas · Dos canales de venta se reúnen en un circuito.',
    '<div class="weave">'+repeat(8,i=>'<i style="--i:'+i+'"></i>')+'</div><div class="ribbons"><b>Mercado Libre</b><b>Tiendanube</b></div>'+label('Pedidos · Metzeler Joyas','woven')),
  make('rueda','Rueda de operaciones','noche','#24302b','DUGAS · Del primer mensaje al pedido listo para el equipo.',
    '<div class="dial">'+repeat(48,i=>'<i style="--i:'+i+'"></i>')+'<div class="needle"></div></div><div class="dial-copy"><small>DUGAS</small>'+['Consulta','Datos','Pedido'].map((s,i)=>'<b style="--i:'+i+'">'+s+'</b>').join('')+'</div>'),
  make('persiana','Doble exposición','marfil','#bab4a5','IMEPHO · El documento y su lectura estructurada comparten la misma lámina.',
    '<div class="exposure">'+card('IMEPHO','Archivo<br>recibido','Documento original')+'<div class="reveal">'+card('IMEPHO','Datos<br>extraídos','Revisión del equipo')+'</div></div>'),
  make('mapa','Mapa de recorrido','reverso','#cad1bc','QUALITYHARD · Una consulta interna recorre las etapas de atención.',
    '<div class="route">'+label('QUALITYHARD / Soporte interno')+'<div class="track"><i></i></div>'+['Consulta','Orientación','Derivación'].map((s,i)=>'<div class="stop stop'+i+'"><i></i><b>'+s+'</b></div>').join('')+'</div>'),
  make('libro','Libro de proyectos','noche','#564c3c','Un libro abierto recorre tres proyectos de WIS.',
    '<div class="book"><div class="book-left"><small>Work in Silence</small><b>Casos<br>WIS</b></div><div class="book-right">'+cards[0]+'</div>'+[cards[2],cards[1]].map((s,i)=>'<div class="turn turn'+i+'">'+s+'</div>').join('')+'</div>')
];
