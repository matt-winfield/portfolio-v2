import { Link } from "@tanstack/react-router";
import { format } from "date-fns";

import type { ArticleSummary as ArticleSummaryContent } from "../content/types";
import { TagList } from "./tagList";

interface ArticleSummaryProps {
  article: ArticleSummaryContent;
}

/** One row of the blog index: date, title, description and tags. */
export const ArticleSummary = ({ article }: ArticleSummaryProps) => {
  return (
    <article className="group relative grid gap-x-8 gap-y-1 py-6 sm:grid-cols-[7rem_1fr]">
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
            {/* Makes the whole row clickable */}
            <span className="absolute inset-0" />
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
