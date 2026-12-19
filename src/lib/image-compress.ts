"use client";

/**
 * 사진 업로드용 클라이언트 이미지 압축 유틸.
 * - 긴 변 기준 최대 1024px 로 줄이고 JPEG(품질 0.82)로 다시 인코딩해 base64 data URL 로 돌려준다.
 * - 원본 파일은 서버로 보내지 않는다.
 */

const MAX_DIMENSION = 1024;
const JPEG_QUALITY = 0.82;

export interface CompressedImage {
  /** data:image/jpeg;base64,... */
  dataUrl: string;
  mimeType: string;
  width: number;
  height: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error("사진을 불러오지 못했어요. JPG·PNG 등 다른 사진으로 다시 시도해 주세요."));
    image.src = src;
  });
}

export async function compressImageFile(file: File): Promise<CompressedImage> {
  if (!file.type.startsWith("image/")) {
    throw new Error("사진 파일만 선택할 수 있어요. JPG·PNG 사진을 골라 주세요.");
  }
  if (file.size > 30 * 1024 * 1024) {
    throw new Error("사진 파일이 너무 커요. 30MB 이하의 사진으로 다시 시도해 주세요.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    const naturalWidth = image.naturalWidth || image.width;
    const naturalHeight = image.naturalHeight || image.height;
    if (!naturalWidth || !naturalHeight) {
      throw new Error("사진 크기를 읽지 못했어요. 다른 사진으로 다시 시도해 주세요.");
    }

    const scale = Math.min(1, MAX_DIMENSION / Math.max(naturalWidth, naturalHeight));
    const width = Math.max(1, Math.round(naturalWidth * scale));
    const height = Math.max(1, Math.round(naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("이 브라우저에서는 사진을 처리할 수 없어요.");
    }

    // 투명 PNG 도 JPEG 에서 검게 변하지 않도록 흰색 배경을 깐다.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(image, 0, 0, width, height);

    const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
    return { dataUrl, mimeType: "image/jpeg", width, height };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
