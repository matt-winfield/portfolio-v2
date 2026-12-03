import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { Page, PageHeader } from "@/components/page";
import { ArticleSummary } from "@/features/blog/articleSummary";
import { contentQueries } from "@/features/content/queries";

export const Route = createFileRoute("/blog/")({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(contentQueries.blogIndex()),
  head: () => ({
    meta: [
      { title: "Blog | Matt Winfield" },
      { name: "description", content: "Matt Winfield's blog" },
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
      <PageHeader title="Blog">
        <p>
          I&apos;m a software engineer with over {yearsOfExperience} years of experience. I&apos;m
          passionate about building high quality software and always improving. This blog is where I
          share the things I&apos;ve learnt.
        </p>
      </PageHeader>
      <div className="divide-y border-y">
        {articles.map((article) => (
          <ArticleSummary article={article} key={article.slug} />
        ))}
      </div>
    </Page>
  );
}
