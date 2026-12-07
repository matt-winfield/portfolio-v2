import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { MouseEvent } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Page, PageHeader } from "@/components/page";
import { RichText } from "@/components/richText";
import { contentQueries } from "@/features/content/queries";
import { TechnologyDisplay } from "@/features/technologyDisplay";
import { m } from "@/paraglide/messages.js";
import { cn } from "@/utils/misc";

const fallbackImageUrl = "/images/default-project-image.jpg";

export const Route = createFileRoute("/projects")({
  // ?project=<slug> selects a project, so each one has a shareable link
  validateSearch: z.object({ project: z.string().optional() }),
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(contentQueries.projects()),
  component: Projects,
});

function Projects() {
  const { data: projects } = useSuspenseQuery(contentQueries.projects());
  const { project: selected } = Route.useSearch();
  const activeProject = projects.some((project) => project.slug === selected)
    ? selected
    : projects[0]?.slug;

  return (
    <Page wide>
      <PageHeader title={m.projects_title()} />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col gap-8 md:flex-row md:gap-12"
      >
        <nav
          aria-label={m.projects_title()}
          className="-mx-5 flex shrink-0 gap-1 overflow-x-auto px-5 md:mx-0 md:w-48 md:flex-col md:overflow-visible md:px-0"
        >
          {projects.map((project) => (
            <Link
              key={project.slug}
              to="/projects"
              search={{ project: project.slug }}
              replace
              resetScroll={false}
              onClick={onProjectClick}
              className={cn(
                "whitespace-nowrap rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:text-foreground md:-ml-3",
                activeProject === project.slug && "bg-card text-foreground",
              )}
            >
              {project.name}
            </Link>
          ))}
        </nav>
        <div className="relative min-w-0 flex-1 overflow-hidden">
          {projects.map((project) => (
            <article
              key={project.slug}
              className={cn(
                "w-full transition-opacity",
                project.slug === activeProject
                  ? "opacity-100 delay-100 duration-300"
                  : "pointer-events-none absolute left-0 top-0 opacity-0 duration-200",
              )}
            >
              <h2 className="text-3xl font-bold tracking-tight">{project.name}</h2>
              <img
                className="mt-6 max-h-72 max-w-full rounded-md border"
                src={project.images.length > 0 ? `${project.images[0]?.url}` : fallbackImageUrl}
                alt={project.images[0]?.altText ?? project.name}
              />
              <div className="mt-6 flex flex-wrap gap-2 text-sm">
                {project.technologies.map((technology) => (
                  <TechnologyDisplay key={technology.name} technology={technology} />
                ))}
              </div>
              <div className="mt-4 leading-relaxed">
                <RichText nodes={project.body} />
              </div>
              {(project.codeUrl || project.demoUrl) && (
                <div className="mt-6 flex flex-row gap-3">
                  {project.codeUrl && (
                    <Button asChild variant="outline">
                      <a href={project.codeUrl}>
                        {m.projects_code()} <ArrowUpRight className="ml-1 h-4 w-4" />
                      </a>
                    </Button>
                  )}
                  {project.demoUrl && (
                    <Button asChild variant="outline">
                      <a href={project.demoUrl}>
                        {m.projects_demo()} <ArrowUpRight className="ml-1 h-4 w-4" />
                      </a>
                    </Button>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </motion.div>
    </Page>
  );
}

/** Scrolls the clicked project button into the centre, on mobile. */
function onProjectClick(event: MouseEvent<HTMLAnchorElement>) {
  if (matchMedia("(min-width: 768px)").matches) return;
  event.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
}
