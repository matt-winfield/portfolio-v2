import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { Page, PageHeader } from "@/components/page";
import { ArticleSummary } from "@/features/blog/articleSummary";
import { contentQueries } from "@/features/content/queries";
import { m } from "@/paraglide/messages.js";

export const Route = createFileRoute("/blog/")({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(contentQueries.blogIndex()),
  head: () => ({
    meta: [
      { title: m.blog_head_title() },
      { name: "description", content: m.blog_head_description() },
    ],
  }),
  component: Blog,
});

function Blog() {
  const {
    data: { articles, yearsOfExperience },
  } = useSuspenseQuery(contentQueries.blogIndex());

  return (
    <Page>
      <PageHeader title={m.blog_title()}>
        <p>{m.blog_intro({ years: yearsOfExperience })}</p>
      </PageHeader>
      <div className="divide-y border-y">
        {articles.map((article) => (
          <ArticleSummary article={article} key={article.slug} />
        ))}
      </div>
    </Page>
  );
}
