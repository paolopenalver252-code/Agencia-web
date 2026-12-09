/**
 * Servicios de Potenaris: lo que se puede contratar de verdad.
 *
 * Regla comercial: aquí nunca se añaden precios, rangos ni cuotas.
 * La inversión se detalla en la propuesta por escrito de cada proyecto.
 */
export type Service = {
  id: string;
  n: string;
  name: string;
  /** Una línea: qué recibe la empresa. */
  claim: string;
  short: string;
  /** Qué necesidad resuelve. */
  need: string;
  forWhom: string;
  includes: string[];
  /** Cómo empezar con este servicio. */
  start: string;
};

export const SERVICES: Service[] = [
  {
    id: "diseno-desarrollo-web",
    n: "01",
    name: "Diseño y desarrollo web",
    claim: "Una web nueva, pensada para tu negocio y construida a medida.",
    short:
      "Ordenamos lo que ofreces, lo escribimos con claridad y lo convertimos en una web rápida, accesible y fácil de mantener.",
    need: "Tu empresa no tiene web, o la que tiene no explica qué haces, para quién y por qué elegirte. Quien te visita por primera vez se va sin entender cuál es el siguiente paso.",
    forWhom:
      "Empresas y profesionales que necesitan una web propia por primera vez o empiezan una nueva etapa: un servicio nuevo, una marca nueva, un público distinto.",
    includes: [
      "Arquitectura de contenidos y estructura de páginas",
      "Redacción de los textos principales",
      "Diseño a medida para ordenador y móvil",
      "Desarrollo con tecnología actual",
      "Formularios y llamadas a la acción conectados",
      "SEO técnico de base y metadatos",
      "Publicación con dominio, analítica y accesos",
    ],
    start: "Nos cuentas qué ofreces y a quién. Con eso preparamos una propuesta por escrito con alcance, plazos e inversión.",
  },
  {
    id: "rediseno-web",
    n: "02",
    name: "Rediseño web",
    claim: "Tu web actual, a la altura de lo que hoy ofrece tu empresa.",
    short:
      "Revisamos lo que tienes, conservamos lo que funciona y rehacemos lo que frena: estructura, mensajes, diseño y rendimiento.",
    need: "La empresa ha crecido y la web no. Se ve antigua, carga lento en el móvil, mezcla servicios que ya no ofreces o no deja claro cómo contactar.",
    forWhom:
      "Empresas con una web que se ha quedado atrás respecto a su servicio, su marca o la forma en que hoy les buscan sus clientes.",
    includes: [
      "Análisis de la web actual: contenido, estructura y rendimiento",
      "Nueva arquitectura y mensajes principales",
      "Diseño renovado coherente con tu marca",
      "Migración del contenido que se conserva",
      "Redirecciones para no perder las direcciones existentes",
      "Revisión de velocidad, accesibilidad y SEO técnico",
    ],
    start: "Nos envías la dirección de tu web actual. La revisamos antes de hablar para que la conversación sea concreta.",
  },
  {
    id: "soluciones-complementarias",
    n: "03",
    name: "Soluciones complementarias",
    claim: "Lo que rodea a la web y facilita que el cliente dé el paso.",
    short:
      "Presencia en Google, reservas, formularios y respuestas automáticas, conectados con tu web y con las herramientas que ya usas.",
    need: "El interés llega, pero se pierde por el camino: una ficha de Google incompleta, un formulario que nadie revisa, citas que se gestionan a mano o mensajes que se responden tarde.",
    forWhom:
      "Empresas que ya tienen web, o que la están haciendo con nosotros, y quieren ordenar cómo las encuentran y cómo gestionan cada solicitud.",
    includes: [
      "Perfil de Empresa en Google completo y coherente",
      "Integración de reservas online o agenda",
      "Formularios con respuesta automática",
      "Conexión con WhatsApp y email",
      "Registro ordenado de solicitudes",
    ],
    start: "Cuéntanos qué parte del proceso te cuesta más. Proponemos solo lo que encaja con tu forma de trabajar.",
  },
];

export const FAQ = [
  {
    q: "¿Cuánto cuesta un proyecto?",
    a: "Depende del alcance: no es lo mismo una web de pocas páginas que un rediseño con migración de contenido y reservas integradas. Por eso no publicamos tarifas. Tras una primera conversación recibes una propuesta por escrito con el alcance, los plazos y la inversión, y decides con toda la información.",
  },
  {
    q: "¿Cuánto tiempo lleva?",
    a: "Depende del alcance y de la rapidez de las revisiones. El calendario se fija en la propuesta, con fases y fechas de revisión, para que sepas en todo momento en qué punto está el proyecto.",
  },
  {
    q: "¿Qué tengo que aportar?",
    a: "Una conversación sobre tu empresa, el material que ya tengas (logotipo, fotos, textos) y revisiones en los momentos acordados. Si faltan textos, los redactamos contigo.",
  },
  {
    q: "¿Puedo ver el diseño antes del desarrollo?",
    a: "Sí. Diseñamos las páginas principales y las revisas antes de empezar a construir. El desarrollo parte del diseño aprobado.",
  },
  {
    q: "¿La web será mía?",
    a: "Sí. Al completar el proyecto y su pago, la web, su contenido y los accesos son tuyos. Te explicamos cómo funciona todo y dónde está cada acceso.",
  },
  {
    q: "¿Garantizáis más clientes o primeras posiciones en Google?",
    a: "No. Nadie puede garantizarlo con honestidad. Lo que sí hacemos es eliminar los obstáculos que hoy impiden que te encuentren, te entiendan y te contacten, y explicarte cada decisión.",
  },
  {
    q: "Ya uso una herramienta de reservas. ¿Tengo que cambiarla?",
    a: "No necesariamente. Si te funciona, lo normal es integrarla en la web en lugar de sustituirla.",
  },
  {
    q: "¿Trabajáis con empresas de cualquier ciudad?",
    a: "Sí. Trabajamos en remoto con empresas de toda España, con videollamadas y comunicación directa durante todo el proyecto.",
  },
] as const;
