import { LanguagesIcon } from "lucide-react";
import { type ComponentProps, lazy, Suspense, useState } from "react";

import { Button } from "@/components/ui/button";
import { m } from "@/paraglide/messages.js";

import { getLocale, languageNames } from "./locale";

/**
 * Changes the site's language: the current language's code, opening a menu of every language
 * (named in itself). Lists whatever languages project.inlang/settings.json has.
 *
 * The menu (Radix's dropdown, about 25 KB) is on every page but rarely opened, so it loads only when
 * wanted: on hover, or on the first click, which opens it once loaded. Until then the page has a
 * plain button that looks the same.
 */
export function LanguageMenu() {
  const [opened, setOpened] = useState(false);
  const button = (
    <LanguageButton onPointerEnter={() => void loadDropdown()} onClick={() => setOpened(true)} />
  );
  if (!opened) {
    return button;
  }
  return (
    <Suspense fallback={button}>
      <LanguageDropdown>
        <LanguageButton />
      </LanguageDropdown>
    </Suspense>
  );
}

const loadDropdown = () => import("./languageDropdown");
const LanguageDropdown = lazy(loadDropdown);

function LanguageButton(props: ComponentProps<typeof Button>) {
  const locale = getLocale();
  return (
    <Button
      variant="ghost"
      size="sm"
      className="gap-1.5 text-muted-foreground"
      aria-label={m.language_menu_label({ language: languageNames[locale] })}
      aria-haspopup="menu"
      {...props}
    >
      <LanguagesIcon className="h-4 w-4" aria-hidden />
      <span className="text-xs font-medium uppercase">{locale}</span>
    </Button>
  );
}
