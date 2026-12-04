// @vitest-environment node
import { readFileSync } from "node:fs";

import settings from "../../../project.inlang/settings.json";

/**
 * Every language has every message, with the same variables and plural selectors as English.
 * Paraglide falls back to English for a missing message instead of failing, so this is what keeps
 * the translations complete.
 */
type Message =
  | string
  | { declarations?: string[]; selectors?: string[]; match: Record<string, string> }[];

const messages = (locale: string): Record<string, Message> => {
  const { $schema: _schema, ...rest } = JSON.parse(
    readFileSync(new URL(`../../../messages/${locale}.json`, import.meta.url), "utf8"),
  ) as Record<string, Message>;
  return rest;
};

const english = messages(settings.baseLocale);
const translations = settings.locales.filter((locale) => locale !== settings.baseLocale);

describe.each(translations)("%s", (locale) => {
  const translated = messages(locale);

  it("has exactly the English messages", () => {
    expect(Object.keys(translated).toSorted()).toEqual(Object.keys(english).toSorted());
  });

  it.each(Object.keys(english))("%s has the same variables and selectors", (key) => {
    const translation = translated[key];
    if (translation === undefined) return; // reported above
    expect(shape(translation)).toEqual(shape(english[key]!));
  });
});

/** A message's variables, declarations and selectors: what code passes it and how it varies */
function shape(message: Message) {
  const texts =
    typeof message === "string" ? [message] : message.flatMap((m) => Object.values(m.match));
  const variables = new Set(
    texts.flatMap((text) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1])),
  );
  return {
    variables: [...variables].toSorted(),
    declarations: typeof message === "string" ? [] : message.flatMap((m) => m.declarations ?? []),
    selectors: typeof message === "string" ? [] : message.flatMap((m) => m.selectors ?? []),
  };
}
