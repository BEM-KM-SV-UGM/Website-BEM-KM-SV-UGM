"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Button from "@/components/ui/Button";
import styles from "./ArticleShareModal.module.css";

function wrapCanvasText(ctx, text, maxWidth, maxLines) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.length > 0) {
    const last = lines[maxLines - 1];
    if (lines.join(" ").length < text.length) {
      lines[maxLines - 1] = `${last.replace(/[.,!?]+$/, "")}...`;
    }
  }
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

async function loadImageSafe(src, useCors) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    if (useCors) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function formatDateShort(dateStr) {
  if (!dateStr) return "VokasiPedia";
  try {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "VokasiPedia";
  }
}

async function generateStoryPngBlob({ article }) {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // 1. Simple Solid Hero-style Light Background (Neutral-300 #F6F8FD)
  ctx.fillStyle = "#F6F8FD";
  ctx.fillRect(0, 0, W, H);

  // Soft blue-only heatwave / aurora blur accents in corners (non-intrusive)
  const heatTop = ctx.createRadialGradient(940, 180, 20, 940, 180, 520);
  heatTop.addColorStop(0, "rgba(161, 193, 251, 0.45)");
  heatTop.addColorStop(0.55, "rgba(207, 225, 253, 0.22)");
  heatTop.addColorStop(1, "rgba(207, 225, 253, 0)");
  ctx.fillStyle = heatTop;
  ctx.fillRect(0, 0, W, H);

  const heatBottom = ctx.createRadialGradient(140, 1740, 20, 140, 1740, 500);
  heatBottom.addColorStop(0, "rgba(161, 193, 251, 0.38)");
  heatBottom.addColorStop(0.55, "rgba(207, 225, 253, 0.18)");
  heatBottom.addColorStop(1, "rgba(207, 225, 253, 0)");
  ctx.fillStyle = heatBottom;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural blue grid lines (matching Hero)
  ctx.strokeStyle = "rgba(23, 77, 218, 0.05)";
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 90) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // IG Story Organic Safe Zones (1080x1920):
  // Top clear: 200px | Bottom clear: 250px | Side margin: 64px (~6%)
  const padX = 64;
  const headerY = 200;

  // 2. Top Brand Header (inside safe zone)
  try {
    const logo = await loadImageSafe("/icons/Logo.webp", false);
    ctx.drawImage(logo, padX, headerY, 60, 60);
  } catch {
    // Abaikan jika logo gagal dimuat
  }

  ctx.fillStyle = "#2B4774";
  ctx.font = "700 26px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("BEM KM SV UGM", padX + 76, headerY + 26);
  ctx.fillStyle = "#7085AE";
  ctx.font = "500 18px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("VokasiPedia · Artikel Resmi", padX + 76, headerY + 52);

  // Compact Date Pill (right-aligned, sleek height 34px)
  const dateLabel = formatDateShort(article.date);
  ctx.font = "600 18px 'Plus Jakarta Sans', sans-serif";
  const dateW = ctx.measureText(dateLabel).width + 32;
  const dateH = 34;
  const dateX = W - padX - dateW;
  const dateY = headerY + 13;
  drawRoundedRect(ctx, dateX, dateY, dateW, dateH, 17);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E0E5F2";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#2B4774";
  ctx.textAlign = "center";
  ctx.fillText(dateLabel, dateX + dateW / 2, dateY + 23);
  ctx.textAlign = "left";

  // 3. Article Card — centered vertically as 1 frame with the sticker whitespace (~96px) below it
  const cardX = padX;
  const cardW = W - padX * 2; // 952px
  const innerPadX = 32;
  const contentW = cardW - innerPadX * 2; // 888px
  const imgH = Math.round((cardW * 9) / 16); // ~536px

  ctx.font = "700 44px 'Plus Jakarta Sans', sans-serif";
  const titleLines = wrapCanvasText(ctx, article.title, contentW, 3);

  ctx.font = "400 27px 'Plus Jakarta Sans', sans-serif";
  const excerptLines = article.excerpt
    ? wrapCanvasText(ctx, article.excerpt, contentW, 3)
    : [];

  const bodyTopPad = 36;
  const titleH = titleLines.length * 56;
  const afterTitleGap = excerptLines.length > 0 ? 18 : 0;
  const excerptH = excerptLines.length * 40;
  const footerTopGap = 28;
  const footerH = 50;
  const bodyBottomPad = 32;

  const cardH =
    imgH +
    bodyTopPad +
    titleH +
    afterTitleGap +
    excerptH +
    footerTopGap +
    footerH +
    bodyBottomPad;

  const headerBottom = headerY + 60; // 260px
  const captionTop = 1608;
  const stickerSpaceH = 96; // ruang stiker link tepat di bawah card (seukuran logo lebih sedikit)
  const groupH = cardH + stickerSpaceH;
  const cardY = Math.max(
    headerBottom + 36,
    Math.round(headerBottom + (captionTop - headerBottom - groupH) / 2)
  );

  // Floating white card with crisp neutral border
  ctx.save();
  ctx.shadowColor = "rgba(23, 77, 218, 0.12)";
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 18;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.strokeStyle = "#E9EDF7";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Edge-to-edge top thumbnail (strictly clipped to card top AND imgH so any aspect ratio never overlaps title)
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.clip();
  ctx.beginPath();
  ctx.rect(cardX, cardY, cardW, imgH);
  ctx.clip();
  ctx.fillStyle = "#E9EDF7";
  ctx.fillRect(cardX, cardY, cardW, imgH);
  try {
    const thumb = await loadImageSafe(article.thumbnail, true);
    const scale = Math.max(cardW / thumb.width, imgH / thumb.height);
    const dw = thumb.width * scale;
    const dh = thumb.height * scale;
    ctx.drawImage(thumb, cardX + (cardW - dw) / 2, cardY + (imgH - dh) / 2, dw, dh);
  } catch {
    ctx.fillStyle = "#174DDA";
    ctx.fillRect(cardX, cardY, cardW, imgH);
  }
  const imgFade = ctx.createLinearGradient(0, cardY + imgH - 72, 0, cardY + imgH);
  imgFade.addColorStop(0, "rgba(4, 20, 104, 0)");
  imgFade.addColorStop(1, "rgba(4, 20, 104, 0.22)");
  ctx.fillStyle = imgFade;
  ctx.fillRect(cardX, cardY + imgH - 72, cardW, 72);
  ctx.restore();

  // Title
  let cursorY = cardY + imgH + bodyTopPad + 34;
  ctx.fillStyle = "#2B4774";
  ctx.font = "700 44px 'Plus Jakarta Sans', sans-serif";
  for (const line of titleLines) {
    ctx.fillText(line, cardX + innerPadX, cursorY);
    cursorY += 56;
  }

  // Excerpt
  if (excerptLines.length > 0) {
    cursorY += afterTitleGap - 10;
    ctx.fillStyle = "#475F8C";
    ctx.font = "400 27px 'Plus Jakarta Sans', sans-serif";
    for (const line of excerptLines) {
      ctx.fillText(line, cardX + innerPadX, cursorY);
      cursorY += 40;
    }
  }

  // Author footer
  const dividerY = cursorY + footerTopGap - 14;
  ctx.strokeStyle = "#E9EDF7";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + innerPadX, dividerY);
  ctx.lineTo(cardX + cardW - innerPadX, dividerY);
  ctx.stroke();

  ctx.fillStyle = "#7085AE";
  ctx.font = "600 20px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(`Oleh: ${article.author}`, cardX + innerPadX, dividerY + 36);

  // 4. Dedicated whitespace below card (between ~1300px and 1600px) for IG Link Sticker
  // 5. Simple solid bottom caption pill at bottom safe zone (no yellow accent)
  const captionText = "Baca selengkapnya di website BEM SV UGM";
  ctx.font = "600 20px 'Plus Jakarta Sans', sans-serif";
  const captionW = ctx.measureText(captionText).width + 52;
  const captionH = 48;
  const captionX = (W - captionW) / 2;
  const captionY = 1608;

  drawRoundedRect(ctx, captionX, captionY, captionW, captionH, 24);
  ctx.fillStyle = "#174DDA";
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(captionText, W / 2, captionY + captionH / 2 + 1);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

export default function ArticleShareModal({ open, onClose, article }) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open || !article) return null;

  const articleUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/vokasipedia/${article.slug}`
      : `https://bemkmsvugm.com/vokasipedia/${article.slug}`;

  const dateLabel = formatDateShort(article.date);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(articleUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Abaikan jika clipboard ditolak
    }
  };

  const shareText = article.excerpt
    ? `${article.title}\n\n${article.excerpt}\n\nBaca artikel selengkapnya melalui VokasiPedia BEM KM SV UGM.`
    : `${article.title}\n\nBaca artikel selengkapnya melalui VokasiPedia BEM KM SV UGM.`;

  const handleDownloadStory = async () => {
    setBusy(true);
    try {
      const blob = await generateStoryPngBlob({ article });
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `vokasipedia-${article.slug}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };

  const handleNativeShare = async () => {
    setBusy(true);
    try {
      const blob = await generateStoryPngBlob({ article });
      if (blob && navigator.share) {
        const file = new File([blob], `vokasipedia-${article.slug}.png`, { type: "image/png" });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            title: article.title,
            text: shareText,
            url: articleUrl,
            files: [file],
          });
          return;
        }
      }
      if (navigator.share) {
        await navigator.share({
          title: article.title,
          text: shareText,
          url: articleUrl,
        });
      }
    } catch {
      // User membatalkan share
    } finally {
      setBusy(false);
    }
  };

  const modalNode = (
    <div
      className={styles.backdrop}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.head}>
          <h2 id="share-modal-title" className={styles.headTitle}>
            Bagikan Artikel
          </h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Tutup dialog bagikan"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Preview Instagram Story 9:16 dengan Safe Zone */}
        <div className={styles.previewWrap}>
          <div className={styles.storyCanvas}>
            <div className={styles.safeArea}>
              <div className={styles.storyHeader}>
                <div className={styles.storyBrand}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/icons/Logo.webp" alt="" className={styles.storyLogo} />
                  <div className={styles.storyBrandText}>
                    <strong>BEM KM SV UGM</strong>
                    <span>VokasiPedia · Artikel Resmi</span>
                  </div>
                </div>
                <span className={styles.storyDatePill}>{dateLabel}</span>
              </div>

              <div className={styles.storyCenterGroup}>
                <div className={styles.storyCard}>
                  <div className={styles.storyThumbWrap}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={article.thumbnail}
                      alt={article.title}
                      className={styles.storyThumb}
                    />
                  </div>

                  <div className={styles.storyBody}>
                    <h3 className={styles.storyTitle}>{article.title}</h3>
                    {article.excerpt && (
                      <p className={styles.storyExcerpt}>{article.excerpt}</p>
                    )}

                    <div className={styles.storyMeta}>
                      <span>Oleh: {article.author}</span>
                    </div>
                  </div>
                </div>

                {/* Ruang khusus stiker tautan tepat di bawah card (kosong di hasil gambar) */}
                <div className={styles.stickerZone} aria-hidden="true">
                  <span className={styles.stickerGuide}>Area Stiker Tautan</span>
                </div>
              </div>

              <div className={styles.ctaPill}>
                <span>Baca selengkapnya di website BEM SV UGM</span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.controlsCol}>
          <div className={styles.linkSection}>
            <span className={styles.fieldLabel}>Tautan Artikel</span>
            <div className={styles.linkBox}>
              <input
                type="text"
                readOnly
                value={articleUrl}
                className={styles.linkInput}
                aria-label="Tautan artikel"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyLink}
                className={styles.copyBtn}
              >
                {copied ? "Tersalin" : "Salin Tautan"}
              </Button>
            </div>
          </div>

          <div className={styles.footerActions}>
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={busy}
              onClick={handleDownloadStory}
              className={styles.actionBtn}
            >
              {busy ? "Menyiapkan..." : "Unduh Gambar"}
            </Button>
            {typeof navigator !== "undefined" && typeof navigator.share === "function" && (
              <Button
                type="button"
                variant="outline"
                size="md"
                disabled={busy}
                onClick={handleNativeShare}
                className={styles.actionBtn}
              >
                Bagikan Langsung
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modalNode, document.body) : null;
}
