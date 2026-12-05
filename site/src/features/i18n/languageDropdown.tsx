import type { ReactElement } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { isLocale } from "@/paraglide/runtime.js";

import { getLocale, languageNames, locales, setLocale } from "./locale";

/**
 * The language menu's dropdown, its own chunk (see languageMenu.tsx), open as soon as it's shown:
 * it's only shown once the button's been clicked. Choosing a language sets the locale cookie and
 * reloads, so the text and the content both come back in that language.
 */
export default function LanguageDropdown({ children }: { children: ReactElement }) {
  const locale = getLocale();
  return (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={(value) => {
            if (isLocale(value) && value !== locale) {
              void setLocale(value);
            }
          }}
        >
          {locales.map((code) => (
            <DropdownMenuRadioItem key={code} value={code} lang={code}>
              {languageNames[code]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
