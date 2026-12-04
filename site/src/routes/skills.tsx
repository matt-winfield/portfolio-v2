import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";

import { Page, PageHeader } from "@/components/page";
import { contentQueries } from "@/features/content/queries";
import { TechnologyDisplay } from "@/features/technologyDisplay";
import { m } from "@/paraglide/messages.js";

export const Route = createFileRoute("/skills")({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(contentQueries.technologies()),
  component: Skills,
});

const skillsVariants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
  },
};

const MotionTechnologyDisplay = motion.create(TechnologyDisplay);

function Skills() {
  const { data: technologies } = useSuspenseQuery(contentQueries.technologies());
  return (
    <Page>
      <PageHeader title={m.skills_title()} />
      <motion.div
        initial="hidden"
        animate="visible"
        transition={{ staggerChildren: 0.04 }}
        className="flex flex-wrap gap-2.5"
      >
        {technologies.map((technology) => (
          <MotionTechnologyDisplay
            key={technology.name}
            variants={skillsVariants}
            technology={technology}
          />
        ))}
      </motion.div>
    </Page>
  );
}
