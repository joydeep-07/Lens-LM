/**
 * Helpers for smooth, markdown-safe typewriter animation of chatbot replies.
 */

const getTargetDurationMs = (length) => {
  if (length <= 0) return 0;
  // Balanced sub-linear curve: graceful & readable for short replies,
  // silky and unhurried for medium/long answers.
  const raw = 580 + Math.sqrt(length) * 95;
  return Math.min(Math.max(raw, 680), 6800);
};

/**
 * Splits text into natural typing tokens (preserving all whitespace/newlines)
 * and builds a cumulative timestamp timeline for smooth playback.
 */
export const buildTypingTimeline = (text) => {
  if (!text) return { tokens: [], endTimes: [], totalDuration: 0 };

  const tokens = text.match(/\S+\s*|\s+/g) || [text];
  const weights = new Array(tokens.length);
  let totalWeight = 0;
  let inCodeBlock = false;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const fenceMatches = token.match(/```/g);
    if (fenceMatches && fenceMatches.length % 2 === 1) {
      inCodeBlock = !inCodeBlock;
    }

    let weight = Math.max(token.length, 1);

    if (!inCodeBlock) {
      if (/[.!?]["')\]]*\s+$/.test(token)) {
        weight += 4;
      } else if (/[,;:]["')\]]*\s+$/.test(token)) {
        weight += 1.5;
      }
      if (token.includes("\n")) {
        weight += 3;
      }
    } else {
      // Slightly brisker, even cadence inside code blocks.
      weight *= 0.85;
    }

    weights[i] = weight;
    totalWeight += weight;
  }

  const totalDuration = getTargetDurationMs(text.length);
  const scale = totalWeight > 0 ? totalDuration / totalWeight : 0;

  const endTimes = new Array(tokens.length);
  const endOffsets = new Array(tokens.length);
  let runningTime = 0;
  let runningOffset = 0;

  for (let i = 0; i < tokens.length; i++) {
    runningTime += weights[i] * scale;
    runningOffset += tokens[i].length;
    endTimes[i] = runningTime;
    endOffsets[i] = runningOffset;
  }

  return { endTimes, endOffsets, totalDuration };
};

/**
 * Binary searches the cumulative end-time array for the character offset
 * to display at a given elapsed time (in ms).
 */
export const getCharOffsetAtTime = (timeline, elapsedMs) => {
  const { endTimes, endOffsets } = timeline;
  const n = endTimes.length;
  if (n === 0 || elapsedMs <= 0) return 0;
  if (elapsedMs >= endTimes[n - 1]) return endOffsets[n - 1];

  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (endTimes[mid] < elapsedMs) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return endOffsets[lo];
};

/**
 * Closes open inline markdown markers (**bold**, *italic*, `code`) on a single
 * active line so formatting appears smoothly without popping at token end.
 */
const closeUnfinishedInlineLine = (line) => {
  if (!line) return line;

  // Strip trailing empty opening markers so raw symbols never flash alone.
  let cleaned = line;
  if (/(?:^|\s)(\*\*|`|\*)$/.test(cleaned)) {
    cleaned = cleaned.replace(/(\*\*|`|\*)$/, "");
  }

  const stack = [];
  let i = 0;
  const len = cleaned.length;

  // Skip leading markdown bullet marker (* item) so it isn't treated as italic.
  const bulletMatch = cleaned.match(/^(\s*\*\s+)/);
  if (bulletMatch) {
    i = bulletMatch[1].length;
  }

  while (i < len) {
    const ch = cleaned[i];
    const top = stack[stack.length - 1];

    if (ch === "`") {
      if (top === "`") {
        stack.pop();
      } else {
        stack.push("`");
      }
      i += 1;
      continue;
    }

    // Ignore emphasis markers while inside inline code.
    if (top === "`") {
      i += 1;
      continue;
    }

    if (ch === "*" && cleaned[i + 1] === "*") {
      if (top === "**") {
        stack.pop();
      } else {
        stack.push("**");
      }
      i += 2;
      continue;
    }

    if (ch === "*") {
      if (top === "*") {
        stack.pop();
      } else {
        stack.push("*");
      }
      i += 1;
      continue;
    }

    i += 1;
  }

  if (stack.length === 0) return cleaned;

  let suffix = "";
  for (let s = stack.length - 1; s >= 0; s--) {
    suffix += stack[s];
  }
  return cleaned + suffix;
};

/**
 * Makes a partial markdown string safe to render mid-animation by auto-closing
 * open fenced code blocks and trailing inline markers.
 */
export const sanitizeStreamingMarkdown = (partialText) => {
  if (!partialText) return "";

  let text = partialText;

  // Avoid flashing incomplete 1- or 2-backtick fence openers at line start.
  text = text.replace(/(^|\n)(`{1,2})$/, "$1");

  const fenceCount = (text.match(/```/g) || []).length;
  if (fenceCount % 2 === 1) {
    return `${text}\n\`\`\``;
  }

  const lastNewline = text.lastIndexOf("\n");
  if (lastNewline === -1) {
    return closeUnfinishedInlineLine(text);
  }

  const prefix = text.slice(0, lastNewline + 1);
  const lastLine = text.slice(lastNewline + 1);
  return prefix + closeUnfinishedInlineLine(lastLine);
};
