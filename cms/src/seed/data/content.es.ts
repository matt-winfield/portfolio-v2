/**
 * Spanish translations of the seeded content (content.ts), keyed by the same natural keys the seed
 * matches documents by. The seed adds them to documents that have no Spanish yet; after that the
 * CMS is the source of truth. Bodies are ./articles/*.es.md and ./projects/*.es.md.
 *
 * "lazy-loading-remix-translations" is deliberately missing: it stays in English until it's
 * translated in the CMS.
 */

export interface SpanishArticle {
  title: string;
  description: string;
  tags: string[];
  /** Markdown file in ./articles */
  bodyFile: string;
}

/** By slug */
export const articles: Record<string, SpanishArticle> = {
  "full-stack-testing": {
    title: "Cómo plantear las pruebas en una aplicación full-stack",
    description:
      "Mis ideas sobre enfoques y buenas prácticas para probar aplicaciones frontend o full-stack.",
    tags: ["pruebas", "frontend", "full-stack", "desarrollo guiado por pruebas"],
    bodyFile: "full-stack-testing.es.md",
  },
};

export interface SpanishProject {
  /** Markdown file in ./projects */
  bodyFile: string;
  /** Image file → alt text */
  altText: Record<string, string>;
}

/** By slug */
export const projects: Record<string, SpanishProject> = {
  "ray-tracing": {
    bodyFile: "ray-tracing.es.md",
    altText: { "ray-tracing-screenshot.webp": "Captura de pantalla del trazado de rayos" },
  },
  chess: {
    bodyFile: "chess.es.md",
    altText: { "chess-screenshot.webp": "Captura de pantalla del ajedrez" },
  },
  "lockdown-buzzer": {
    bodyFile: "lockdown-buzzer.es.md",
    altText: { "buzzer-screenshot.webp": "Captura de pantalla del pulsador" },
  },
  "mini-chess-bot": {
    bodyFile: "mini-chess-bot.es.md",
    altText: { "chess-challenge-screenshot.png": "Captura de pantalla del reto de ajedrez" },
  },
  portfolio: {
    bodyFile: "digital-portfolio.es.md",
    altText: { "portfolio-screenshot.png": "Captura de pantalla del portafolio digital" },
  },
};

/** Media alt text, by file name. The lazy-loading article's images stay in English, like it. */
export const mediaAlt: Record<string, string> = Object.assign(
  {},
  ...Object.values(projects).map((project) => project.altText),
);

/** Role titles, by English title */
export const roleTitles: Record<string, string> = {
  "Senior Software Developer": "Desarrollador de software sénior",
  "L2 Software Developer": "Desarrollador de software L2",
  "L1 Software Developer": "Desarrollador de software L1",
  "Apprentice Software Developer": "Aprendiz de desarrollador de software",
  "Software Development Internship": "Prácticas de desarrollo de software",
};

/** Qualification titles and grades, by English title */
export const qualifications: Record<string, { title: string; grade: string }> = {
  "BSc Digital and Technology Solutions (Software Engineering)": {
    title: "Grado en Soluciones Digitales y Tecnológicas (Ingeniería de Software)",
    grade: "First Class Honours (la máxima calificación)",
  },
  "A-Level Computer Science": { title: "A-Level de Informática", grade: "A" },
  "A-Level Mathematics": { title: "A-Level de Matemáticas", grade: "B" },
  "A-Level Physics": { title: "A-Level de Física", grade: "B" },
  "BTEC Engineering": { title: "BTEC de Ingeniería", grade: "Distinction*" },
};
