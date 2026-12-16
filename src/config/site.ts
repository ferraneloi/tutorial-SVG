/**
 * Course-specific settings used by the common BaseLayout.
 * The layout, shell.css and the overall look are identical in the four courses;
 * only what is in this file (and palette.css) changes.
 */
export interface NavItem { id: string; href: string; icon: string; ca: string; es: string }

export const SITE = {
  id: 'svg',
  brand: { ca: 'Aprèn SVG', es: 'Aprende SVG' },
  tagline: { ca: 'Curs interactiu', es: 'Curso interactivo' },
  description: { ca: "Plataforma interactiva per aprendre a dibuixar amb SVG", es: "Plataforma interactiva para aprender a dibujar con SVG" },
  themeColor: '#6366f1',
  /** White glyph drawn on the brand gradient (sidebar, header, footer). */
  logo: '<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="50,12 84,31 84,69 50,88 16,69 16,31" stroke="#fff" stroke-width="8" stroke-linejoin="round" fill="rgba(255,255,255,0.14)"/><circle cx="50" cy="50" r="14" fill="#fff"/></svg>',
  nav: [
    {
      "id": "home",
      "href": "/",
      "icon": "home",
      "ca": "Inici",
      "es": "Inicio"
    },
    {
      "id": "chapters",
      "href": "/chapters",
      "icon": "book",
      "ca": "Capítols",
      "es": "Capítulos"
    },
    {
      "id": "playground",
      "href": "/playground",
      "icon": "pen",
      "ca": "Espai lliure",
      "es": "Espacio libre"
    },
    {
      "id": "reference",
      "href": "/reference",
      "icon": "info",
      "ca": "Referència",
      "es": "Referencia"
    },
    {
      "id": "stats",
      "href": "/stats",
      "icon": "chart",
      "ca": "Estadístiques",
      "es": "Estadísticas"
    }
  ] as NavItem[],
};
