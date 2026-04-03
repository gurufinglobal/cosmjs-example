export type ThemeScale = {
  background: string;
  foreground: string;
  card: string;
  border: string;
  primary: string;
  secondary: string;
  muted: string;
  accent: string;
};

export type LinearThemeTokens = {
  source: string;
  extractedAt: string;
  light: ThemeScale;
  dark: ThemeScale;
};

export const linearThemeTokens: LinearThemeTokens = {
  source: "https://linear.app",
  extractedAt: "2026-03-23",
  light: {
    background: "#f7f8fb",
    foreground: "#15162f",
    card: "#ffffff",
    border: "#e5e8f0",
    primary: "#5e6ad2",
    secondary: "#f0f2f8",
    muted: "#7e8aa0",
    accent: "#ece9ff",
  },
  dark: {
    background: "#08090a",
    foreground: "#e6eaf2",
    card: "#11131a",
    border: "#232634",
    primary: "#7983ff",
    secondary: "#181b26",
    muted: "#9aa5bb",
    accent: "#1e2140",
  },
};
