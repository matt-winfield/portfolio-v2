import type { MDXProps } from "mdx/types";
import type { ComponentType } from "react";

import FullStackTesting from "./articles/full-stack-testing.mdx";
import LazyLoadingRemixTranslations from "./articles/lazy-loading-remix-translations.mdx";
import Chess from "./projects/chess.mdx";
import DigitalPortfolio from "./projects/digital-portfolio.mdx";
import LockdownBuzzer from "./projects/lockdown-buzzer.mdx";
import MiniChessBot from "./projects/mini-chess-bot.mdx";
import RayTracing from "./projects/ray-tracing.mdx";

/**
 * The hardcoded content's MDX bodies, by key. Loaders return the key (components can't be
 * serialised) and the page renders the component.
 */
export const mdxBodies: Record<string, ComponentType<MDXProps>> = {
  "articles/full-stack-testing": FullStackTesting,
  "articles/lazy-loading-remix-translations": LazyLoadingRemixTranslations,
  "projects/chess": Chess,
  "projects/digital-portfolio": DigitalPortfolio,
  "projects/lockdown-buzzer": LockdownBuzzer,
  "projects/mini-chess-bot": MiniChessBot,
  "projects/ray-tracing": RayTracing,
};
