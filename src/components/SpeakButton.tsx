"use client";

import { useEffect, useState } from "react";
import { SpeakerIcon } from "./icons";

interface SpeakButtonProps {
  /** 읽어 줄 영문 텍스트 */
  text: string;
  label?: string;
  className?: string;
}

/** 브라우저 음성 합성(Web Speech API)으로 영문 발음을 들려준다. 지원하지 않으면 숨김. */
export default function SpeakButton({
  text,
  label = "발음 듣기",
  className = "",
}: SpeakButtonProps) {
  const [supported, setSupported] = useState(true);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
  }, []);

  if (!supported) return null;

  function handleSpeak() {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.88;
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      setSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeaking(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleSpeak}
      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-sm font-bold transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${className}`}
    >
      <SpeakerIcon className="h-4 w-4" />
      <span>{speaking ? "읽는 중…" : label}</span>
    </button>
  );
}
