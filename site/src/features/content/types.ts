import type { Locale } from "@/features/i18n/locale";

/**
 * What pages render, whichever source the content comes from (the built-in content or the CMS,
 * chosen per visitor by the `cms-content` flag). Everything is serialisable, because it's returned
 * by server functions: dates are ISO strings.
 */

export interface ContentSource {
  /** Which source this is, for the /beta page. */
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
  /** Icon keys: Simple Icons slugs, or src/icons/technologies file names. See technologyIcon.tsx. */
  iconKeys: string[];
}

export interface Image {
  url: string;
  altText: string;
}

/**
 * An article or project body: a built-in MDX document (rendered by key, because components can't
 * be serialised), or CMS rich text prepared for rendering.
 */
export type Body = { kind: "mdx"; key: string } | { kind: "richText"; nodes: RichTextNode[] };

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
  /**
   * The language each part of its text is in: the page's, or English where that part hasn't been
   * translated yet (and shows in English).
   */
  languages: Record<SummaryText, Locale>;
  title: string;
  description?: string;
  publishedAt?: string;
  updatedAt?: string;
  tags?: string[];
  image?: string;
}

export interface Article extends ArticleSummary {
  languages: Record<ArticleText, Locale>;
  body: Body;
}

/** The parts of an article's text, which are translated separately */
export type ArticleText = SummaryText | "body";

/** The parts of an article's text in the blog index */
export type SummaryText = "title" | "description" | "tags";

export interface Role {
  id: string;
  title: string;
  company: string;
  /** Always set once published; a draft may not have one yet */
  startDate?: string;
  endDate?: string;
}

export interface Qualification {
  id: string;
  title: string;
  institution: string;
  grade: string;
}

/**
 * CMS rich text, prepared on the server (cmsRichText.server.ts) so rendering is a direct mapping
 * to components: uploads are resolved to images, code is highlighted, nested lists sit inside
 * their parent item and quote paragraphs are split, as they are in MDX.
 */
export type RichTextNode =
  | { type: "paragraph"; children: RichTextNode[] }
  | { type: "heading"; level: 1 | 2 | 3 | 4; children: RichTextNode[] }
  | { type: "text"; text: string; formats: TextFormat[] }
  | { type: "linebreak" }
  | { type: "link"; url: string; newTab: boolean; children: RichTextNode[] }
  | { type: "list"; ordered: boolean; items: RichTextNode[][] }
  | { type: "quote"; paragraphs: RichTextNode[][] }
  | { type: "horizontalrule" }
  | { type: "image"; image: Image }
  | { type: "code"; html: string };

export type TextFormat =
  | "bold"
  | "italic"
  | "strikethrough"
  | "underline"
  | "code"
  | "subscript"
  | "superscript";
