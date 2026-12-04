import { easeInOut, motion, useAnimate, useMotionTemplate, useMotionValue } from "framer-motion";
import { useEffect } from "react";

import { DepthPhoto } from "@/features/profilePhoto/depthPhoto";
import { m } from "@/paraglide/messages.js";

export const AnimatedGradients = () => {
  const [scope, animate] = useAnimate();
  const x1 = useMotionValue(90);
  const y1 = useMotionValue(80);
  const x2 = useMotionValue(10);
  const y2 = useMotionValue(20);
  const background = useMotionTemplate`radial-gradient(at ${x1}% ${y1}%, rgb(240, 109, 0), transparent 70%),
        radial-gradient(at ${x2}% ${y2}%, rgb(62, 245, 220), transparent 70%)`;

  useEffect(() => {
    animate(x1, 55, {
      repeat: Infinity,
      repeatType: "reverse",
      ease: easeInOut,
      duration: 5,
    });

    animate(y1, 20, {
      repeat: Infinity,
      repeatType: "reverse",
      ease: easeInOut,
      duration: 10,
    });

    animate(x2, 40, {
      repeat: Infinity,
      repeatType: "reverse",
      ease: easeInOut,
      duration: 8,
    });

    animate(y2, 80, {
      repeat: Infinity,
      repeatType: "reverse",
      ease: easeInOut,
      duration: 12,
    });
  }, [animate, x1, y1, x2, y2]);

  return (
    <div className="h-full w-full overflow-hidden">
      <motion.div
        className="fixed left-0 top-0 -z-10 h-full w-full"
        ref={scope}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        style={{
          background,
        }}
      />
      <div className="container flex h-full items-center justify-center md:justify-start">
        <div className="flex flex-col items-center gap-6 md:flex-row md:gap-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            <DepthPhoto
              priority
              sizes="(min-width: 768px) 188px, 130px"
              className="size-[130px] ring-1 ring-white/25 md:size-[188px]"
            />
          </motion.div>
          <div className="flex flex-col items-center md:items-start">
            <h1 className="text-center text-5xl font-bold tracking-tight md:text-left md:text-7xl">
              Matt Winfield
            </h1>
            <p className="mt-2 text-center text-2xl font-medium text-foreground/70 md:text-left md:text-3xl">
              {m.home_role()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SidebarGradient = () => {
  const [scope, animate] = useAnimate();
  const opacity = useMotionValue(0);
  const background = useMotionTemplate`radial-gradient(at 100% 100%, rgba(62, 245, 220, ${opacity}), transparent 70%)`;

  useEffect(() => {
    animate(opacity, 0.3, {
      repeat: Infinity,
      repeatType: "reverse",
      ease: easeInOut,
      duration: 5,
    });
  }, [animate, opacity]);

  return (
    <motion.div
      className="absolute left-0 top-0 -z-10 h-full w-full"
      ref={scope}
      style={{
        background,
      }}
    />
  );
};
