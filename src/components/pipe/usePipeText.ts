import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import type { Translate } from "@/lib/pipeDrawing/work";

const LANGUAGES = ["ru", "az", "en"];

/** Picks the current language from the calculation texts. */
export const usePipeText = (): Translate => {
  const { i18n } = useTranslation();
  const index = LANGUAGES.indexOf(i18n.resolvedLanguage ?? "en");
  return useCallback((texts) => texts[index] ?? texts[2], [index]);
};
