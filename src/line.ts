/**
 * Keep one output line on one line, so a value from a config, a CMS or a user
 * can never add a directive of its own: each run of line breaks (CR, LF, VT, FF,
 * NEL, U+2028, U+2029) becomes one space.
 */
export function singleLine(text: string): string {
  return text.replace(/[\n\v\f\r\u0085\u2028\u2029]+/g, " ");
}
