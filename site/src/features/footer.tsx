import { Link } from "@tanstack/react-router";

import { ThemeSwitch } from "@/features/themes/themeSwitcher";

export const Footer = () => {
  return (
    <footer className="mt-20 border-t">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4 text-sm text-muted-foreground">
        <Link to="/privacy-policy" className="transition-colors hover:text-foreground">
          Privacy policy
        </Link>
        <ThemeSwitch />
      </div>
    </footer>
  );
};
