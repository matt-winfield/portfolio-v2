import {
  json,
  type HeadersFunction,
  type LoaderFunctionArgs,
  type MetaFunction,
} from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";

import { ArticleSummary } from "@/features/blog/articleSummary";
import { getContent } from "@/features/content/source.server";
import { yearsSince } from "@/features/experience/yearsSince";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { content, headers } = await getContent(request);
  const [articles, startOfCareer] = await Promise.all([
    content.getArticles(),
    content.getStartOfCareer(),
  ]);
  return json({ articles, yearsOfExperience: yearsSince(startOfCareer) }, { headers });
};

export const headers: HeadersFunction = ({ loaderHeaders }) => loaderHeaders;

export const meta: MetaFunction = () => {
  return [
    {
      title: "Blog | Matt Winfield",
      description: "Matt Winfield's blog",
    },
  ];
};

export default function Blog() {
  const { articles, yearsOfExperience } = useLoaderData<typeof loader>();

  return (
    <div className="container flex flex-col items-center">
      <div className="flex w-full flex-col items-center justify-center gap-2">
        <h1 className="flex w-full flex-col gap-2 text-center text-5xl sm:flex-row sm:justify-center">
          <span>Matt Winfield</span>
          <span className="hidden sm:block"> - </span>
          <span className="text-3xl text-muted-foreground sm:text-5xl sm:text-foreground">
            Blog
          </span>
        </h1>
        <p className="my-1 max-w-2xl text-center text-2xl text-muted-foreground">
          I&apos;m a software engineer with over {yearsOfExperience} years of experience. I&apos;m
          passionate about building high quality software and always improving. This blog is where I
          share the things I&apos;ve learnt.
        </p>
      </div>
      <div className="my-3 flex w-full max-w-3xl flex-col gap-2">
        {articles.map((article) => (
          <ArticleSummary article={article} key={article.slug} />
        ))}
      </div>
    </div>
  );
}
