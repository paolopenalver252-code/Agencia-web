/**
 * Proyectos conceptuales. Marcas ficticias creadas para mostrar cómo
 * abordaríamos cada tipo de negocio. No son clientes reales: no se les
 * añaden resultados, testimonios ni métricas. Si algún día hay proyectos
 * de clientes, irán con `kind: "cliente"` y se rotularán como tales.
 */
export type ProjectTheme = {
  /** Fondo principal de la maqueta */
  bg: string;
  /** Superficie secundaria */
  surface: string;
  /** Texto principal */
  ink: string;
  /** Texto secundario */
  muted: string;
  /** Color de acción de la marca ficticia */
  accent: string;
  /** Texto sobre el color de acción */
  onAccent: string;
  /** Estilo tipográfico de la marca ficticia */
  type: "sans" | "serif";
};

export type Project = {
  slug: string;
  kind: "concepto";
  sector: string;
  brand: string;
  summary: string;
  /** Qué tenía que conseguir la web. */
  objective: string;
  context: string;
  problem: string;
  decisions: string[];
  solution: string;
  deliverables: string[];
  theme: ProjectTheme;
  mock: {
    nav: string[];
    eyebrow: string;
    headline: string;
    sub: string;
    cta: string;
    chips: string[];
  };
};

export const CONCEPT_NOTE =
  "Proyectos conceptuales con marcas ficticias: muestran cómo abordaríamos cada tipo de empresa. No son clientes reales y no tienen resultados que mostrar.";

export const RESULT_NOTE = "Proyecto conceptual: no hay resultados de cliente que mostrar.";

export const PROJECTS: Project[] = [
  {
    slug: "fisioterapia",
    kind: "concepto",
    sector: "Fisioterapia",
    brand: "Kinea Fisioterapia",
    summary: "Una web organizada por lo que le pasa al paciente, no por las técnicas del centro.",
    objective: "Que un paciente nuevo encuentre su problema, sepa quién le atenderá y reserve sin tener que llamar.",
    context:
      "Centro de fisioterapia con varios profesionales y especialidades: deportiva, suelo pélvico y neurológica. Buena reputación entre sus pacientes habituales, pero una web que enumera técnicas que un paciente nuevo no conoce.",
    problem:
      "Alguien con dolor lumbar no busca «terapia manual» ni «punción seca». Quiere saber si allí pueden ayudarle, quién le atenderá y cuándo puede ir. La web le obligaba a traducir su problema a la jerga del centro.",
    decisions: [
      "Entrada por síntomas y situaciones —dolor de espalda, lesión deportiva, postparto— en lugar de por técnicas.",
      "Una ficha por fisioterapeuta, con su formación y su enfoque, para que el paciente sepa a quién va a ver.",
      "Reserva visible en cada página y una primera visita explicada paso a paso.",
      "Verde salvia y tipografía amplia: calma y claridad, lejos de la estética hospitalaria.",
    ],
    solution:
      "Inicio con acceso por necesidad, páginas por especialidad, perfiles del equipo y un recorrido de reserva en tres pasos conectado a la agenda del centro.",
    deliverables: ["Arquitectura por síntomas", "Diseño web", "Perfiles del equipo", "Reserva en tres pasos"],
    theme: {
      bg: "#eef1ec",
      surface: "#dfe6dd",
      ink: "#1d2a24",
      muted: "#56655d",
      accent: "#2f5a46",
      onAccent: "#f3f6f2",
      type: "sans",
    },
    mock: {
      nav: ["Qué te pasa", "Equipo", "Primera visita"],
      eyebrow: "Fisioterapia · Equipo de 4 especialistas",
      headline: "Cuéntanos qué te duele. Nosotros sabemos por dónde empezar.",
      sub: "Dolor de espalda, lesiones deportivas, suelo pélvico.",
      cta: "Reservar primera visita",
      chips: ["Dolor de espalda", "Lesión deportiva", "Postparto"],
    },
  },
  {
    slug: "estetica",
    kind: "concepto",
    sector: "Clínica de estética",
    brand: "Alba Estudio Estético",
    summary: "De un escaparate en Instagram a una consulta que inspira confianza antes de la primera visita.",
    objective: "Sustituir los mensajes directos dispersos por una valoración previa ordenada, con la información que la clienta necesita para decidir.",
    context:
      "Clínica de estética que capta casi todos sus clientes a través de Instagram. Un contenido visual cuidado, pero ninguna web propia donde explicar sus tratamientos con detalle.",
    problem:
      "Las redes sirven para descubrir, no para decidir. Antes de un tratamiento facial, la gente quiere entender en qué consiste, qué puede esperar y quién lo realiza. Sin una web propia, esas preguntas acababan en mensajes directos a cualquier hora.",
    decisions: [
      "Una página por tratamiento, con proceso, duración, cuidados posteriores y expectativas realistas.",
      "Una valoración previa como paso principal, en lugar de reservar tratamientos a ciegas.",
      "Dirección de arte editorial: luz natural, tonos arena y mucho espacio en blanco.",
      "Respuestas a las preguntas frecuentes antes de que lleguen por mensaje.",
    ],
    solution:
      "Web editorial con fichas de tratamiento, formulario de valoración y una respuesta automática por WhatsApp con la información para la primera visita.",
    deliverables: ["Dirección de arte", "Fichas de tratamiento", "Valoración previa", "Respuesta automática"],
    theme: {
      bg: "#f5efe8",
      surface: "#eadfd3",
      ink: "#2b211c",
      muted: "#6e5f55",
      accent: "#8a5a44",
      onAccent: "#fbf6f1",
      type: "serif",
    },
    mock: {
      nav: ["Tratamientos", "Valoración", "Estudio"],
      eyebrow: "Medicina estética y cuidado facial",
      headline: "Antes de cualquier tratamiento, una conversación.",
      sub: "Valoramos tu piel y te explicamos cada opción con calma.",
      cta: "Pedir valoración",
      chips: ["Facial", "Corporal", "Cuidados"],
    },
  },
  {
    slug: "osteopatia",
    kind: "concepto",
    sector: "Osteopatía",
    brand: "Raíz Osteopatía",
    summary: "Una presencia sencilla y sólida para un profesional que vive de las recomendaciones.",
    objective: "Que quien llega recomendado encuentre una presencia sólida y pueda reservar en un solo paso.",
    context:
      "Osteópata independiente con consulta propia y una agenda que depende casi por completo del boca a boca. Sin web y con una ficha de Google a medio completar.",
    problem:
      "Cuando alguien recibe una recomendación, lo primero que hace es buscar el nombre. Si no encuentra nada, o encuentra una ficha vacía, la recomendación pierde fuerza justo en el momento decisivo.",
    decisions: [
      "Una sola página centrada en la persona: formación, enfoque y cómo es una primera sesión.",
      "Ficha de Google completa y coherente con la web: horarios, servicios, fotos y ubicación.",
      "Contacto directo por WhatsApp, el canal que el profesional ya utiliza con sus pacientes.",
      "Tonos tierra y una tipografía serena, a juego con el carácter de la consulta.",
    ],
    solution:
      "Web de una página, ficha de Google optimizada y un enlace de reserva directa para compartir con quien llega recomendado.",
    deliverables: ["Web de una página", "Ficha de Google", "Contacto por WhatsApp", "Enlace de reserva"],
    theme: {
      bg: "#2a1f1a",
      surface: "#3a2b24",
      ink: "#f2e9e1",
      muted: "#c3b2a5",
      accent: "#d08b62",
      onAccent: "#24170f",
      type: "serif",
    },
    mock: {
      nav: ["Enfoque", "Primera sesión", "Contacto"],
      eyebrow: "Osteopatía · Consulta privada",
      headline: "Escuchar al cuerpo, sin prisas.",
      sub: "Sesiones individuales de una hora.",
      cta: "Escribir por WhatsApp",
      chips: ["Espalda", "Cervicales", "Embarazo"],
    },
  },
  {
    slug: "asesoria",
    kind: "concepto",
    sector: "Asesoría fiscal y laboral",
    brand: "Tessera Asesores",
    summary: "Servicios explicados por tipo de cliente, para que cada empresa sepa qué necesita y cómo empezar.",
    objective: "Que un autónomo o una pyme entienda en pocos minutos qué servicio le corresponde y pida una primera consulta con la información justa.",
    context:
      "Asesoría con una cartera de autónomos y pymes, y una web antigua que enumera servicios genéricos —fiscal, laboral, contable— sin explicar para quién es cada uno ni qué incluye.",
    problem:
      "Quien busca asesoría suele comparar varias en una tarde. Si no entiende qué incluye cada servicio, qué tendrá que aportar y cómo se empieza, llama a la siguiente o se queda con la que mejor se explica.",
    decisions: [
      "Entrada por perfil de cliente —autónomo, pyme, empresa de nueva creación— en lugar de por áreas internas del despacho.",
      "Una página por servicio con qué incluye, qué documentos preparar y cómo es el primer mes.",
      "Un formulario de primera consulta que pide solo lo imprescindible y llega ordenado al despacho.",
      "Azul petróleo y una tipografía sobria: rigor sin frialdad.",
    ],
    solution:
      "Web por perfiles de cliente, fichas de servicio con su documentación y un formulario de primera consulta conectado al correo del despacho.",
    deliverables: ["Arquitectura por perfiles", "Diseño web", "Fichas de servicio", "Formulario de primera consulta"],
    theme: {
      bg: "#f3f5f7",
      surface: "#e3e9ee",
      ink: "#14232e",
      muted: "#566673",
      accent: "#0f5257",
      onAccent: "#f1f7f7",
      type: "sans",
    },
    mock: {
      nav: ["Autónomos", "Pymes", "Crear empresa"],
      eyebrow: "Asesoría fiscal, laboral y contable",
      headline: "Tus impuestos y tus nóminas, en orden y explicados.",
      sub: "Para autónomos y pymes que quieren saber en qué punto están.",
      cta: "Pedir primera consulta",
      chips: ["Autónomos", "Pymes", "Nueva empresa"],
    },
  },
];
