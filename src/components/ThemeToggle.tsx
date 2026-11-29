import { Moon, Sun } from "lucide-react";
import { useSite } from "../i18n";

export default function ThemeToggle({
  theme,
  onChange,
}: {
  theme: "light" | "dark";
  onChange: (light: boolean) => void;
}) {
  const site = useSite();
  const label =
    theme === "light" ? site.ui.enableDarkTheme : site.ui.enableLightTheme;
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      title={label}
      onClick={() => onChange(theme === "dark")}
    >
      {theme === "light" ? (
        <Moon size={19} strokeWidth={1.6} aria-hidden="true" />
      ) : (
        <Sun size={20} strokeWidth={1.6} aria-hidden="true" />
      )}
    </button>
  );
}
