import { json, type HeadersFunction, type LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { motion } from "framer-motion";

import { getContent } from "@/features/content/source.server";
import { TechnologyDisplay } from "@/features/technologyDisplay";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { content, headers } = await getContent(request);
  return json({ technologies: await content.getTechnologies() }, { headers });
};

export const headers: HeadersFunction = ({ loaderHeaders }) => loaderHeaders;

const skillsVariants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
  },
};

const MotionTechnologyDisplay = motion(TechnologyDisplay);

export default function Skills() {
  const { technologies } = useLoaderData<typeof loader>();
  return (
    <div className="container">
      <div className="flex flex-col items-center justify-center">
        <h1 className="mb-3 mt-2 text-4xl font-bold md:mb-5">My Skills</h1>
        <motion.div
          initial="hidden"
          animate="visible"
          transition={{ staggerChildren: 0.1 }}
          className="flex max-w-3xl flex-wrap items-center justify-center gap-3 text-lg md:gap-5 md:text-xl"
        >
          {technologies.map((technology) => (
            <MotionTechnologyDisplay
              key={technology.name}
              variants={skillsVariants}
              technology={technology}
            />
          ))}
        </motion.div>
      </div>
    </div>
  );
}
