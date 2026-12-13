"use client";
// beui.dev/components/motion/theme-toggle

import { Moon, Sun } from "lucide-react";
import { useReducedMotion } from "motion/react";
import {
  type ComponentPropsWithoutRef,
  useCallback,
  useEffect,
  useState,
} from "react";
import { ActionSwapIcon } from "@/components/motion/action-swap";
import { useMessages } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type ThemeVariant = "rectangle" | "circle" | "circle-blur" | "blinds";

export type RectStart =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "center"
  | "bottom-up";

/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const themeToggleMessages = {
  switchToLight: "Switch to light mode",
  switchToDark: "Switch to dark mode",
};

export type ThemeToggleMessages = typeof themeToggleMessages;

export interface ThemeToggleProps
  extends Omit<ComponentPropsWithoutRef<"button">, "children" | "onClick"> {
  /** Animation variant. Default: "rectangle". */
  variant?: ThemeVariant;
  /** Origin direction for the reveal. Default: "bottom-up". */
  start?: RectStart;
  /** Classes merged onto the sun and moon icons. */
  iconClassName?: string;
  /** Override any built-in string. */
  labels?: Partial<ThemeToggleMessages>;
}

const RECT_FROM: Record<RectStart, string> = {
  "top-left":    "inset(0 100% 100% 0)",
  "top-right":   "inset(0 0 100% 100%)",
  "bottom-left": "inset(100% 100% 0 0)",
  "bottom-right":"inset(100% 0 0 100%)",
  center:        "inset(50% 50% 50% 50%)",
  "bottom-up":   "inset(100% 0 0 0)",
};

const CIRCLE_ORIGIN: Record<RectStart, string> = {
  "top-left":    "0% 0%",
  "top-right":   "100% 0%",
  "bottom-left": "0% 100%",
  "bottom-right":"100% 100%",
  center:        "50% 50%",
  "bottom-up":   "50% 100%",
};

type ResolvedTheme = "light" | "dark";

/** Read the theme the inline head script (themeBoot in inertia.ts) already
 *  applied: [data-theme] on <html>, falling back to prefers-color-scheme. */
function readTheme(): ResolvedTheme {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light" || attr === "dark") return attr;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Apply + persist, mirroring themeBoot (data-theme + .dark + localStorage). */
function applyTheme(theme: ResolvedTheme) {
  const el = document.documentElement;
  el.setAttribute("data-theme", theme);
  el.classList.toggle("dark", theme === "dark");
  el.style.backgroundColor = theme === "dark" ? "#151515" : "#fdfdfd";
  try {
    localStorage.setItem("theme", theme);
  } catch {
    /* ignore (private mode / SSR) */
  }
}

/** Local stand-in for next-themes' useTheme (same resolvedTheme/setTheme
 *  contract): this app already ships its own no-FOUC boot script, so no
 *  ThemeProvider is needed. resolvedTheme is undefined until mounted. */
function useLocalTheme() {
  const [resolvedTheme, setResolvedTheme] = useState<
    ResolvedTheme | undefined
  >(undefined);
  useEffect(() => {
    setResolvedTheme(readTheme());
  }, []);
  const setTheme = useCallback((next: ResolvedTheme) => {
    applyTheme(next);
    setResolvedTheme(next);
  }, []);
  return { resolvedTheme, setTheme };
}

export function useThemeToggle({
  variant = "rectangle",
  start = "bottom-up",
}: {
  /** Shape of the view transition reveal. Default: "rectangle" */
  variant?: ThemeVariant;
  /** Where the reveal starts. Ignored by "blinds". Default: "bottom-up" */
  start?: RectStart;
} = {}) {
  const { setTheme, resolvedTheme } = useLocalTheme();
  const reduce = useReducedMotion() ?? false;
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";

  const toggle = () => {
    const next = isDark ? "light" : "dark";

    if (reduce || !("startViewTransition" in document)) {
      setTheme(next);
      return;
    }

    const root = document.documentElement;

    if (variant === "rectangle") {
      root.style.setProperty("--beui-vt-from", RECT_FROM[start]);
      root.dataset.beuiVt = "rect";
    } else if (variant === "blinds") {
      // Slats sweep the whole viewport; there is no origin point to set.
      root.dataset.beuiVt = "blinds";
    } else {
      root.style.setProperty("--beui-vt-origin", CIRCLE_ORIGIN[start]);
      root.dataset.beuiVt = variant;
    }

    const vt = (
      document as Document & {
        startViewTransition(cb: () => void): { finished: Promise<void> };
      }
    ).startViewTransition(() => setTheme(next));

    vt.finished.finally(() => {
      delete root.dataset.beuiVt;
    });
  };

  return { isDark, mounted, toggle };
}

export function ThemeToggle({
  variant = "rectangle",
  start = "bottom-up",
  className,
  iconClassName,
  labels,
  ...rest
}: ThemeToggleProps) {
  const t = useMessages("themeToggle", themeToggleMessages, labels);
  const { isDark, mounted, toggle } = useThemeToggle({ variant, start });

  return (
    <button
      type="button"
      aria-label={t(mounted && isDark ? "switchToLight" : "switchToDark")}
      onClick={toggle}
      className={cn("flex items-center justify-center", className)}
      {...rest}
    >
      {mounted ? (
        <ActionSwapIcon
          value={isDark ? "dark" : "light"}
          animation="blur"
          className={iconClassName}
        >
          {isDark ? (
            <Sun className={iconClassName} />
          ) : (
            <Moon className={iconClassName} />
          )}
        </ActionSwapIcon>
      ) : (
        <span className={iconClassName} aria-hidden="true" />
      )}
    </button>
  );
}
