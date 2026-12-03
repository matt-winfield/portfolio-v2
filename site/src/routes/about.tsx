import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";

import { contentQueries } from "@/features/content/queries";
import { ExperienceDateDisplay } from "@/features/experience/experienceDateDisplay";

export const Route = createFileRoute("/about")({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(contentQueries.about()),
  component: AboutPage,
});

const animationVariants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
  },
};

function AboutPage() {
  const {
    data: { experience, qualifications, yearsOfExperience },
  } = useSuspenseQuery(contentQueries.about());

  return (
    <div className="container">
      <p className="mx-auto mb-8 mt-2 max-w-3xl text-center text-2xl text-muted-foreground sm:px-5">
        My name is Matt Winfield. I&apos;m a software developer with over {yearsOfExperience} years
        of experience. I&apos;m passionate about building high quality software, learning new
        technologies and helping others.
      </p>
      <div className="flex flex-col justify-center gap-10 sm:flex-row sm:items-start">
        <div className="flex flex-col items-center justify-center">
          <div className="mb-2 text-2xl">Experience</div>
          <motion.div
            initial="hidden"
            animate="visible"
            transition={{ staggerChildren: 0.1 }}
            className="flex w-fit flex-col gap-5"
          >
            {experience.map((role) => (
              <motion.div
                variants={animationVariants}
                key={role.id}
                className="rounded-md bg-card px-3 py-2 text-xl"
              >
                <div>{role.title}</div>
                <div className="flex flex-col text-sm text-muted-foreground">
                  <span>{role.company}</span>
                  <ExperienceDateDisplay startDate={role.startDate} endDate={role.endDate} />
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
        <div className="flex flex-col items-center justify-center">
          <div className="mb-2 text-2xl">Qualifications</div>
          <motion.div
            initial="hidden"
            animate="visible"
            transition={{ staggerChildren: 0.1 }}
            className="flex w-fit flex-col gap-5"
          >
            {qualifications.map((qualification) => (
              <motion.div
                variants={animationVariants}
                key={qualification.id}
                className="rounded-md bg-card px-3 py-2 text-xl"
              >
                <div>{qualification.title}</div>
                <div className="text-sm text-muted-foreground">
                  {qualification.grade} - {qualification.institution}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
