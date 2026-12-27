import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

const LINK_CLASS =
  "font-medium text-[var(--chat-accent,var(--google-blue))] underline decoration-[var(--chat-accent,var(--google-blue))]/40 underline-offset-2 transition-opacity hover:opacity-80";

/**
 * Splits a raw markdown string into structured blocks once so progressive
 * character-by-character rendering (PaulHere style) never flashes raw syntax
 * and never pre-allocates untyped space.
 */
function parseInlineTokens(text) {
  const nodes = [];
  if (!text) return nodes;

  const tokenRe =
    /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\((?:https?:\/\/|mailto:|tel:|\/|#)[^)]+\)|\\\|)/g;

  let lastIndex = 0;
  let match;
  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }

    const token = match[0];
    if (token === "\\|") {
      nodes.push({ type: "text", value: "|" });
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push({
        type: "bold",
        children: parseInlineTokens(token.slice(2, -2)),
      });
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push({
        type: "italic",
        children: parseInlineTokens(token.slice(1, -1)),
      });
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push({ type: "code", value: token.slice(1, -1) });
    } else {
      const linkMatch = token.match(
        /^\[([^\]]+)\]\(((?:https?:\/\/|mailto:|tel:|\/|#)[^)]+)\)$/,
      );
      if (linkMatch) {
        nodes.push({
          type: "link",
          href: linkMatch[2],
          children: parseInlineTokens(linkMatch[1]),
        });
      } else {
        nodes.push({ type: "text", value: token });
      }
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push({ type: "text", value: text.slice(lastIndex) });
  }

  return nodes;
}

function parseMarkdownBlocks(rawText) {
  if (!rawText) return [];

  const sanitized = rawText
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/\u00A0/g, " ")
    .replace(/\r\n?/g, "\n");

  const blocks = [];
  const parts = sanitized.split(/(```[\s\S]*?```)/g);

  for (const part of parts) {
    if (!part) continue;

    // Fenced code block
    if (part.startsWith("```") && part.endsWith("```")) {
      const inner = part.slice(3, -3).replace(/^\n/, "").replace(/\n$/, "");
      const lines = inner.split("\n");
      const firstLine = (lines[0] || "").trim();
      let language = "code";
      let code = inner;

      if (firstLine && !firstLine.includes(" ") && lines.length > 1) {
        language = firstLine;
        code = lines.slice(1).join("\n");
      }

      blocks.push({ type: "code-block", language, code });
      continue;
    }

    const lines = part.split("\n");
    let listBlock = null;

    const flushList = () => {
      if (listBlock && listBlock.items.length > 0) {
        blocks.push(listBlock);
      }
      listBlock = null;
    };

    let idx = 0;
    while (idx < lines.length) {
      const line = lines[idx].trim();

      if (!line) {
        flushList();
        idx++;
        continue;
      }

      // Horizontal rule
      if (/^([-*_])(?:\s*\1){2,}$/.test(line)) {
        flushList();
        blocks.push({ type: "hr" });
        idx++;
        continue;
      }

      // Heading
      const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
      if (headingMatch) {
        flushList();
        blocks.push({
          type: "heading",
          level: headingMatch[1].length,
          children: parseInlineTokens(headingMatch[2].trim()),
        });
        idx++;
        continue;
      }

      // Blockquote
      if (line.startsWith(">")) {
        flushList();
        const quoteLines = [];
        while (idx < lines.length && lines[idx].trim().startsWith(">")) {
          quoteLines.push(lines[idx].trim().replace(/^>\s?/, ""));
          idx++;
        }
        blocks.push({
          type: "blockquote",
          blocks: quoteLines
            .filter((q) => q.length > 0)
            .map((q) => ({ type: "paragraph", children: parseInlineTokens(q) })),
        });
        continue;
      }

      // Table
      if (line.startsWith("|") && line.endsWith("|")) {
        flushList();
        const tableLines = [];
        while (
          idx < lines.length &&
          lines[idx].trim().startsWith("|") &&
          lines[idx].trim().endsWith("|")
        ) {
          tableLines.push(lines[idx].trim());
          idx++;
        }

        const parsedRows = [];
        tableLines.forEach((tLine) => {
          const cells = tLine
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split(/(?<!\\)\|/)
            .map((c) => c.replace(/\\\|/g, "|").trim());
          if (cells.every((c) => /^[-:\s]+$/.test(c))) return;
          parsedRows.push(cells.map((c) => parseInlineTokens(c)));
        });

        if (parsedRows.length > 0) {
          blocks.push({
            type: "table",
            headers: parsedRows[0],
            rows: parsedRows.slice(1),
          });
        }
        continue;
      }

      // List item
      const ulMatch = line.match(/^[-*•+]\s+(.*)$/);
      const olMatch = line.match(/^(\d+)\.\s+(.*)$/);
      if (ulMatch || olMatch) {
        const listType = ulMatch ? "unordered-list" : "ordered-list";
        const start = olMatch ? Number(olMatch[1]) || 1 : 1;
        const itemText = ulMatch ? ulMatch[1] : olMatch[2];

        if (!listBlock || listBlock.type !== listType) {
          flushList();
          listBlock = { type: listType, start, items: [] };
        }
        listBlock.items.push(parseInlineTokens(itemText.trim()));
        idx++;
        continue;
      }

      // Paragraph
      flushList();
      blocks.push({
        type: "paragraph",
        children: parseInlineTokens(line),
      });
      idx++;
    }

    flushList();
  }

  return blocks;
}

function countInlineChars(nodes) {
  let total = 0;
  for (const node of nodes) {
    if (node.type === "text" || node.type === "code") {
      total += node.value.length;
    } else if (node.children) {
      total += countInlineChars(node.children);
    }
  }
  return total;
}

function countBlockChars(blocks) {
  let total = 0;
  for (const block of blocks) {
    switch (block.type) {
      case "hr":
        total += 1;
        break;
      case "code-block":
        total += Math.max(1, block.code.length);
        break;
      case "heading":
      case "paragraph":
        total += countInlineChars(block.children);
        break;
      case "blockquote":
        total += countBlockChars(block.blocks);
        break;
      case "unordered-list":
      case "ordered-list":
        for (const item of block.items) {
          total += countInlineChars(item);
        }
        break;
      case "table":
        for (const h of block.headers) total += countInlineChars(h);
        for (const r of block.rows) {
          for (const c of r) total += countInlineChars(c);
        }
        break;
      default:
        break;
    }
  }
  return total;
}

function renderInlineWithCursor(nodes, cursor, keyPrefix) {
  const out = [];

  for (let i = 0; i < nodes.length; i++) {
    if (cursor.remaining <= 0) break;
    const node = nodes[i];
    const key = `${keyPrefix}-${i}`;

    if (node.type === "text") {
      const slice =
        cursor.remaining === Infinity
          ? node.value
          : node.value.slice(0, cursor.remaining);
      if (!slice) break;
      if (cursor.remaining !== Infinity) cursor.remaining -= slice.length;
      out.push(slice);
    } else if (node.type === "code") {
      const slice =
        cursor.remaining === Infinity
          ? node.value
          : node.value.slice(0, cursor.remaining);
      if (!slice) break;
      if (cursor.remaining !== Infinity) cursor.remaining -= slice.length;
      out.push(
        <code
          key={key}
          className="rounded-md border border-[var(--border-subtle,var(--border-light))] bg-[var(--bg-code,var(--bg-secondary))] px-1.5 py-0.5 font-mono text-[13px] text-[var(--text-primary,var(--text-main))]"
        >
          {slice}
        </code>,
      );
    } else if (node.type === "bold") {
      const children = renderInlineWithCursor(node.children, cursor, key);
      if (children.length > 0) {
        out.push(
          <strong key={key} className="font-semibold">
            {children}
          </strong>,
        );
      }
    } else if (node.type === "italic") {
      const children = renderInlineWithCursor(node.children, cursor, key);
      if (children.length > 0) {
        out.push(
          <em key={key} className="italic">
            {children}
          </em>,
        );
      }
    } else if (node.type === "link") {
      const children = renderInlineWithCursor(node.children, cursor, key);
      if (children.length > 0) {
        const isExternal = /^https?:\/\//i.test(node.href);
        out.push(
          <a
            key={key}
            href={node.href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className={LINK_CLASS}
          >
            {children}
          </a>,
        );
      }
    }
  }

  return out;
}

function renderBlocksWithCursor(
  blocks,
  cursor,
  keyPrefix = "blk",
  syntaxHighlighting = true,
) {
  const elements = [];

  for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
    if (cursor.remaining <= 0) break;

    const block = blocks[bIdx];
    const key = `${keyPrefix}-${bIdx}`;

    switch (block.type) {
      case "hr": {
        if (cursor.remaining !== Infinity) cursor.remaining -= 1;
        elements.push(
          <hr
            key={key}
            className="my-3 border-0 border-t border-[var(--border-subtle,var(--border-light))]"
          />,
        );
        break;
      }

      case "heading": {
        const children = renderInlineWithCursor(block.children, cursor, key);
        if (children.length === 0) break;
        const levelClass =
          block.level === 1
            ? "mt-4 mb-2 text-base font-semibold tracking-tight text-[var(--text-primary,var(--text-main))] first:mt-0"
            : block.level === 2
              ? "mt-3.5 mb-1.5 text-[15px] font-semibold text-[var(--text-primary,var(--text-main))] first:mt-0"
              : "mt-3 mb-1 text-sm font-semibold text-[var(--text-primary,var(--text-main))] first:mt-0";
        elements.push(
          <p key={key} className={levelClass}>
            {children}
          </p>,
        );
        break;
      }

      case "code-block": {
        const codeSlice =
          cursor.remaining === Infinity
            ? block.code
            : block.code.slice(0, cursor.remaining);
        if (block.code.length === 0 && cursor.remaining > 0) {
          if (cursor.remaining !== Infinity) cursor.remaining -= 1;
        } else if (codeSlice.length === 0) {
          break;
        } else if (cursor.remaining !== Infinity) {
          cursor.remaining -= codeSlice.length;
        }
        elements.push(
          <CodeBlock
            key={key}
            language={block.language}
            code={codeSlice}
            syntaxHighlighting={syntaxHighlighting}
          />,
        );
        break;
      }

      case "blockquote": {
        const nested = renderBlocksWithCursor(
          block.blocks,
          cursor,
          `${key}-q`,
          syntaxHighlighting,
        );
        if (nested.length > 0) {
          elements.push(
            <blockquote
              key={key}
              className="my-2.5 border-l-2 border-[var(--chat-accent,var(--border-light))]/50 pl-3.5 text-[var(--text-muted)]"
            >
              {nested}
            </blockquote>,
          );
        }
        break;
      }

      case "table": {
        const headerCells = [];
        for (let hIdx = 0; hIdx < block.headers.length; hIdx++) {
          const cellNodes =
            cursor.remaining > 0
              ? renderInlineWithCursor(
                  block.headers[hIdx],
                  cursor,
                  `${key}-th-${hIdx}`,
                )
              : [];
          headerCells.push(
            <th
              key={hIdx}
              className="px-3 py-2 text-left font-semibold text-[var(--text-primary,var(--text-main))]"
            >
              {cellNodes}
            </th>,
          );
        }

        const bodyRows = [];
        for (let rIdx = 0; rIdx < block.rows.length; rIdx++) {
          if (cursor.remaining <= 0) break;
          const row = block.rows[rIdx];
          const rowCells = [];
          let rowHasContent = false;

          for (let cIdx = 0; cIdx < block.headers.length; cIdx++) {
            const cellNodes =
              cursor.remaining > 0
                ? renderInlineWithCursor(
                    row[cIdx] ?? [],
                    cursor,
                    `${key}-td-${rIdx}-${cIdx}`,
                  )
                : [];
            if (cellNodes.length > 0) rowHasContent = true;
            rowCells.push(
              <td
                key={cIdx}
                className="px-3 py-2 align-top text-[var(--text-secondary,var(--text-main))]"
              >
                {cellNodes}
              </td>,
            );
          }

          if (rowHasContent) {
            bodyRows.push(
              <tr
                key={rIdx}
                className="border-b border-[var(--border-subtle,var(--border-light))] last:border-b-0"
              >
                {rowCells}
              </tr>,
            );
          }
        }

        elements.push(
          <div
            key={key}
            className="my-2.5 overflow-x-auto rounded-xl border border-[var(--border-subtle,var(--border-light))] bg-[var(--bg-main)]"
          >
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle,var(--border-light))] bg-[var(--bg-secondary)]">
                  {headerCells}
                </tr>
              </thead>
              {bodyRows.length > 0 && <tbody>{bodyRows}</tbody>}
            </table>
          </div>,
        );
        break;
      }

      case "unordered-list": {
        const renderedItems = [];
        for (let iIdx = 0; iIdx < block.items.length; iIdx++) {
          if (cursor.remaining <= 0) break;
          const nodes = renderInlineWithCursor(
            block.items[iIdx],
            cursor,
            `${key}-ul-${iIdx}`,
          );
          if (nodes.length > 0) {
            renderedItems.push(
              <li key={iIdx} className="pl-1 leading-relaxed">
                {nodes}
              </li>,
            );
          }
        }
        if (renderedItems.length > 0) {
          elements.push(
            <ul
              key={key}
              className="my-2 list-disc space-y-1.5 pl-5 marker:text-[var(--chat-accent,var(--accent-primary))]/75"
            >
              {renderedItems}
            </ul>,
          );
        }
        break;
      }

      case "ordered-list": {
        const renderedItems = [];
        for (let iIdx = 0; iIdx < block.items.length; iIdx++) {
          if (cursor.remaining <= 0) break;
          const nodes = renderInlineWithCursor(
            block.items[iIdx],
            cursor,
            `${key}-ol-${iIdx}`,
          );
          if (nodes.length > 0) {
            renderedItems.push(
              <li key={iIdx} className="pl-1 leading-relaxed">
                {nodes}
              </li>,
            );
          }
        }
        if (renderedItems.length > 0) {
          elements.push(
            <ol
              key={key}
              start={block.start !== 1 ? block.start : undefined}
              className="my-2 list-decimal space-y-1.5 pl-5 marker:font-medium marker:text-[var(--chat-accent,var(--accent-primary))]/80"
            >
              {renderedItems}
            </ol>,
          );
        }
        break;
      }

      case "paragraph": {
        const nodes = renderInlineWithCursor(block.children, cursor, key);
        if (nodes.length > 0) {
          elements.push(
            <p
              key={key}
              className="mb-2.5 leading-relaxed text-[var(--text-primary,var(--text-main))] last:mb-0"
            >
              {nodes}
            </p>,
          );
        }
        break;
      }

      default:
        break;
    }
  }

  return elements;
}

// Lightweight zero-dependency syntax tokenizer for code blocks.
const CODE_TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|return|if|else|for|while|switch|case|break|continue|import|export|from|default|class|extends|new|async|await|try|catch|finally|throw|true|false|null|undefined|def|elif|pass|with|as|lambda|yield|select|where|insert|update|delete|public|private|static|void|int|float|string|boolean)\b|\b\d+(?:\.\d+)?\b)/g;

const highlightCodeLine = (code) => {
  const tokens = [];
  let lastIdx = 0;
  let match;
  CODE_TOKEN_RE.lastIndex = 0;

  while ((match = CODE_TOKEN_RE.exec(code)) !== null) {
    if (match.index > lastIdx) {
      tokens.push(code.slice(lastIdx, match.index));
    }
    const tok = match[0];
    let cls = "text-[var(--chat-accent,var(--google-blue))] font-medium";
    if (tok.startsWith("//") || tok.startsWith("/*") || tok.startsWith("#")) {
      cls = "text-[var(--text-muted)] italic";
    } else if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith("`")) {
      cls = "text-[#34d399]";
    } else if (/^\d/.test(tok)) {
      cls = "text-[#fbbf24]";
    }
    tokens.push(
      <span key={`${match.index}-${tok.length}`} className={cls}>
        {tok}
      </span>,
    );
    lastIdx = match.index + tok.length;
  }

  if (lastIdx < code.length) {
    tokens.push(code.slice(lastIdx));
  }
  return tokens;
};

const CodeBlock = ({ language, code, syntaxHighlighting = true }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-3 overflow-hidden rounded-2xl border border-[var(--border-subtle,var(--border-light))] bg-[var(--bg-main)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle,var(--border-light))] bg-[var(--bg-secondary)] px-3.5 py-1.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code snippet"
          title="Copy code"
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover,var(--bg-card))] hover:text-[var(--text-primary,var(--text-main))]"
        >
          {copied ? (
            <>
              <Check size={12} className="text-[var(--google-green)]" />
              <span className="text-[var(--google-green)]">Copied</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-[var(--text-primary,var(--text-main))] whitespace-pre">
        <code>{syntaxHighlighting ? highlightCodeLine(code) : code}</code>
      </pre>
    </div>
  );
};

/**
 * Progressive Markdown renderer mirroring PaulHere's ChatMessageContent:
 * reveals blocks, formatting, and text character-by-character without
 * pre-allocating space for untyped content or flashing raw markdown syntax.
 */
const RenderText = React.memo(
  ({
    text,
    animateTypewriter = false,
    onTypewriterProgress,
    onTypewriterComplete,
    markdownRendering = true,
    codeSyntaxHighlighting = true,
  }) => {
    const blocks = useMemo(() => parseMarkdownBlocks(text), [text]);
    const totalChars = useMemo(
      () => (markdownRendering ? countBlockChars(blocks) : (text || "").length),
      [blocks, markdownRendering, text],
    );

    const [revealedState, setRevealedState] = useState(() => ({
      text,
      count: animateTypewriter ? 0 : totalChars,
    }));

    const revealedChars =
      revealedState.text === text ? revealedState.count : 0;

    const completedCallbackRef = useRef(onTypewriterComplete);
    const progressCallbackRef = useRef(onTypewriterProgress);
    const hasCompletedRef = useRef(false);

    useEffect(() => {
      completedCallbackRef.current = onTypewriterComplete;
    }, [onTypewriterComplete]);

    useEffect(() => {
      progressCallbackRef.current = onTypewriterProgress;
    }, [onTypewriterProgress]);

    useEffect(() => {
      if (!animateTypewriter) {
        hasCompletedRef.current = false;
        return undefined;
      }

      hasCompletedRef.current = false;

      let rafId = 0;
      let lastTime = performance.now();
      let currentFloat = 0;
      let lastCommitted = -1;

      // Exact PaulHere adaptive speed: crisp for short replies, smooth for long ones
      const charsPerSecond = Math.min(420, Math.max(120, totalChars / 3.2));

      const tick = (now) => {
        if (totalChars === 0) {
          setRevealedState({ text, count: 0 });
          if (!hasCompletedRef.current) {
            hasCompletedRef.current = true;
            completedCallbackRef.current?.();
          }
          return;
        }

        const dt = Math.min(64, Math.max(0, now - lastTime));
        lastTime = now;

        currentFloat = Math.min(
          totalChars,
          currentFloat + (dt / 1000) * charsPerSecond,
        );
        const nextInt = Math.floor(currentFloat);

        if (nextInt > lastCommitted) {
          lastCommitted = nextInt;
          setRevealedState({ text, count: nextInt });
          progressCallbackRef.current?.();
        }

        if (nextInt >= totalChars) {
          if (!hasCompletedRef.current) {
            hasCompletedRef.current = true;
            completedCallbackRef.current?.();
          }
          return;
        }

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);

      return () => {
        cancelAnimationFrame(rafId);
      };
    }, [text, animateTypewriter, totalChars]);

    const effectiveBudget = animateTypewriter ? revealedChars : Infinity;
    const elements = useMemo(() => {
      if (!text) return null;
      if (!markdownRendering) {
        const plainSlice =
          effectiveBudget === Infinity ? text : text.slice(0, effectiveBudget);
        return (
          <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
            {plainSlice}
          </p>
        );
      }
      const cursor = { remaining: effectiveBudget };
      return renderBlocksWithCursor(
        blocks,
        cursor,
        "blk",
        codeSyntaxHighlighting,
      );
    }, [text, blocks, effectiveBudget, markdownRendering, codeSyntaxHighlighting]);

    if (!text) return null;

    return (
      <div className="break-words [overflow-wrap:anywhere] text-[14.5px] leading-[1.68] text-[var(--text-primary,var(--text-main))] md:text-[15px]">
        {elements}
      </div>
    );
  },
);

RenderText.displayName = "RenderText";

export default RenderText;
