/**
 * Potenaris Software: los productos propios.
 *
 * El CRM es uno solo para todo tipo de empresa y se adapta a cada negocio
 * (propietario, 2026-12-22): no poner apellido de sector ni listar sectores.
 *
 * Para añadir un producto: una entrada más en PRODUCTS. La portada, /software,
 * su página (/software/<slug>), el mapa del sitio y el pie salen de aquí.
 *
 * Regla comercial: primero, lo que ya hace; lo demás, en una línea y sin
 * esconderlo. Nada se anuncia como disponible si no lo está: `works` solo lleva
 * lo construido y probado en el repositorio del CRM en la fecha `updated`. Sin
 * precios, sin fechas de lanzamiento y sin prometer conexiones con terceros.
 */
export type Product = {
  slug: string;
  name: string;
  status: "anticipado" | "disponible";
  claim: string;
  summary: string;
  audience: string;
  problem: string;
  /** Interés que se marca solo en el formulario de contacto (lib/contact-schema.ts). */
  interest: string;
  updated: string;
  /** Lo que ya funciona y se puede enseñar. */
  works: { name: string; text: string }[];
  /** Lo que falta, en una frase. */
  next: string;
};

export const STATUS_LABEL: Record<Product["status"], string> = {
  anticipado: "Acceso anticipado",
  disponible: "Disponible",
};

export const PRODUCTS: Product[] = [
  {
    slug: "crm",
    name: "Potenaris CRM",
    status: "anticipado",
    claim: "Tus clientes, tu equipo y tu web, en el mismo sitio.",
    summary:
      "Un CRM pensado para adaptarse a cada negocio: a lo que vende, a sus pasos y a su equipo. Lo hacemos nosotros, desde cero, para que trabaje unido a tu web.",
    audience:
      "Empresas de cualquier sector, con una persona o con un equipo, que hoy reparten el trabajo entre hojas de cálculo, WhatsApp y una web que se actualiza aparte.",
    problem:
      "El mismo cliente está apuntado en tres sitios, nadie sabe quién habló con él la última vez y las solicitudes de la web se quedan en un correo. Queremos que cada dato esté una sola vez y que todo el equipo vea lo mismo.",
    interest: "Potenaris CRM",
    updated: "diciembre de 2026",
    works: [
      { name: "Contactos", text: "Cada persona, en una sola ficha, con aviso de duplicados e historial." },
      { name: "Equipo y permisos", text: "Altas por invitación. Cada persona ve y edita lo que le corresponde." },
      { name: "Fotos y documentos", text: "Se suben también desde el móvil, y cada documento queda guardado en su ficha." },
      { name: "Buscador y vistas", text: "Encuentra cualquier ficha desde un solo sitio y guarda las listas que más usas." },
      { name: "Registro de actividad", text: "Quién cambió qué, y cuándo." },
      { name: "Acceso seguro", text: "Doble verificación, y los datos de cada empresa, separados de los demás." },
    ],
    next: "Adaptar los datos, los nombres y los pasos a cada negocio, el catálogo de lo que ofreces, las oportunidades, las ventas y la agenda, y la conexión con tu web.",
  },
];

export const productHref = (p: Product) => `/software/${p.slug}`;
export const productContactHref = (p: Product) => `/contacto?interes=${p.slug}`;

/**
 * «Cómo funciona» (/software): una solicitud, de principio a fin. `built` dice si
 * ese paso ya funciona; tiene que cuadrar con `works`.
 */
export const HOW_STEPS: { title: string; text: string; built: boolean }[] = [
  { title: "Te escriben desde tu web.", text: "La solicitud entra sola en el CRM. Nadie tiene que copiarla de un correo.", built: false },
  { title: "Se abre su ficha.", text: "Una por persona. Si ya la conocías, el programa te avisa para no apuntarla dos veces.", built: true },
  { title: "Alguien se hace cargo.", text: "Cada contacto tiene un responsable, y cada persona del equipo ve lo que le corresponde.", built: true },
  { title: "Queda apuntado lo que pasa.", text: "Llamadas, correos y reuniones, en su historial. Quien lo retome sabe por dónde ibais.", built: true },
  { title: "Sabes qué toca después.", text: "La próxima cita y las tareas del día, a la vista, hasta que la venta se cierra.", built: false },
];

/** Datos ficticios de las pantallas de muestra. Siempre rotuladas como tales. */
export const SAMPLE_CONTACTS = [
  { name: "Marta Ibáñez", role: "Clienta", agent: "Lucía R.", last: "Llamada, hoy" },
  { name: "Hermanos Quiroga", role: "Proveedores", agent: "Andrés V.", last: "Reunión, ayer" },
  { name: "Tomás Beltrán", role: "Cliente", agent: "Lucía R.", last: "WhatsApp, lunes" },
  { name: "Pilar Escudero", role: "Interesada", agent: "Andrés V.", last: "Nota, viernes" },
  { name: "Nuria Salcedo", role: "Clienta", agent: "Lucía R.", last: "Email, jueves" },
  { name: "Julián Ferrer", role: "Interesado", agent: "Lucía R.", last: "Llamada, jueves" },
  { name: "Gestoría Arcos", role: "Colaborador", agent: "Andrés V.", last: "Email, miércoles" },
];
