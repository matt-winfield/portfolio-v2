import { Link } from "@tanstack/react-router";

import { RecordingToggle } from "@/features/analytics/recordingToggle";
import { LanguageMenu } from "@/features/i18n/languageMenu";
import { ThemeSwitch } from "@/features/themes/themeSwitcher";
import { m } from "@/paraglide/messages.js";

export const Footer = () => {
  return (
    <footer className="mt-20 border-t">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-4">
          <Link to="/privacy-policy" className="transition-colors hover:text-foreground">
            {m.footer_privacy_policy()}
          </Link>
          <RecordingToggle />
        </div>
        <div className="flex items-center gap-1">
          <LanguageMenu />
          <ThemeSwitch />
        </div>
      </div>
    </footer>
  );
};
