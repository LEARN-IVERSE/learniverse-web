"use client";

import { Loader2, Square, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { speechSectionAudio } from "@/lib/api-client";
import { cn } from "@/lib/utils";

type State = "idle" | "loading" | "playing";

// Only one section plays at a time: starting another stops the one before.
let stopCurrent: (() => void) | null = null;

function messageOf(error: unknown): string {
  const e = error as { error?: { message?: unknown } } | undefined;
  return typeof e?.error?.message === "string" ? e.error.message : "Chưa phát được, bạn thử lại nhé.";
}

/** Reads one theory section aloud (Vietnamese voice, English parts in a US English voice). */
export function ListenButton({ sectionId, title }: { sectionId: string; title: string }) {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  function stop() {
    audio.current?.pause();
    audio.current = null;
    setState("idle");
    if (stopCurrent === stop) stopCurrent = null;
  }

  useEffect(() => () => audio.current?.pause(), []);

  async function start() {
    stopCurrent?.();
    stopCurrent = stop;
    setError(null);
    setState("loading");
    const { data, error: failure } = await speechSectionAudio({ path: { section_id: sectionId } });
    if (stopCurrent !== stop) return; // another section was started meanwhile
    if (!data) {
      setError(messageOf(failure));
      return stop();
    }
    const player = new Audio(data.url);
    audio.current = player;
    player.onended = stop;
    player.onerror = () => {
      setError("Chưa phát được, bạn thử lại nhé.");
      stop();
    };
    try {
      await player.play();
      if (audio.current === player) setState("playing");
    } catch {
      stop();
    }
  }

  const playing = state === "playing";
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        aria-label={playing ? `Dừng đọc mục ${title}` : `Nghe mục ${title}`}
        aria-pressed={playing}
        disabled={state === "loading"}
        onClick={() => (playing ? stop() : void start())}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ring-1 transition-colors",
          playing
            ? "bg-blue-600 text-white ring-blue-600 hover:bg-blue-700"
            : "bg-white text-blue-700 ring-blue-200 hover:bg-blue-50",
          "disabled:cursor-wait disabled:opacity-70",
        )}
      >
        {state === "loading" ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : playing ? (
          <Square aria-hidden className="size-3.5 fill-current" />
        ) : (
          <Volume2 aria-hidden className="size-4" />
        )}
        {state === "loading" ? "Đang chuẩn bị…" : playing ? "Dừng" : "Nghe"}
      </button>
      {error && (
        <span role="status" className="text-xs text-rose-700">
          {error}
        </span>
      )}
    </span>
  );
}
