/**
 * Strips Markdown formatting, code blocks, links, tables, and raw symbols
 * so browser SpeechSynthesis reads AI responses naturally.
 */
export function cleanMarkdownForSpeech(markdown = "") {
  if (!markdown || typeof markdown !== "string") return "";

  let text = markdown;

  // Replace fenced code blocks with a concise spoken cue
  text = text.replace(/```[\s\S]*?```/g, " I have included a code snippet. ");

  // Remove HTML tags
  text = text.replace(/<[^>]+>/g, " ");

  // Convert markdown images ![alt](url) -> alt text (or remove)
  text = text.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1");

  // Convert markdown links [label](url) -> label
  text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");

  // Remove bare URLs
  text = text.replace(/https?:\/\/\S+/gi, "");

  // Remove table separator rows (|---|---|)
  text = text.replace(/^\|?[\s:-]+\|[\s|:-]+\|?$/gm, " ");

  // Replace table cell pipes with subtle pause
  text = text.replace(/\|/g, ", ");

  // Unwrap inline code backticks (`var` -> var)
  text = text.replace(/`([^`]*)`/g, "$1");

  // Remove horizontal rules
  text = text.replace(/^\s*([-*_]){3,}\s*$/gm, " ");

  // Remove heading markers (# ## ### ...)
  text = text.replace(/^\s{0,3}#{1,6}\s+/gm, "");

  // Remove blockquote markers
  text = text.replace(/^\s*>\s?/gm, "");

  // Remove bullet & numbered list markers
  text = text.replace(/^\s*[-*•+]\s+/gm, "");
  text = text.replace(/^\s*\d+\.\s+/gm, "");

  // Strip emphasis / strikethrough markers (preserve inner text)
  text = text.replace(/(\*\*\*|___)(.*?)\1/g, "$2");
  text = text.replace(/(\*\*|__)(.*?)\1/g, "$2");
  text = text.replace(/(?<!\w)(\*|_)(.*?)\1(?!\w)/g, "$2");
  text = text.replace(/~~(.*?)~~/g, "$1");

  // Clean stray markdown/symbol clutter
  text = text.replace(/[*_`~#\\]/g, "");

  // Decode basic HTML entities
  text = text
    .replace(/&amp;/g, "and")
    .replace(/&lt;/g, "less than")
    .replace(/&gt;/g, "greater than")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");

  // Turn line breaks into natural pauses
  text = text.replace(/\n{2,}/g, ". ");
  text = text.replace(/\n/g, ". ");

  // Normalize punctuation and whitespace
  text = text.replace(/\.\s*\./g, ".");
  text = text.replace(/,\s*\./g, ".");
  text = text.replace(/\s+([.,!?;:])/g, "$1");
  text = text.replace(/\s{2,}/g, " ");

  return text.trim();
}
