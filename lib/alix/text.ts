/**
 * House style: no dash characters in visible text. Applied to every reply
 * Alix sends, including whatever a language model writes. Words that carry
 * a URL or an email address are left alone so links still work.
 */
export function noDashes(text: string): string {
  return text
    .split(/(\s+)/)
    .map((w) => {
      if (/https?:\/\/|@/.test(w)) return w;
      return w
        .replace(/[‒–—―−]/g, ",")
        .replace(/(\d)\s*-\s*(\d)/g, "$1 to $2")
        .replace(/([A-Za-z])-(?=[A-Za-z])/g, "$1 ")
        .replace(/^-+$/, ",")
        .replace(/-/g, " ");
    })
    .join("")
    .replace(/\s+,/g, ",")
    .replace(/,\s*,/g, ",")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

/** Strip the markdown a model may add; the drawer renders plain text. */
export function plain(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/^#+\s*/gm, "")
    .replace(/^\s*[*•]\s+/gm, "· ")
    .replace(/`([^`]+)`/g, "$1");
}

export const EMAIL_RE = /[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>().,;:]{2,}/;
