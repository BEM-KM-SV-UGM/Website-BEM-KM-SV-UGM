"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { UndoLeftIcon } from "@solar-icons/react/line-duotone/undo-left";
import { UndoRightIcon } from "@solar-icons/react/line-duotone/undo-right";
import { TextBoldIcon } from "@solar-icons/react/line-duotone/text-bold";
import { TextItalicIcon } from "@solar-icons/react/line-duotone/text-italic";
import { TextUnderlineIcon } from "@solar-icons/react/line-duotone/text-underline";
import { ListIcon } from "@solar-icons/react/line-duotone/list";
import { ListCheckIcon } from "@solar-icons/react/line-duotone/list-check";
import { LinkIcon } from "@solar-icons/react/line-duotone/link";
import { editorDomToMarkdown, markdownToEditorHtml } from "@/lib/articleContent";
import styles from "./rich-editor.module.css";

const MAX_HISTORY = 80;

const INITIAL_FORMATS = {
  bold: false,
  italic: false,
  underline: false,
  ul: false,
  ol: false,
  block: "p",
};

export default function RichArticleEditor({
  name = "content",
  defaultValue = "",
  required = true,
}) {
  const editorRef = useRef(null);
  const historyRef = useRef([""]);
  const historyIdxRef = useRef(0);
  const typingTimerRef = useRef(null);

  const [markdownValue, setMarkdownValue] = useState(defaultValue || "");
  const [historyState, setHistoryState] = useState({ canUndo: false, canRedo: false });
  const [formats, setFormats] = useState(INITIAL_FORMATS);

  const updateHistoryFlags = useCallback(() => {
    setHistoryState({
      canUndo: historyIdxRef.current > 0,
      canRedo: historyIdxRef.current < historyRef.current.length - 1,
    });
  }, []);

  const pushSnapshot = useCallback(
    (html) => {
      const current = historyRef.current[historyIdxRef.current];
      if (html === current) return;

      const nextStack = historyRef.current.slice(0, historyIdxRef.current + 1);
      nextStack.push(html);
      if (nextStack.length > MAX_HISTORY) {
        nextStack.shift();
      }
      historyRef.current = nextStack;
      historyIdxRef.current = nextStack.length - 1;
      updateHistoryFlags();
    },
    [updateHistoryFlags]
  );

  const flushTypingSnapshot = useCallback(() => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    if (editorRef.current) {
      pushSnapshot(editorRef.current.innerHTML);
    }
  }, [pushSnapshot]);

  const syncMarkdown = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;

    const hasList = el.querySelector("ul, ol, blockquote, h2, h3");
    if (!hasList && (el.textContent || "").trim() === "") {
      if (el.innerHTML !== "") {
        el.innerHTML = "";
      }
      setMarkdownValue("");
      return;
    }

    setMarkdownValue(editorDomToMarkdown(el));
  }, []);

  const refreshFormats = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    if (!el.contains(selection.anchorNode)) return;

    let block = "p";
    let node = selection.anchorNode;
    while (node && node !== el) {
      if (node.nodeType === 1) {
        const tag = node.tagName.toUpperCase();
        if (tag === "H2" || tag === "H1") {
          block = "h2";
          break;
        }
        if (tag === "H3" || tag === "H4") {
          block = "h3";
          break;
        }
        if (tag === "BLOCKQUOTE") {
          block = "blockquote";
          break;
        }
      }
      node = node.parentNode;
    }

    setFormats({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      ul: document.queryCommandState("insertUnorderedList"),
      ol: document.queryCommandState("insertOrderedList"),
      block,
    });
  }, []);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;

    const initialHtml = markdownToEditorHtml(defaultValue);
    el.innerHTML = initialHtml;
    historyRef.current = [initialHtml];
    historyIdxRef.current = 0;
    setHistoryState({ canUndo: false, canRedo: false });
    setMarkdownValue(defaultValue || "");

    const handleSelectionChange = () => refreshFormats();
    document.addEventListener("selectionchange", handleSelectionChange);
    return () => {
      document.removeEventListener("selectionchange", handleSelectionChange);
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
  }, [defaultValue, refreshFormats]);

  const placeCaretAtEnd = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }, []);

  const handleUndo = useCallback(() => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
      if (editorRef.current) {
        pushSnapshot(editorRef.current.innerHTML);
      }
    }
    if (historyIdxRef.current <= 0 || !editorRef.current) return;

    historyIdxRef.current -= 1;
    editorRef.current.innerHTML = historyRef.current[historyIdxRef.current];
    updateHistoryFlags();
    syncMarkdown();
    placeCaretAtEnd();
    refreshFormats();
  }, [placeCaretAtEnd, pushSnapshot, refreshFormats, syncMarkdown, updateHistoryFlags]);

  const handleRedo = useCallback(() => {
    if (historyIdxRef.current >= historyRef.current.length - 1 || !editorRef.current) return;

    historyIdxRef.current += 1;
    editorRef.current.innerHTML = historyRef.current[historyIdxRef.current];
    updateHistoryFlags();
    syncMarkdown();
    placeCaretAtEnd();
    refreshFormats();
  }, [placeCaretAtEnd, refreshFormats, syncMarkdown, updateHistoryFlags]);

  const runCommand = useCallback(
    (command, value = null) => {
      const el = editorRef.current;
      if (!el) return;
      flushTypingSnapshot();
      el.focus();
      document.execCommand("defaultParagraphSeparator", false, "p");
      document.execCommand(command, false, value);
      syncMarkdown();
      pushSnapshot(el.innerHTML);
      refreshFormats();
    },
    [flushTypingSnapshot, pushSnapshot, refreshFormats, syncMarkdown]
  );

  const toggleBlock = useCallback(
    (targetTag) => {
      const nextTag = formats.block === targetTag ? "p" : targetTag;
      runCommand("formatBlock", `<${nextTag}>`);
    },
    [formats.block, runCommand]
  );

  const handleInsertLink = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;

    const sel = window.getSelection();
    const savedRange =
      sel && sel.rangeCount > 0 && el.contains(sel.anchorNode)
        ? sel.getRangeAt(0).cloneRange()
        : null;

    const rawUrl = window.prompt("Masukkan URL tautan (diawali https://):");
    if (!rawUrl) return;
    const url = rawUrl.trim();
    if (!/^https?:\/\//i.test(url)) {
      window.alert("Tautan harus diawali http:// atau https://");
      return;
    }

    flushTypingSnapshot();
    el.focus();
    if (savedRange && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRange);
    }

    if (sel && !sel.isCollapsed) {
      document.execCommand("createLink", false, url);
      el.querySelectorAll("a").forEach((anchor) => {
        anchor.setAttribute("target", "_blank");
        anchor.setAttribute("rel", "noopener noreferrer");
      });
    } else {
      const safeHref = url
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      document.execCommand(
        "insertHTML",
        false,
        `<a href="${safeHref}" target="_blank" rel="noopener noreferrer">${safeHref}</a> `
      );
    }

    syncMarkdown();
    pushSnapshot(el.innerHTML);
    refreshFormats();
  }, [flushTypingSnapshot, pushSnapshot, refreshFormats, syncMarkdown]);

  const handleInput = useCallback(() => {
    syncMarkdown();
    refreshFormats();

    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      if (editorRef.current) {
        pushSnapshot(editorRef.current.innerHTML);
      }
    }, 350);
  }, [pushSnapshot, refreshFormats, syncMarkdown]);

  const handleKeyDown = useCallback(
    (e) => {
      const isMod = e.ctrlKey || e.metaKey;
      if (isMod && !e.altKey) {
        const key = e.key.toLowerCase();
        if (key === "z" && !e.shiftKey) {
          e.preventDefault();
          handleUndo();
          return;
        }
        if (key === "y" || (key === "z" && e.shiftKey)) {
          e.preventDefault();
          handleRedo();
          return;
        }
      }

      if (e.key === "Enter" || e.key === "Backspace") {
        if (typingTimerRef.current) {
          clearTimeout(typingTimerRef.current);
          typingTimerRef.current = null;
        }
        requestAnimationFrame(() => {
          if (editorRef.current) {
            pushSnapshot(editorRef.current.innerHTML);
          }
        });
      }
    },
    [handleRedo, handleUndo, pushSnapshot]
  );

  const handlePaste = useCallback(
    (e) => {
      e.preventDefault();
      const text = e.clipboardData?.getData("text/plain") || "";
      if (!text) return;
      flushTypingSnapshot();
      document.execCommand("insertText", false, text);
      syncMarkdown();
      if (editorRef.current) {
        pushSnapshot(editorRef.current.innerHTML);
      }
    },
    [flushTypingSnapshot, pushSnapshot, syncMarkdown]
  );

  const preventBlur = (e) => {
    e.preventDefault();
  };

  return (
    <div className={styles.editor}>
      <div className={styles.toolbar} role="toolbar" aria-label="Format isi artikel">
        <div className={styles.toolGroup}>
          <button
            type="button"
            className={styles.toolBtn}
            onMouseDown={preventBlur}
            onClick={handleUndo}
            disabled={!historyState.canUndo}
            title="Urungkan (Ctrl+Z)"
            aria-label="Urungkan"
          >
            <UndoLeftIcon size={18} />
          </button>
          <button
            type="button"
            className={styles.toolBtn}
            onMouseDown={preventBlur}
            onClick={handleRedo}
            disabled={!historyState.canRedo}
            title="Ulangi (Ctrl+Y)"
            aria-label="Ulangi"
          >
            <UndoRightIcon size={18} />
          </button>
        </div>

        <span className={styles.sep} aria-hidden="true" />

        <div className={styles.toolGroup}>
          <button
            type="button"
            className={`${styles.toolBtn} ${formats.block === "h2" ? styles.toolBtnActive : ""}`}
            onMouseDown={preventBlur}
            onClick={() => toggleBlock("h2")}
            aria-pressed={formats.block === "h2"}
            title="Subjudul utama (H2)"
          >
            <span className={styles.toolText}>H2</span>
          </button>
          <button
            type="button"
            className={`${styles.toolBtn} ${formats.block === "h3" ? styles.toolBtnActive : ""}`}
            onMouseDown={preventBlur}
            onClick={() => toggleBlock("h3")}
            aria-pressed={formats.block === "h3"}
            title="Subjudul kecil (H3)"
          >
            <span className={styles.toolText}>H3</span>
          </button>
          <button
            type="button"
            className={`${styles.toolBtn} ${styles.toolBtnWide} ${
              formats.block === "blockquote" ? styles.toolBtnActive : ""
            }`}
            onMouseDown={preventBlur}
            onClick={() => toggleBlock("blockquote")}
            aria-pressed={formats.block === "blockquote"}
            title="Kutipan"
          >
            <span className={styles.toolText}>Kutipan</span>
          </button>
        </div>

        <span className={styles.sep} aria-hidden="true" />

        <div className={styles.toolGroup}>
          <button
            type="button"
            className={`${styles.toolBtn} ${formats.bold ? styles.toolBtnActive : ""}`}
            onMouseDown={preventBlur}
            onClick={() => runCommand("bold")}
            aria-pressed={formats.bold}
            title="Tebal (Ctrl+B)"
            aria-label="Tebal"
          >
            <TextBoldIcon size={18} />
          </button>
          <button
            type="button"
            className={`${styles.toolBtn} ${formats.italic ? styles.toolBtnActive : ""}`}
            onMouseDown={preventBlur}
            onClick={() => runCommand("italic")}
            aria-pressed={formats.italic}
            title="Miring (Ctrl+I)"
            aria-label="Miring"
          >
            <TextItalicIcon size={18} />
          </button>
          <button
            type="button"
            className={`${styles.toolBtn} ${formats.underline ? styles.toolBtnActive : ""}`}
            onMouseDown={preventBlur}
            onClick={() => runCommand("underline")}
            aria-pressed={formats.underline}
            title="Garis bawah (Ctrl+U)"
            aria-label="Garis bawah"
          >
            <TextUnderlineIcon size={18} />
          </button>
        </div>

        <span className={styles.sep} aria-hidden="true" />

        <div className={styles.toolGroup}>
          <button
            type="button"
            className={`${styles.toolBtn} ${formats.ul ? styles.toolBtnActive : ""}`}
            onMouseDown={preventBlur}
            onClick={() => runCommand("insertUnorderedList")}
            aria-pressed={formats.ul}
            title="Daftar poin"
            aria-label="Daftar poin"
          >
            <ListIcon size={18} />
          </button>
          <button
            type="button"
            className={`${styles.toolBtn} ${formats.ol ? styles.toolBtnActive : ""}`}
            onMouseDown={preventBlur}
            onClick={() => runCommand("insertOrderedList")}
            aria-pressed={formats.ol}
            title="Daftar bernomor"
            aria-label="Daftar bernomor"
          >
            <ListCheckIcon size={18} />
          </button>
          <button
            type="button"
            className={styles.toolBtn}
            onMouseDown={preventBlur}
            onClick={handleInsertLink}
            title="Sisipkan tautan"
            aria-label="Sisipkan tautan"
          >
            <LinkIcon size={18} />
          </button>
        </div>
      </div>

      <div
        ref={editorRef}
        className={styles.surface}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Isi artikel"
        aria-required={required}
        data-placeholder="Tulis isi artikel langsung di sini. Blok teks lalu pilih format dari toolbar di atas..."
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onMouseUp={refreshFormats}
        onKeyUp={refreshFormats}
      />

      <input type="hidden" name={name} value={markdownValue} />
      {required && (
        <textarea
          tabIndex={-1}
          aria-hidden="true"
          required
          value={markdownValue}
          onChange={() => {}}
          onInvalid={(e) => {
            e.preventDefault();
            editorRef.current?.focus();
          }}
          className={styles.srInput}
        />
      )}
    </div>
  );
}
