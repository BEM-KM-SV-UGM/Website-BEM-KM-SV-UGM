import { Fragment } from "react";

/**
 * Mengubah teks artikel (Markdown ringan) menjadi blok terstruktur yang aman
 * tanpa dangerouslySetInnerHTML: heading, paragraph, bullet list, ordered list, blockquote.
 */
export function parseArticleBlocks(input) {
  const lines = Array.isArray(input)
    ? input
    : String(input || "")
        .split(/\r?\n/)
        .map((l) => l.trimEnd());

  const blocks = [];
  let listBuffer = null;

  const flushList = () => {
    if (listBuffer && listBuffer.items.length > 0) {
      blocks.push(listBuffer);
    }
    listBuffer = null;
  };

  for (const rawLine of lines) {
    const line = String(rawLine || "").trim();
    if (!line) {
      flushList();
      continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (!listBuffer || listBuffer.type !== "ul") {
        flushList();
        listBuffer = { type: "ul", items: [] };
      }
      listBuffer.items.push(bulletMatch[1].trim());
      continue;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      if (!listBuffer || listBuffer.type !== "ol") {
        flushList();
        listBuffer = { type: "ol", items: [] };
      }
      listBuffer.items.push(orderedMatch[1].trim());
      continue;
    }

    flushList();

    if (line.startsWith("### ")) {
      blocks.push({ type: "h3", text: line.slice(4).trim() });
    } else if (line.startsWith("## ")) {
      blocks.push({ type: "h2", text: line.slice(3).trim() });
    } else if (line.startsWith("> ")) {
      blocks.push({ type: "quote", text: line.slice(2).trim() });
    } else {
      blocks.push({ type: "p", text: line });
    }
  }

  flushList();
  return blocks;
}

const INLINE_TOKEN_RE =
  /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|_[^_\n]+_|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;

/**
 * Render inline formatting (**bold**, *italic*, __underline__, [label](https://...))
 * menjadi elemen React yang aman dari XSS.
 */
export function renderInlineRichText(text, keyPrefix = "rt") {
  const str = String(text || "");
  if (!str) return null;

  const parts = str.split(INLINE_TOKEN_RE);
  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (!part) return null;

    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={key}>{renderInlineRichText(part.slice(2, -2), key)}</strong>;
    }
    if (part.startsWith("__") && part.endsWith("__") && part.length > 4) {
      return <u key={key}>{renderInlineRichText(part.slice(2, -2), key)}</u>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={key}>{renderInlineRichText(part.slice(1, -1), key)}</em>;
    }
    if (part.startsWith("_") && part.endsWith("_") && part.length > 2) {
      return <em key={key}>{renderInlineRichText(part.slice(1, -1), key)}</em>;
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={key}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
        >
          {linkMatch[1]}
        </a>
      );
    }

    return <Fragment key={key}>{part}</Fragment>;
  });
}

export function RichArticleBlocks({ content, emptyText = null }) {
  const blocks = parseArticleBlocks(content);
  if (blocks.length === 0) return emptyText;

  return blocks.map((block, idx) => {
    const key = `blk-${idx}`;
    if (block.type === "h2") {
      return <h2 key={key}>{renderInlineRichText(block.text, key)}</h2>;
    }
    if (block.type === "h3") {
      return <h3 key={key}>{renderInlineRichText(block.text, key)}</h3>;
    }
    if (block.type === "quote") {
      return (
        <blockquote key={key}>{renderInlineRichText(block.text, key)}</blockquote>
      );
    }
    if (block.type === "ul") {
      return (
        <ul key={key}>
          {block.items.map((item, itemIdx) => (
            <li key={`${key}-li-${itemIdx}`}>
              {renderInlineRichText(item, `${key}-li-${itemIdx}`)}
            </li>
          ))}
        </ul>
      );
    }
    if (block.type === "ol") {
      return (
        <ol key={key}>
          {block.items.map((item, itemIdx) => (
            <li key={`${key}-li-${itemIdx}`}>
              {renderInlineRichText(item, `${key}-li-${itemIdx}`)}
            </li>
          ))}
        </ol>
      );
    }
    return <p key={key}>{renderInlineRichText(block.text, key)}</p>;
  });
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function inlineMarkdownToHtml(text) {
  const str = String(text || "");
  if (!str) return "";

  return str
    .split(INLINE_TOKEN_RE)
    .map((part) => {
      if (!part) return "";
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return `<strong>${inlineMarkdownToHtml(part.slice(2, -2))}</strong>`;
      }
      if (part.startsWith("__") && part.endsWith("__") && part.length > 4) {
        return `<u>${inlineMarkdownToHtml(part.slice(2, -2))}</u>`;
      }
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return `<em>${inlineMarkdownToHtml(part.slice(1, -1))}</em>`;
      }
      if (part.startsWith("_") && part.endsWith("_") && part.length > 2) {
        return `<em>${inlineMarkdownToHtml(part.slice(1, -1))}</em>`;
      }
      const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
      if (linkMatch) {
        return `<a href="${escapeHtml(linkMatch[2])}" target="_blank" rel="noopener noreferrer">${escapeHtml(linkMatch[1])}</a>`;
      }
      return escapeHtml(part);
    })
    .join("");
}

/**
 * Konversi isi artikel Markdown-like ke HTML bersih untuk editor WYSIWYG.
 */
export function markdownToEditorHtml(input) {
  const blocks = parseArticleBlocks(input);
  if (blocks.length === 0) return "";

  return blocks
    .map((block) => {
      if (block.type === "h2") return `<h2>${inlineMarkdownToHtml(block.text)}</h2>`;
      if (block.type === "h3") return `<h3>${inlineMarkdownToHtml(block.text)}</h3>`;
      if (block.type === "quote") {
        return `<blockquote>${inlineMarkdownToHtml(block.text)}</blockquote>`;
      }
      if (block.type === "ul") {
        return `<ul>${block.items.map((item) => `<li>${inlineMarkdownToHtml(item)}</li>`).join("")}</ul>`;
      }
      if (block.type === "ol") {
        return `<ol>${block.items.map((item) => `<li>${inlineMarkdownToHtml(item)}</li>`).join("")}</ol>`;
      }
      return `<p>${inlineMarkdownToHtml(block.text)}</p>`;
    })
    .join("");
}

function serializeInlineNode(node) {
  if (!node) return "";
  if (node.nodeType === 3) {
    return (node.nodeValue || "").replace(/\u00a0/g, " ");
  }
  if (node.nodeType !== 1) return "";

  const tag = node.tagName.toUpperCase();
  if (tag === "BR") return "\n";

  const inner = Array.from(node.childNodes).map(serializeInlineNode).join("");
  if (!inner) return "";

  if (tag === "A") {
    const href = (node.getAttribute("href") || "").trim();
    if (/^https?:\/\//i.test(href)) {
      return `[${inner.trim()}](${href})`;
    }
    return inner;
  }

  let wrapped = inner;
  const style = node.style || {};
  const isBold =
    tag === "STRONG" ||
    tag === "B" ||
    style.fontWeight === "bold" ||
    Number(style.fontWeight) >= 600;
  const isItalic = tag === "EM" || tag === "I" || style.fontStyle === "italic";
  const isUnderline =
    tag === "U" ||
    (style.textDecorationLine || style.textDecoration || "").includes("underline");

  if (isUnderline && wrapped.trim()) wrapped = `__${wrapped}__`;
  if (isItalic && wrapped.trim()) wrapped = `*${wrapped}*`;
  if (isBold && wrapped.trim()) wrapped = `**${wrapped}**`;
  return wrapped;
}

/**
 * Serialisasi DOM contentEditable ke format Markdown-like yang aman & konsisten.
 */
export function editorDomToMarkdown(rootEl) {
  if (!rootEl) return "";

  const blocks = [];
  let inlineBuffer = "";

  const flushInline = () => {
    const cleaned = inlineBuffer.replace(/\n{3,}/g, "\n\n").trim();
    if (cleaned) blocks.push(cleaned);
    inlineBuffer = "";
  };

  for (const child of Array.from(rootEl.childNodes)) {
    if (child.nodeType === 3) {
      inlineBuffer += (child.nodeValue || "").replace(/\u00a0/g, " ");
      continue;
    }
    if (child.nodeType !== 1) continue;

    const tag = child.tagName.toUpperCase();
    if (tag === "H1" || tag === "H2") {
      flushInline();
      const text = Array.from(child.childNodes).map(serializeInlineNode).join("").trim();
      if (text) blocks.push(`## ${text}`);
    } else if (tag === "H3" || tag === "H4" || tag === "H5" || tag === "H6") {
      flushInline();
      const text = Array.from(child.childNodes).map(serializeInlineNode).join("").trim();
      if (text) blocks.push(`### ${text}`);
    } else if (tag === "BLOCKQUOTE") {
      flushInline();
      const text = Array.from(child.childNodes).map(serializeInlineNode).join("").trim();
      if (text) {
        const quoted = text
          .split(/\n+/)
          .map((l) => l.trim())
          .filter(Boolean)
          .map((l) => `> ${l}`)
          .join("\n");
        if (quoted) blocks.push(quoted);
      }
    } else if (tag === "UL") {
      flushInline();
      const items = Array.from(child.querySelectorAll(":scope > li"))
        .map((li) => Array.from(li.childNodes).map(serializeInlineNode).join("").trim())
        .filter(Boolean)
        .map((text) => `- ${text}`);
      if (items.length > 0) blocks.push(items.join("\n"));
    } else if (tag === "OL") {
      flushInline();
      const items = Array.from(child.querySelectorAll(":scope > li"))
        .map((li) => Array.from(li.childNodes).map(serializeInlineNode).join("").trim())
        .filter(Boolean)
        .map((text, idx) => `${idx + 1}. ${text}`);
      if (items.length > 0) blocks.push(items.join("\n"));
    } else if (tag === "P" || tag === "DIV") {
      flushInline();
      const text = Array.from(child.childNodes).map(serializeInlineNode).join("").trim();
      if (text) blocks.push(text);
    } else {
      inlineBuffer += serializeInlineNode(child);
    }
  }

  flushInline();
  return blocks.join("\n\n").trim();
}

function stripInlineMarkdown(text) {
  return String(text || "")
    .replace(/\[([^\]]+)\]\(https?:\/\/[^)\s]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/_([^_\n]+)_/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Mengambil teks polos bersih dari isi artikel (Markdown ringan) sebagai ringkasan fallback.
 */
export function extractExcerptFromContent(content, maxLength = 220) {
  const blocks = parseArticleBlocks(content);
  if (blocks.length === 0) return "";

  const parts = [];
  for (const block of blocks) {
    if (block.type === "ul" || block.type === "ol") {
      parts.push(...block.items.map(stripInlineMarkdown));
    } else if (block.text) {
      parts.push(stripInlineMarkdown(block.text));
    }
  }

  const plain = parts.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  if (!plain) return "";
  if (plain.length <= maxLength) return plain;

  const sliced = plain.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(" ");
  const cleanCut = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${cleanCut.replace(/[.,;:!?-]+$/, "")}...`;
}

export function resolveArticleExcerpt(excerpt, content, maxLength = 220) {
  const manual = String(excerpt || "").trim();
  if (manual) return manual;
  return extractExcerptFromContent(content, maxLength);
}
