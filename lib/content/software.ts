/**
 * Potenaris Software: los productos propios.
 *
 * El CRM es uno solo para todo tipo de empresa y se adapta a cada negocio
 * (propietario, 2026-12-22): no poner apellido de sector ni listar sectores.
 *
 * Para añadir un producto: una entrada más en PRODUCTS. La portada, /software,
 * su página (/software/<slug>), el mapa del sitio y el pie salen de aquí.
 *
 * Regla comercial: nada se anuncia como disponible si no lo está. `progress`
 * refleja la hoja de ruta de Potenaris Brain (CRM-Hoja-de-ruta) en la fecha
 * `updated`; actualizar las dos cosas a la vez. Sin precios, sin fechas de
 * lanzamiento y sin prometer conexiones con terceros (no hay acuerdo).
 */
export type Product = {
  slug: string;
  name: string;
  status: "desarrollo" | "disponible";
  claim: string;
  summary: string;
  audience: string;
  problem: string;
  /** Interés que se marca solo en el formulario de contacto (lib/contact-schema.ts). */
  interest: string;
  updated: string;
  progress: { title: string; note: string; items: { name: string; text: string }[] }[];
};

export const STATUS_LABEL: Record<Product["status"], string> = {
  desarrollo: "En desarrollo",
  disponible: "Disponible",
};

export const PRODUCTS: Product[] = [
  {
    slug: "crm",
    name: "Potenaris CRM",
    status: "desarrollo",
    claim: "Tus clientes, tu equipo y tu web, en el mismo sitio.",
    summary:
      "Un CRM pensado para adaptarse a cada negocio: a lo que vende, a sus pasos y a su equipo. Lo estamos construyendo desde cero para que trabaje unido a tu web.",
    audience:
      "Empresas de cualquier sector, con una persona o con un equipo, que hoy reparten el trabajo entre hojas de cálculo, WhatsApp y una web que se actualiza aparte.",
    problem:
      "El mismo cliente está apuntado en tres sitios, nadie sabe quién habló con él la última vez y las solicitudes de la web se quedan en un correo. Queremos que cada dato esté una sola vez y que todo el equipo vea lo mismo.",
    interest: "Potenaris CRM",
    updated: "diciembre de 2026",
    progress: [
      {
        title: "Construido",
        note: "Funciona en nuestro entorno de desarrollo.",
        items: [
          { name: "Contactos", text: "Cada persona, en una sola ficha, con aviso de duplicados e historial." },
          { name: "Equipo y permisos", text: "Altas por invitación. Cada persona ve y edita lo que le corresponde." },
          { name: "Registro de actividad", text: "Quién cambió qué, y cuándo." },
          { name: "Acceso seguro", text: "Doble verificación y los datos de cada empresa, separados." },
        ],
      },
      {
        title: "En construcción",
        note: "Lo que estamos haciendo ahora.",
        items: [
          { name: "Catálogo", text: "Lo que ofrece tu empresa, con su ficha, sus condiciones y su historial." },
          { name: "Fotos y documentos", text: "Subida desde el móvil y lista de lo que falta por completar." },
        ],
      },
      {
        title: "Previsto",
        note: "Lo siguiente, antes de abrirlo a clientes.",
        items: [
          { name: "Adaptación a tu negocio", text: "Los datos, los nombres y los pasos que usa tu empresa, no los de otra." },
          { name: "Oportunidades", text: "Qué busca cada cliente y qué le encaja de lo que ofreces." },
          { name: "Ventas, agenda y citas", text: "Del primer contacto al cierre, con las tareas del día." },
          { name: "Conexión con tu web", text: "Publicar desde el CRM y recibir cada solicitud como contacto." },
        ],
      },
    ],
  },
];

export const productHref = (p: Product) => `/software/${p.slug}`;
export const productContactHref = (p: Product) => `/contacto?interes=${p.slug}`;

/**
 * «Cómo funciona» (/software): una solicitud, de principio a fin. `built` dice si
 * ese paso ya funciona en desarrollo; tiene que cuadrar con `progress`.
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
