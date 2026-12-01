/**
 * The site's content as it was hardcoded in the Remix app (app/features/content/*.ts) before the
 * CMS. The seed imports it once; after that the CMS is the source of truth. Bodies are the
 * original MDX files, copied as Markdown into ./articles and ./projects.
 */

export const startOfCareer = '2018-09-03T00:00:00.000Z';

export interface SeedTechnology {
    name: string;
    iconKeys: string[];
}

/** In skills-page order. */
export const technologies: SeedTechnology[] = [
    { name: 'TypeScript', iconKeys: ['typescript'] },
    { name: 'React', iconKeys: ['react'] },
    {
        name: 'HTML, CSS, JavaScript',
        iconKeys: ['html5', 'css3', 'javascript'],
    },
    { name: 'C#', iconKeys: ['csharp'] },
    { name: 'SQL', iconKeys: ['postgresql'] },
    { name: 'MySQL', iconKeys: ['mysql'] },
    { name: 'PostgreSQL', iconKeys: ['postgresql'] },
    { name: 'SQLite', iconKeys: ['sqlite'] },
    { name: 'Tailwind CSS', iconKeys: ['tailwindcss'] },
    { name: 'styled-components', iconKeys: ['styledcomponents'] },
    { name: 'Prisma', iconKeys: ['prisma'] },
    { name: 'Remix', iconKeys: ['remix'] },
    { name: 'Next.js', iconKeys: ['nextdotjs'] },
    { name: 'Angular', iconKeys: ['angular'] },
    { name: 'Redux', iconKeys: ['redux'] },
    { name: 'Progressive Web Apps', iconKeys: ['pwa'] },
    { name: 'SignalR', iconKeys: ['microsoft'] },
    { name: 'Google Cloud Platform', iconKeys: ['googlecloud'] },
    { name: 'Azure', iconKeys: ['microsoftazure'] },
    { name: 'Amazon Web Services', iconKeys: ['amazonwebservices'] },
    { name: 'GitHub Actions', iconKeys: ['githubactions'] },
    { name: 'Git', iconKeys: ['git'] },
    { name: 'Docker', iconKeys: ['docker'] },
];

export interface SeedProject {
    slug: string;
    name: string;
    codeUrl: string;
    demoUrl?: string;
    /** Files in the site's public/images */
    images: { file: string; altText: string }[];
    /** Markdown file in ./projects */
    bodyFile: string;
    /** Technology names, in display order */
    technologies: string[];
}

export const projects: SeedProject[] = [
    {
        slug: 'ray-tracing',
        name: 'Ray Tracing',
        codeUrl: 'https://github.com/matt-winfield/raytracing',
        demoUrl: 'https://raytracing.matt-winfield.com/',
        images: [
            {
                file: 'ray-tracing-screenshot.webp',
                altText: 'Ray tracing screenshot',
            },
        ],
        bodyFile: 'ray-tracing.md',
        technologies: ['TypeScript', 'React'],
    },
    {
        slug: 'chess',
        name: 'Chess',
        codeUrl: 'https://github.com/matt-winfield-chess',
        images: [
            { file: 'chess-screenshot.webp', altText: 'Chess screenshot' },
        ],
        bodyFile: 'chess.md',
        technologies: [
            'TypeScript',
            'C#',
            'Docker',
            'Angular',
            'SignalR',
            'Google Cloud Platform',
            'MySQL',
        ],
    },
    {
        slug: 'lockdown-buzzer',
        name: 'Lockdown Quiz Buzzer',
        codeUrl: 'https://github.com/matt-winfield-quiz',
        images: [
            { file: 'buzzer-screenshot.webp', altText: 'Buzzer Screenshot' },
        ],
        bodyFile: 'lockdown-buzzer.md',
        technologies: ['TypeScript', 'C#', 'Angular', 'SignalR'],
    },
    {
        slug: 'mini-chess-bot',
        name: 'Mini Chess Bot Challenge',
        codeUrl: 'https://github.com/matt-winfield/SebLague-Chess-Challenge',
        images: [
            {
                file: 'chess-challenge-screenshot.png',
                altText: 'Chess Challenge Screenshot',
            },
        ],
        bodyFile: 'mini-chess-bot.md',
        technologies: ['C#'],
    },
    {
        slug: 'portfolio',
        name: 'Digital Portfolio',
        codeUrl: 'https://github.com/matt-winfield/portfolio-remix/',
        demoUrl: 'https://www.matt-winfield.com/',
        images: [
            {
                file: 'portfolio-screenshot.png',
                altText: 'Digital portfolio screenshot',
            },
        ],
        bodyFile: 'digital-portfolio.md',
        technologies: [
            'TypeScript',
            'React',
            'Remix',
            'Docker',
            'Tailwind CSS',
            'Prisma',
            'SQLite',
            'Next.js',
        ],
    },
];

export interface SeedArticle {
    slug: string;
    title: string;
    description?: string;
    publishedAt: string;
    lastUpdatedAt?: string;
    tags: string[];
    /** Cover image file in the site's public/images */
    image?: string;
    /** Markdown file in ./articles */
    bodyFile: string;
}

export const articles: SeedArticle[] = [
    {
        slug: 'full-stack-testing',
        title: 'How to approach testing, for a full-stack application',
        description:
            'My thoughts on approaches and best practices for testing frontend or full-stack applications.',
        publishedAt: '2025-08-21T00:00:00.000Z',
        lastUpdatedAt: '2025-08-21T00:00:00.000Z',
        tags: ['testing', 'frontend', 'full-stack', 'test driven development'],
        bodyFile: 'full-stack-testing.md',
    },
    {
        slug: 'lazy-loading-remix-translations',
        title: 'Lazy Loading Translations in Remix using i18next',
        description:
            "A single large translation file can hurt your loading times. Here's how to split it into multiple namespaces, and only download them when needed.",
        publishedAt: '2023-10-22T00:00:00.000Z',
        lastUpdatedAt: '2023-10-22T00:00:00.000Z',
        tags: [
            'Remix',
            'i18next',
            'i18n',
            'translations',
            'localisation',
            'React',
            'TypeScript',
        ],
        image: 'remix-translations-cover.jpg',
        bodyFile: 'lazy-loading-remix-translations.md',
    },
];

export interface SeedRole {
    title: string;
    company: string;
    startDate: string;
    endDate?: string;
}

export const experience: SeedRole[] = [
    {
        title: 'Senior Software Developer',
        company: 'Derivco Sports',
        startDate: '2026-02-01T00:00:00.000Z',
    },
    {
        title: 'L2 Software Developer',
        company: 'Derivco Sports',
        startDate: '2022-05-19T00:00:00.000Z',
        endDate: '2026-02-01T00:00:00.000Z',
    },
    {
        title: 'L1 Software Developer',
        company: 'Derivco Sports',
        startDate: '2021-03-08T00:00:00.000Z',
        endDate: '2022-05-19T00:00:00.000Z',
    },
    {
        title: 'Apprentice Software Developer',
        company: 'Derivco Sports',
        startDate: '2018-09-03T00:00:00.000Z',
        endDate: '2021-03-08T00:00:00.000Z',
    },
    {
        title: 'Software Development Internship',
        company: 'Derivco Sports',
        startDate: '2017-07-03T00:00:00.000Z',
        endDate: '2017-08-18T00:00:00.000Z',
    },
];

export interface SeedQualification {
    title: string;
    institution: string;
    grade: string;
}

/** In display order. */
export const qualifications: SeedQualification[] = [
    {
        title: 'BSc Digital and Technology Solutions (Software Engineering)',
        grade: 'First Class Honours',
        institution: 'University of Essex',
    },
    {
        title: 'A-Level Computer Science',
        grade: 'A',
        institution: 'Kesgrave High School',
    },
    {
        title: 'A-Level Mathematics',
        grade: 'B',
        institution: 'Kesgrave High School',
    },
    {
        title: 'A-Level Physics',
        grade: 'B',
        institution: 'Kesgrave High School',
    },
    {
        title: 'BTEC Engineering',
        grade: 'Distinction*',
        institution: 'Kesgrave High School',
    },
];
