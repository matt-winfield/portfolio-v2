import { Button } from "@/components/ui/button";
import { MoonIcon, SunIcon } from "lucide-react";

import { m } from "@/paraglide/messages.js";

import { useTheme } from "./themeProvider";

export const ThemeSwitch = () => {
  const { theme, setTheme } = useTheme();

  const nextTheme = theme === "light" ? "dark" : "light";
  const modeIcon = {
    light: <SunIcon aria-hidden />,
    dark: <MoonIcon aria-hidden />,
  };
  const label = nextTheme === "dark" ? m.theme_switch_to_dark() : m.theme_switch_to_light();

  const onClick = () => {
    setTheme(nextTheme);
  };

  return (
    <Button onClick={onClick} variant="ghost" size="sm" aria-label={label} title={label}>
      {modeIcon[theme]}
    </Button>
  );
};
