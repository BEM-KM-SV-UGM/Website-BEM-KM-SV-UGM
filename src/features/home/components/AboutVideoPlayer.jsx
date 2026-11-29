"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./About.module.css";

function extractYoutubeId(url) {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!/^https:\/\//i.test(trimmed)) return null;
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i
  );
  return match?.[1] || null;
}

export default function AboutVideoPlayer({
  videoUrl,
  cabinetName,
  fallbackImage,
  fallbackAlt,
}) {
  const youtubeId = extractYoutubeId(videoUrl);
  const [isPlaying, setIsPlaying] = useState(false);
  const [thumbQuality, setThumbQuality] = useState("maxresdefault");

  const thumbnailSrc = youtubeId
    ? `https://img.youtube.com/vi/${youtubeId}/${thumbQuality}.jpg`
    : fallbackImage;

  const altText = cabinetName
    ? `Video Company Profile ${cabinetName}`
    : fallbackAlt;

  const handleThumbError = () => {
    if (thumbQuality === "maxresdefault") {
      setThumbQuality("sddefault");
    } else if (thumbQuality === "sddefault") {
      setThumbQuality("hqdefault");
    }
  };

  const handleThumbLoad = (e) => {
    // YouTube returns a 120x90 placeholder image when maxresdefault/sddefault is unavailable
    if (e.currentTarget.naturalWidth <= 120) {
      handleThumbError();
    }
  };

  if (youtubeId && isPlaying) {
    return (
      <div className={`${styles.media} ${styles.mediaPlaying}`} data-reveal="zoom">
        <iframe
          className={styles.videoIframe}
          src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`}
          title={altText}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div className={styles.media} data-reveal="zoom">
      {thumbnailSrc && (
        <Image
          src={thumbnailSrc}
          alt={altText}
          fill
          sizes="(max-width: 1024px) 100vw, 42vw"
          className={styles.photo}
          onError={youtubeId ? handleThumbError : undefined}
          onLoad={youtubeId ? handleThumbLoad : undefined}
        />
      )}

      {youtubeId && (
        <button
          type="button"
          className={styles.playOverlay}
          onClick={() => setIsPlaying(true)}
          aria-label={`Putar ${altText}`}
        >
          <span className={styles.playButton} aria-hidden="true">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <polygon points="6 4 20 12 6 20 6 4" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
