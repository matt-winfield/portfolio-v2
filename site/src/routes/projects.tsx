import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import type { MouseEvent } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Body } from "@/features/content/body";
import { contentQueries } from "@/features/content/queries";
import { TechnologyDisplay } from "@/features/technologyDisplay";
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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="container flex flex-col gap-5 overflow-hidden md:flex-row"
    >
      <div className="flex overflow-x-auto md:flex-col md:overflow-y-auto md:overflow-x-visible">
        {projects.map((project) => (
          <Button
            key={project.slug}
            asChild
            variant="secondary"
            className={cn(
              "mx-1 md:mx-0 md:my-1",
              activeProject === project.slug && "text-accent-foreground",
            )}
          >
            <Link
              to="/projects"
              search={{ project: project.slug }}
              replace
              resetScroll={false}
              onClick={onProjectClick}
            >
              {project.name}
            </Link>
          </Button>
        ))}
      </div>
      <div className="relative flex-1">
        {projects.map((project) => (
          <div
            key={project.slug}
            className={cn(
              "flex h-full w-full flex-col items-center transition-opacity",
              project.slug === activeProject
                ? "opacity-100 delay-100 duration-300"
                : "pointer-events-none absolute left-0 top-0 opacity-0 duration-200",
            )}
          >
            <div className="my-2 w-full text-center text-3xl">{project.name}</div>
            <img
              className="my-1 max-h-60 max-w-full"
              src={project.images.length > 0 ? `${project.images[0]?.url}` : fallbackImageUrl}
              alt={project.images[0]?.altText ?? project.name}
            />
            <div className="flex flex-wrap justify-center gap-1">
              {project.technologies.map((technology) => (
                <TechnologyDisplay key={technology.name} technology={technology} />
              ))}
            </div>
            <div>
              <Body body={project.body} />
            </div>
            <div className="my-1 flex flex-row gap-2 px-2">
              {project.codeUrl && (
                <Button asChild>
                  <a href={project.codeUrl} className="text-xl">
                    Code
                  </a>
                </Button>
              )}
              {project.demoUrl && (
                <Button asChild>
                  <a href={project.demoUrl} className="text-xl">
                    Demo
                  </a>
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/** Scrolls the clicked project button into the centre, on mobile. */
function onProjectClick(event: MouseEvent<HTMLAnchorElement>) {
  if (matchMedia("(min-width: 768px)").matches) return;
  event.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
}
