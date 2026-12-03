import { Link, useNavigate } from "@tanstack/react-router";
import { format } from "date-fns";
import type { MouseEvent } from "react";

import type { ArticleSummary as ArticleSummaryContent } from "../content/types";
import { TagList } from "./tagList";

interface ArticleSummaryProps {
  article: ArticleSummaryContent;
}

/**
 * One row of the blog index: date, title, description and tags. The title is the link; clicking
 * anywhere else in the row opens the article too, unless the click finished selecting text.
 */
export const ArticleSummary = ({ article }: ArticleSummaryProps) => {
  const navigate = useNavigate();
  const openArticle = (event: MouseEvent) => {
    const clickedLink = event.target instanceof Element && event.target.closest("a");
    const selectedText = window.getSelection()?.toString();
    if (clickedLink || selectedText) return;
    void navigate({ to: "/blog/$slug", params: { slug: article.slug } });
  };

  return (
    // Keyboard and screen reader users have the title link; this only widens the mouse target
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <article
      onClick={openArticle}
      className="group grid cursor-pointer gap-x-8 gap-y-1 py-6 sm:grid-cols-[7rem_1fr]"
    >
      {article.publishedAt && (
        <time
          dateTime={article.publishedAt}
          className="pt-1 text-sm tabular-nums text-muted-foreground"
        >
          {format(new Date(article.publishedAt), "d MMM yyyy")}
        </time>
      )}
      <div className="sm:col-start-2">
        <h2 className="text-xl font-semibold tracking-tight transition-colors group-hover:text-accent-foreground">
          <Link to="/blog/$slug" params={{ slug: article.slug }}>
            {article.title}
          </Link>
        </h2>
        {article.description && (
          <p className="mt-2 leading-relaxed text-muted-foreground">{article.description}</p>
        )}
        {article.tags && <TagList tags={article.tags} className="mt-3" />}
      </div>
    </article>
  );
};
