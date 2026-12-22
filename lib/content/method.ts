/**
 * Método de trabajo: lo que ocurre desde que una empresa escribe hasta que
 * su web está publicada. Cada paso dice qué hacemos, qué recibes y qué
 * necesitamos de ti; los que llevan `approval` no avanzan sin tu visto bueno.
 */
export type Step = {
  n: string;
  name: string;
  text: string;
  receive: string;
  you: string;
  approval?: boolean;
};

export const STEPS: Step[] = [
  {
    n: "01",
    name: "Análisis",
    text: "Hablamos de tu empresa, de tus clientes y de lo que tiene que conseguir la web. Si ya tienes una, la revisamos antes para que la conversación sea concreta.",
    receive: "Una lectura clara de qué necesitas y qué no.",
    you: "Una conversación y los enlaces a lo que ya tengas.",
  },
  {
    n: "02",
    name: "Propuesta",
    text: "Te enviamos por escrito el alcance del proyecto, las páginas y funciones incluidas, el calendario por fases y la inversión.",
    receive: "Propuesta con alcance, plazos e inversión.",
    you: "Revisarla y aprobarla, o pedir los ajustes que necesites.",
    approval: true,
  },
  {
    n: "03",
    name: "Diseño",
    text: "Definimos la estructura y diseñamos las páginas principales, en ordenador y en móvil, antes de escribir una línea de código.",
    receive: "Diseños navegables para revisar.",
    you: "Revisiones en las fechas acordadas y el material necesario: logotipo, fotos, datos.",
    approval: true,
  },
  {
    n: "04",
    name: "Desarrollo",
    text: "Construimos exactamente lo aprobado, con tecnología actual: rápida, accesible y fácil de mantener. Puedes ver el avance en una versión de prueba.",
    receive: "Acceso a una versión de prueba durante el desarrollo.",
    you: "Nada más que estar disponible para dudas puntuales.",
  },
  {
    n: "05",
    name: "Revisión",
    text: "Probamos la web en distintos dispositivos y navegadores, revisamos formularios, velocidad, accesibilidad y SEO técnico, y aplicamos tus últimos ajustes.",
    receive: "La web completa, verificada y lista para publicar.",
    you: "La aprobación final.",
    approval: true,
  },
  {
    n: "06",
    name: "Entrega",
    text: "Publicamos la web con todo conectado: dominio, formularios, analítica y ficha de Google si forma parte del proyecto. Te explicamos cómo funciona.",
    receive: "La web publicada y todos los accesos.",
    you: "Contarnos cualquier duda que surja al empezar a usarla.",
  },
];

export const AFTER_LAUNCH =
  "Si lo necesitas, seguimos después: revisamos cómo se usa la web, ajustamos lo que no funciona y añadimos lo que el negocio vaya pidiendo. Es opcional y se acuerda aparte.";

/**
 * Compromisos verificables: cómo trabajamos, no cifras. `proof` completa la
 * frase «Lo compruebas…»: dónde o cuándo puede comprobarlo el cliente; sale de
 * los propios pasos del método, no añade promesas. `photo` elige la fotografía de
 * la portada (components/home/reasons.tsx).
 */
export const REASONS = [
  {
    photo: "propuesta",
    title: "Propuesta cerrada antes de empezar",
    text: "Sabes qué incluye el proyecto, cuándo se entrega cada fase y cuál es la inversión antes de comprometerte a nada.",
    proof: "en la propuesta por escrito",
  },
  {
    photo: "trato",
    title: "Hablas con quien hace el trabajo",
    text: "Sin intermediarios ni cuentas que cambian de manos. Quien diseña y desarrolla tu web es quien responde a tus mensajes.",
    proof: "desde la primera conversación",
  },
  {
    photo: "diseno",
    title: "Diseño a medida, sin plantillas",
    text: "Cada web parte de tu empresa y de tus clientes. No adaptamos tu marca a un tema comprado.",
    proof: "en los diseños que revisas",
  },
  {
    photo: "tecnologia",
    title: "Tecnología actual",
    text: "Webs rápidas, accesibles y fáciles de mantener, construidas con las mismas herramientas que esta web.",
    proof: "navegando por esta web",
  },
  {
    photo: "propiedad",
    title: "Tu web es tuya",
    text: "Al completar el proyecto y su pago, la web, el contenido, el dominio y los accesos son tuyos.",
    proof: "en la entrega, con todos los accesos",
  },
  {
    photo: "promesas",
    title: "Promesas que se pueden cumplir",
    text: "No garantizamos posiciones en Google ni un número de clientes. Nos comprometemos con un trabajo bien hecho y bien explicado.",
    proof: "en lo que promete la propuesta",
  },
] as const;
