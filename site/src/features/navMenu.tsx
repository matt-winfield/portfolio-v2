import { Link, type LinkProps } from "@tanstack/react-router";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

import { m } from "@/paraglide/messages.js";

const NavLink = ({ children, to }: { children: ReactNode; to: LinkProps["to"] }) => (
  <Link
    to={to}
    className="relative py-1 text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground"
  >
    {({ isActive }) => (
      <>
        {children}
        {isActive && (
          <motion.div
            layoutId="nav-highlight"
            transition={{ duration: 0.2 }}
            className="absolute -bottom-px left-0 h-0.5 w-full bg-accent-foreground"
          />
        )}
      </>
    )}
  </Link>
);

/** The header on every page but the homepage: the name (linking home) and the sections. */
export const NavMenu = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-5 sm:justify-between"
    >
      <Link
        to="/"
        className="font-bold tracking-tight transition-colors hover:text-accent-foreground"
      >
        Matt Winfield
      </Link>
      <nav className="flex items-center gap-5 sm:gap-7">
        <NavLink to="/blog">{m.nav_blog()}</NavLink>
        <NavLink to="/about">{m.nav_about()}</NavLink>
        <NavLink to="/projects">{m.nav_projects()}</NavLink>
        <NavLink to="/skills">{m.nav_skills()}</NavLink>
      </nav>
    </motion.div>
  );
};
