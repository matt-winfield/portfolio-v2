/**
 * What routes render, whichever source the content comes from (the hardcoded content or the CMS,
 * chosen per request by the `cms-content` flag). Everything is serialisable, since it goes through
 * loaders: dates are ISO strings.
 */

export interface ContentSource {
  /** Which source this is, for the /beta page and logs. */
  name: "static" | "cms";
  getArticles(): Promise<ArticleSummary[]>;
  getArticle(slug: string): Promise<Article | undefined>;
  getProjects(): Promise<Project[]>;
  /** For the skills page, in display order. */
  getTechnologies(): Promise<Technology[]>;
  /** Newest first. */
  getExperience(): Promise<Role[]>;
  getQualifications(): Promise<Qualification[]>;
  /** ISO date, for "years of experience". */
  getStartOfCareer(): Promise<string>;
}

export interface Technology {
  name: string;
  /** Icon keys (app/icons file names); see technologyIcons.tsx. */
  iconKeys: string[];
}

export interface Image {
  url: string;
  altText: string;
}

/**
 * A rich text body: either one of the hardcoded MDX documents (rendered by key, because components
 * can't go through a loader), or CMS rich text, already prepared for rendering (see RichText).
 */
export type Body = { kind: "mdx"; key: string } | { kind: "richText"; root: RichTextNode };

/** A Lexical node, with uploads and code blocks resolved by the server (cmsRichText.server.ts). */
export interface RichTextNode {
  type: string;
  children?: RichTextNode[];
  text?: string;
  /** Lexical text format bitmask (bold, italic, ...). */
  format?: number | string;
  tag?: string;
  listType?: string;
  url?: string;
  newTab?: boolean;
  /** Resolved upload */
  image?: Image;
  /** Highlighted code block HTML */
  html?: string;
}

export interface Project {
  slug: string;
  name: string;
  codeUrl: string;
  demoUrl?: string;
  images: Image[];
  technologies: Technology[];
  body: Body;
}

export interface ArticleSummary {
  slug: string;
  title: string;
  description?: string;
  publishedAt?: string;
  updatedAt?: string;
  tags?: string[];
  image?: string;
}

export interface Article extends ArticleSummary {
  body: Body;
}

export interface Role {
  id: string;
  title: string;
  company: string;
  startDate: string;
  endDate?: string;
}

export interface Qualification {
  id: string;
  title: string;
  institution: string;
  grade: string;
}
