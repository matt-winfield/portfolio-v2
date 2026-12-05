import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { z } from "zod";

import { Page } from "@/components/page";
import { TagList } from "@/features/blog/tagList";
import { Body } from "@/features/content/body";
import { contentQueries } from "@/features/content/queries";
import { formatDate } from "@/features/i18n/formatDate";
import { langUnlessPage } from "@/features/i18n/locale";
import { m } from "@/paraglide/messages.js";
import syntaxHighlightingStyles from "@/styles/syntax-highlighting.css?url";
import { cn, useImageFadeIn } from "@/utils/misc";

/** One article, from whichever content source the `cms-content` flag picks. */
export const Route = createFileRoute("/blog/$slug")({
  params: { parse: (params) => z.object({ slug: z.string().min(1) }).parse(params) },
  // Unknown slugs throw notFound() from the server function (content.functions.ts)
  loader: ({ context: { queryClient }, params: { slug } }) =>
    queryClient.ensureQueryData(contentQueries.article(slug)),
  head: () => ({ links: [{ rel: "stylesheet", href: syntaxHighlightingStyles }] }),
  component: ArticlePage,
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const { data: article } = useSuspenseQuery(contentQueries.article(slug));
  const { imageRef, imageClasses, props } = useImageFadeIn();
  const { languages } = article;

  return (
    <Page>
      <Link
        to="/blog"
        className="-ml-1 mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        <span>{m.blog_back()}</span>
      </Link>
      {/* The body isn't translated yet: it's shown in English (as is any other untranslated part) */}
      {langUnlessPage(languages.body) && (
        <p className="mb-6 rounded-md border px-4 py-2 text-sm text-muted-foreground">
          {m.blog_not_translated()}
        </p>
      )}
      <header className="relative mb-10 pb-8">
        <h1
          lang={langUnlessPage(languages.title)}
          className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl sm:leading-tight"
        >
          {article.title}
        </h1>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 text-sm text-muted-foreground">
          {article.publishedAt && (
            <span>
              {m.blog_published()}{" "}
              <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
            </span>
          )}
          {article.updatedAt && article.publishedAt !== article.updatedAt && (
            <span>
              {m.blog_updated()}{" "}
              <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
            </span>
          )}
          {article.tags && <TagList tags={article.tags} lang={langUnlessPage(languages.tags)} />}
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-border">
          <div className="h-full w-full animate-pulse bg-gradient-to-r from-accent-foreground via-accent-foreground/40 to-transparent [animation-duration:4s]"></div>
        </div>
      </header>
      {article.image && (
        <img
          className={cn("mb-10 h-48 w-full rounded-md object-cover sm:h-[30vh]", imageClasses)}
          ref={imageRef}
          src={article.image}
          alt=""
          {...props}
        />
      )}
      <div lang={langUnlessPage(languages.body)} className="text-[1.0625rem] leading-relaxed">
        <Body body={article.body} />
      </div>
    </Page>
  );
}
