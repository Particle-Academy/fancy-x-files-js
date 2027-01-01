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

