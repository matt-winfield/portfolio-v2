import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";

import { Page, PageHeader, SectionHeading } from "@/components/page";
import { contentQueries } from "@/features/content/queries";
import { ExperienceDateDisplay } from "@/features/experience/experienceDateDisplay";
import { DepthPhoto } from "@/features/profilePhoto/depthPhoto";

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
    <Page wide>
      <PageHeader
        title="About"
        aside={
          <DepthPhoto
            sizes="(min-width: 640px) 144px, 88px"
            className="size-[88px] ring-1 ring-border sm:size-36"
          />
        }
      >
        <p>
          My name is Matt Winfield. I&apos;m a software developer with over {yearsOfExperience}{" "}
          years of experience. I&apos;m passionate about building high quality software, learning
          new technologies and helping others.
        </p>
      </PageHeader>
      <div className="grid gap-14 md:grid-cols-2 md:gap-12">
        <section>
          <SectionHeading>Experience</SectionHeading>
          <motion.ol
            initial="hidden"
            animate="visible"
            transition={{ staggerChildren: 0.06 }}
            className="divide-y border-y"
          >
            {experience.map((role) => (
              <motion.li variants={animationVariants} key={role.id} className="py-4">
                <div className="font-semibold">{role.title}</div>
                <div className="mt-1 flex flex-wrap justify-between gap-x-4 text-sm text-muted-foreground">
                  <span>{role.company}</span>
                  <span className="tabular-nums">
                    {role.startDate ? (
                      <ExperienceDateDisplay startDate={role.startDate} endDate={role.endDate} />
                    ) : (
                      "No start date yet"
                    )}
                  </span>
                </div>
              </motion.li>
            ))}
          </motion.ol>
        </section>
        <section>
          <SectionHeading>Qualifications</SectionHeading>
          <motion.ul
            initial="hidden"
            animate="visible"
            transition={{ staggerChildren: 0.06 }}
            className="divide-y border-y"
          >
            {qualifications.map((qualification) => (
              <motion.li variants={animationVariants} key={qualification.id} className="py-4">
                <div className="font-semibold">{qualification.title}</div>
                <div className="mt-1 flex flex-wrap justify-between gap-x-4 text-sm text-muted-foreground">
                  <span>{qualification.institution}</span>
                  <span>{qualification.grade}</span>
                </div>
              </motion.li>
            ))}
          </motion.ul>
        </section>
      </div>
    </Page>
  );
}
