import { type PropsWithChildren, createContext, useContext, useState } from "react";
import { type Theme, themeCookie } from "./themeUtils";

type ThemeContextType = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

interface ThemeProviderProps extends PropsWithChildren {
  initialTheme: Theme;
}
export const ThemeProvider = ({ children, initialTheme }: ThemeProviderProps) => {
  const [theme, setThemeState] = useState(initialTheme);

  const setTheme = (newTheme: Theme) => {
    document.documentElement.classList.toggle("dark", newTheme === "dark");
    document.cookie = themeCookie(newTheme);
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
