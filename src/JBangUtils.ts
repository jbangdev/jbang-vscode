import { TextDocument } from "vscode";
import { DEPS, isJBangHeader, JBANG_DIRECTIVES } from "./JBangDirectives";

export const SUPPORTED_LANGUAGES = [
  "java",
  "groovy",
  "kotlin",
  "jshell",
  "jbang",
];

export function isJBangFile(content: string | string[]): boolean {
  let lines: string[] = [];
  if (typeof content === "string" || content instanceof String) {
    lines = content.split(/\r?\n/);
  } else {
    lines = content as string[];
  }
  return lines.find(isJBangDirective) !== undefined;
}

export const DEPS_PREFIX = `${DEPS.prefix()} `;

/**
 * Line index where a new //DEPS line goes: below the last //DEPS line or the
 * JBang header within the first 100 lines.
 */
export function findDepsInsertLine(lines: string[]): number {
  let lastDepsIndex = 0;
  for (let index = 0; index < Math.min(lines.length, 100); index++) {
    const line = lines[index];
    if (line.startsWith(DEPS_PREFIX) || isJBangHeader(line)) {
      lastDepsIndex = index;
    }
  }
  return lastDepsIndex + 1;
}

export function isJBangDirective(line: string): boolean {
  //TODO: detect @Grab/@Grape
  return (
    isJBangHeader(line) ||
    JBANG_DIRECTIVES.find((directive) => {
      return directive.matches(line);
    }) !== undefined
  );
}

export function isGroovy(document: TextDocument): boolean {
  return (
    document.languageId === "groovy" || document.fileName.endsWith(".groovy")
  );
}

export function isKotlin(document: TextDocument): boolean {
  return (
    document.languageId === "kotlin" ||
    document.fileName.endsWith(".kt") ||
    document.fileName.endsWith(".kts")
  );
}

export function isJBangSupported(document: TextDocument): boolean {
  return (
    SUPPORTED_LANGUAGES.includes(document.languageId) ||
    isGroovy(document) ||
    isKotlin(document)
  );
}
