import type { Technology } from "./types";
import {
  angular,
  csharp,
  docker,
  googleCloud,
  mysql,
  nextjs,
  prisma,
  react,
  remix,
  signalr,
  sqlite,
  tailwind,
  typescript,
} from "./technologies";

/** A project as it was hardcoded before the CMS. Its body is an MDX document (mdxBodies.ts). */
export type StaticProject = {
  slug: string;
  name: string;
  codeUrl: string;
  demoUrl?: string;
  images: Array<{
    url: string;
    altText: string;
  }>;
  /** Key of its MDX body in mdxBodies.ts */
  bodyKey: string;
  technologies: Technology[];
};

export const projects: StaticProject[] = [
  {
    slug: "ray-tracing",
    name: "Ray Tracing",
    codeUrl: "https://github.com/matt-winfield/raytracing",
    demoUrl: "https://raytracing.matt-winfield.com/",
    images: [
      {
        url: "/images/ray-tracing-screenshot.webp",
        altText: "Ray tracing screenshot",
      },
    ],
    bodyKey: "projects/ray-tracing",
    technologies: [typescript, react],
  },
  {
    slug: "chess",
    name: "Chess",
    codeUrl: "https://github.com/matt-winfield-chess",
    demoUrl: undefined,
    images: [
      {
        url: "/images/chess-screenshot.webp",
        altText: "Chess screenshot",
      },
    ],
    bodyKey: "projects/chess",
    technologies: [typescript, csharp, docker, angular, signalr, googleCloud, mysql],
  },
  {
    slug: "lockdown-buzzer",
    name: "Lockdown Quiz Buzzer",
    codeUrl: "https://github.com/matt-winfield-quiz",
    demoUrl: undefined,
    images: [
      {
        url: "/images/buzzer-screenshot.webp",
        altText: "Buzzer Screenshot",
      },
    ],
    bodyKey: "projects/lockdown-buzzer",
    technologies: [typescript, csharp, angular, signalr],
  },
  {
    slug: "mini-chess-bot",
    name: "Mini Chess Bot Challenge",
    codeUrl: "https://github.com/matt-winfield/SebLague-Chess-Challenge",
    demoUrl: undefined,
    images: [
      {
        url: "/images/chess-challenge-screenshot.png",
        altText: "Chess Challenge Screenshot",
      },
    ],
    bodyKey: "projects/mini-chess-bot",
    technologies: [csharp],
  },
  {
    slug: "portfolio",
    name: "Digital Portfolio",
    codeUrl: "https://github.com/matt-winfield/portfolio-remix/",
    demoUrl: "https://www.matt-winfield.com/",
    images: [
      {
        url: "/images/portfolio-screenshot.png",
        altText: "Digital portfolio screenshot",
      },
    ],
    bodyKey: "projects/digital-portfolio",
    technologies: [typescript, react, remix, docker, tailwind, prisma, sqlite, nextjs],
  },
];
