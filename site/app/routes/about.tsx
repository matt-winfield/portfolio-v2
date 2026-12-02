import { json, type HeadersFunction, type LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { motion } from "framer-motion";

import { getContent } from "@/features/content/source.server";
import { ExperienceDateDisplay } from "@/features/experience/experienceDateDisplay";
import { yearsSince } from "@/features/experience/yearsSince";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { content, headers } = await getContent(request);
  const [experience, qualifications, startOfCareer] = await Promise.all([
    content.getExperience(),
    content.getQualifications(),
    content.getStartOfCareer(),
  ]);
  return json(
    { experience, qualifications, yearsOfExperience: yearsSince(startOfCareer) },
    { headers },
  );
};

export const headers: HeadersFunction = ({ loaderHeaders }) => loaderHeaders;

const animationVariants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
  },
};

export default function AboutPage() {
  const { experience, qualifications, yearsOfExperience } = useLoaderData<typeof loader>();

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
