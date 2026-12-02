export const answers = {
  'agentes-ia-para-atencion': [
    ['¿Qué puede atender el asistente por WhatsApp?', 'Puede recibir un pedido, pedir los datos que faltan y dejar la conversación lista para el equipo. En DUGAS ese trabajo empieza en el canal público. En QUALITYHARD el asistente responde consultas técnicas dentro de los grupos internos.'],
    ['¿Cuándo interviene una persona?', 'En la auditoría acordamos qué consultas tienen respuesta documentada y cuáles necesitan criterio técnico o comercial. Para estas últimas definimos a quién derivarlas y qué información debe acompañarlas.'],
  ],
  'automatizacion-comercial': [
    ['¿Cómo se recupera una oportunidad comercial?', 'El punto de partida es un registro con el contacto, su historial y el próximo paso. En Hotel Bristol el CRM incorpora datos diarios, reconoce oportunidades de recompra y prepara un correo para revisión.'],
    ['¿Quién decide qué correo se envía?', 'En el CRM de Bristol el equipo revisa la propuesta preparada por la IA y decide si corresponde enviarla. Esa decisión forma parte del circuito de ventas.'],
  ],
  'automatizacion-de-procesos': [
    ['¿Por qué proceso conviene empezar?', 'Buscamos una tarea frecuente con una entrada reconocible y un resultado que el equipo pueda comprobar. Medimos cuánto lleva hoy y revisamos qué excepciones requieren intervención.'],
    ['¿Cómo se comprueba el resultado?', 'Se compara una muestra del trabajo manual con la salida del sistema. En digitalización se revisan los campos extraídos del documento. En los extractos de consorcios, el equipo recibe el reporte diario y revisa los movimientos que requieren atención.'],
  ],
  'integracion-de-sistemas': [
    ['¿Qué herramientas se pueden conectar?', 'Depende de qué datos expone cada herramienta y de los permisos de la empresa. En Metzeler Joyas el proyecto reunió pedidos de Mercado Libre y Tiendanube, junto con información interna de ingresos y gastos.'],
    ['¿Qué se define durante la auditoría?', 'Para cada dato identificamos dónde se origina, quién puede modificarlo y qué sistema debe recibirlo. Con ese recorrido definido, probamos la integración con ejemplos de la operación.'],
  ],
} as const;
