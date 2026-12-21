import { singleLine } from "../line.js";

/*
 * One robots.txt path pattern: "*" is any run of characters, a trailing "$"
 * anchors the end, and everything else is literal.
 */

/**
 * Prefix match, or a whole match when anchored with "$".
 *
 * A robots.txt is someone else's text, so this walks the literal parts from left
 * to right and never goes back: taking the first occurrence of each part is
 * always enough. "*" does not cross a line feed, and "$" also accepts one final
 * line feed, as in the PHP and Python packages.
 */
export function matches(pattern: string, path: string): boolean {
  const anchored = pattern.endsWith("$");
  const [first = "", ...parts] = (anchored ? pattern.slice(0, -1) : pattern).split("*");

  if (!path.startsWith(first)) return false;
  let position = first.length;
  if (parts.length === 0) {
    return !anchored || position === path.length || path.slice(position) === "\n";
  }

  let line = path;
  const end = path.indexOf("\n", position);
  if (end !== -1) {
    if (anchored && end !== path.length - 1) return false;
    line = path.slice(0, end);
  }

  const last = anchored ? (parts.pop() ?? "") : "";
  for (const part of parts) {
    const found = line.indexOf(part, position);
    if (found === -1) return false;
    position = found + part.length;
  }
  return line.length - position >= last.length && line.endsWith(last);
}

/** The longest rule wins, and length is counted in UTF-8 bytes. */
export function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

/**
 * Would this Allow win over the Disallow of a protected path, either for the
 * path itself or for everything under it?
 *
 * A narrower Allow, such as "/admin/public" under "/admin", does not count.
 */
export function reopens(allow: string, protectedPath: string): boolean {
  if (allow === protectedPath) return true;

  const rule = effective(allow);
  const guarded = effective(protectedPath);
  // The longest rule wins, so a shorter Allow never does.
  if (guarded === "" || byteLength(rule) < byteLength(guarded)) return false;

  const anchored = guarded.endsWith("$");
  const path = (anchored ? guarded.slice(0, -1) : guarded).split("*").join("");
  return (
    matches(rule, path) || (!anchored && (matches(rule, path + "/") || matches(rule, path + "?")))
  );
}

/**
 * The value a crawler reads from a rule line: no comment, no outer spaces, and
 * no needless percent-encoding ("%61" is "a").
 */
export function effective(pattern: string): string {
  const [rule = ""] = singleLine(String(pattern)).split("#", 1);
  return rule
    .trim()
    .replace(/%(2[DE]|3\d|[46][1-9A-F]|[57][\dA]|5F|7E)/gi, (_, hex: string) =>
      String.fromCharCode(Number.parseInt(hex, 16)),
    );
}
