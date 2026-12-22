/**
 * Demos y propuestas que Potenaris ha desarrollado (los cuatro proyectos que eligió
 * el propietario, 2026-12-22). Cada `url` se ha comprobado contra el repositorio del
 * proyecto y los textos salen de su documentación. Las que aún no están publicadas no
 * llevan `url`: su ficha lo dice. No añadir resultados, testimonios ni precios, ni
 * presentar estas marcas como clientes sin confirmarlo: varias son propuestas no
 * oficiales. Las imágenes se generan con scripts/capture-demos.mjs.
 */
export type Demo = {
  slug: string;
  name: string;
  /** Qué es, tal como consta en el proyecto. */
  kind: string;
  sector: string;
  place: string;
  summary: string;
  /** Qué tenía que conseguir la web. */
  objective: string;
  deliverables: string[];
  /** Web publicada. Sin ella, la demo aún no está en internet. */
  url?: string;
  alt: string;
  altDetail: string;
};

export const DEMOS_NOTE =
  "Demos y propuestas que hemos diseñado y desarrollado. Algunas son propuestas de rediseño y no sustituyen a la web oficial de cada marca.";

export const DEMOS: Demo[] = [
  {
    slug: "sensauto-motor",
    name: "Sensauto Motor",
    kind: "Demo",
    sector: "Coches de ocasión",
    place: "Jerez de la Frontera",
    summary: "Coches de ocasión procedentes de renting y flotas de empresa, revisados y con garantía, con entrega en toda España.",
    objective: "Que quien busca coche de ocasión filtre el stock, vea la ficha completa de cada vehículo y envíe su consulta por WhatsApp ya preparada.",
    deliverables: ["Inventario con filtros", "Ficha con galería", "Cómo comprar en cuatro pasos", "Formulario a WhatsApp"],
    alt: "Portada de la web de Sensauto Motor: «La sensación de estrenar» sobre un coche en una carretera de montaña.",
    altDetail: "Accesos al stock y a la búsqueda por encargo en la web de Sensauto Motor.",
  },
  {
    slug: "atom-sport",
    name: "Atom Sport",
    kind: "Propuesta de rediseño",
    sector: "Gimnasio",
    place: "Inca",
    summary: "Tres verbos para las tres familias de su oferta: fuerza, combate y cuerpo y mente.",
    objective: "Que una sola página conteste, por orden, lo que pregunta quien busca gimnasio y le lleve al alta y a las reservas que ya existen.",
    deliverables: ["Explorador de actividades", "Horario con filtros", "Alta en cuatro pasos", "Contacto por WhatsApp"],
    url: "https://atomsport.vercel.app/",
    alt: "Portada de la web de Atom Sport: «Levanta. Golpea. Respira.» en grandes letras sobre una fotografía oscura.",
    altDetail: "Explorador de actividades de Atom Sport: «Cinco formas de entrenar. Elige la tuya.»",
  },
  {
    slug: "pisos-y-casas",
    name: "Pisos y Casas",
    kind: "Demo de rediseño",
    sector: "Inmobiliaria",
    place: "Soria",
    summary: "Pisos, casas, fincas y oficinas en venta y alquiler en Soria capital y provincia, con el buscador a la vista desde la entrada.",
    objective: "Que quien busca vivienda en Soria encuentre inmuebles con filtros desde la portada y que quien quiere vender sepa cómo empezar.",
    deliverables: ["Buscador con filtros", "Ficha de inmueble", "Página para vender", "Servicios y contacto"],
    alt: "Portada de la web de Pisos y Casas: «Tu casa en Soria empieza aquí» sobre una vista de la sierra, con el buscador de inmuebles.",
    altDetail: "Lista de servicios de la inmobiliaria en la web de Pisos y Casas.",
  },
  {
    slug: "amar-estudio-pilates",
    name: "Amar Estudio Pilates",
    kind: "Propuesta de rediseño",
    sector: "Estudio de pilates",
    place: "Castellón de la Plana",
    summary: "Pilates con máquinas en clases de 45 minutos y grupos de siete personas como máximo, con las fotografías reales del estudio.",
    objective: "Cuidar la imagen del estudio y el día a día de quien ya es alumno: el horario con el día de hoy señalado y un recordatorio de la app de cambios.",
    deliverables: ["Horario de mañana y tarde", "Bloque para alumnos", "Instalaciones y equipamiento", "WhatsApp discreto"],
    alt: "Portada de la web de Amar Estudio Pilates: «Tu espacio de Pilates.» sobre una fotografía de la sala con las máquinas.",
    altDetail: "Bienvenida de la web de Amar Estudio Pilates: «Entrenar. Sentirte bien. Disfrutarlo.»",
  },
];
