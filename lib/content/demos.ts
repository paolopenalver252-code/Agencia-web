/**
 * Demos y propuestas que Potenaris ha desarrollado. Cada `url` se ha comprobado
 * contra el repositorio del proyecto y los textos salen de su documentación.
 * Las que aún no están publicadas no llevan `url`: su ficha lo dice y no
 * enlaza a ninguna parte (sus capturas salen de la copia local del proyecto). No añadir resultados, testimonios ni precios, ni presentar estas
 * marcas como clientes sin confirmarlo: varias son propuestas no oficiales.
 */
export type Demo = {
  slug: string;
  name: string;
  /** Qué es, tal como consta en el proyecto. */
  kind: string;
  sector: string;
  summary: string;
  /** Qué tenía que conseguir la web. */
  objective: string;
  deliverables: string[];
  /** Web publicada. Sin ella, la demo aún no está en internet. */
  url?: string;
  /** Captura del hero (scripts/capture-demos.mjs). */
  image: string;
  alt: string;
};

export const DEMOS_NOTE =
  "Demos y propuestas que hemos diseñado y desarrollado; las ya publicadas puedes verlas en vivo. Algunas son propuestas de rediseño y no sustituyen a la web oficial de cada marca.";

export const DEMOS: Demo[] = [
  {
    slug: "tu-belleza-holistica",
    name: "Tu Belleza Holística",
    kind: "Propuesta de rediseño",
    sector: "Spa privado y bienestar · Palma",
    summary: "Un centro de bienestar y spa privado en Palma: masajes, jacuzzi y sauna en un centro que se cierra para cada cita.",
    objective: "Que quien busca spa privado o masajes en Palma encuentre cada tratamiento en su propia página y reserve por WhatsApp con el mensaje ya escrito.",
    deliverables: ["Una página por tratamiento", "Reserva por WhatsApp", "Vales regalo", "Versión en inglés"],
    image: "/images/trabajos/tu-belleza-holistica.webp",
    alt: "Hero de la web de Tu Belleza Holística: el nombre en grandes letras y «Un refugio verde, solo para usted.» sobre una rama en flor.",
  },

  {
    slug: "atom-sport",
    name: "Atom Sport",
    kind: "Propuesta de rediseño",
    sector: "Gimnasio · Inca",
    summary: "Tres verbos para las tres familias de su oferta: fuerza, combate y cuerpo y mente.",
    objective: "Que una sola página conteste, por orden, lo que pregunta quien busca gimnasio y le lleve al alta y a las reservas que ya existen.",
    deliverables: ["Explorador de actividades", "Horario con filtros", "Alta en cuatro pasos", "Contacto por WhatsApp"],
    url: "https://atomsport.vercel.app/",
    image: "/images/trabajos/atom-sport.webp",
    alt: "Hero de la web de Atom Sport: «Levanta. Golpea. Respira.» en grandes letras sobre una fotografía oscura.",
  },
  {
    slug: "dosban-motor",
    name: "Talleres Dosban Motor",
    kind: "Demo",
    sector: "Taller mecánico · Ponferrada",
    summary: "Un taller de mecánica general en Ponferrada, presentado con la cercanía y la profesionalidad con que trabaja.",
    objective: "Que quien necesita reparar o revisar su coche en Ponferrada vea qué hace el taller y le llame o le escriba por WhatsApp sin rodeos.",
    deliverables: ["Landing corporativa", "Servicios del taller", "Reseñas de Google", "Contacto por WhatsApp"],
    url: "https://dosbanmotor.vercel.app/",
    image: "/images/trabajos/dosban-motor.webp",
    alt: "Hero de la web de Talleres Dosban Motor: «Tu coche. En buenas manos.» sobre una fotografía de un taller.",
  },
  {
    slug: "sensauto-motor",
    name: "Sensauto Motor",
    kind: "Demo",
    sector: "Coches de ocasión · Jerez de la Frontera",
    summary: "Coches de ocasión procedentes de renting y flotas de empresa, revisados y con garantía, con entrega en toda España.",
    objective: "Que quien busca coche de ocasión filtre el stock, vea la ficha completa de cada vehículo y envíe su consulta por WhatsApp ya preparada.",
    deliverables: ["Inventario con filtros", "Ficha con galería", "Cómo comprar en cuatro pasos", "Formulario a WhatsApp"],
    image: "/images/trabajos/sensauto-motor.webp",
    alt: "Hero de la web de Sensauto Motor: «La sensación de estrenar» sobre la fotografía de un coche en una carretera de montaña.",
  },

  {
    slug: "pisos-y-casas",
    name: "Pisos y Casas",
    kind: "Demo de rediseño",
    sector: "Inmobiliaria · Soria",
    summary: "Pisos, casas, fincas y oficinas en venta y alquiler en Soria capital y provincia, con el buscador a la vista desde la entrada.",
    objective: "Que quien busca vivienda en Soria encuentre inmuebles con filtros desde la portada y que quien quiere vender sepa cómo empezar.",
    deliverables: ["Buscador con filtros", "Ficha de inmueble", "Página para vender", "Servicios y contacto"],
    image: "/images/trabajos/pisos-y-casas.webp",
    alt: "Hero de la web de Pisos y Casas: «Tu casa en Soria empieza aquí» sobre una vista de la sierra, con el buscador de inmuebles.",
  },

  {
    slug: "amar-estudio-pilates",
    name: "Amar Estudio Pilates",
    kind: "Propuesta de rediseño",
    sector: "Estudio de pilates · Castellón de la Plana",
    summary: "Pilates con máquinas en clases de 45 minutos y grupos de siete personas como máximo, con las fotografías reales del estudio.",
    objective: "Cuidar la imagen del estudio y el día a día de quien ya es alumno: el horario con el día de hoy señalado y un recordatorio de la app de cambios.",
    deliverables: ["Horario de mañana y tarde", "Bloque para alumnos", "Instalaciones y equipamiento", "WhatsApp discreto"],
    image: "/images/trabajos/amar-estudio-pilates.webp",
    alt: "Hero de la web de Amar Estudio Pilates: «Tu espacio de Pilates.» sobre una fotografía de la sala con las máquinas.",
  },

];
