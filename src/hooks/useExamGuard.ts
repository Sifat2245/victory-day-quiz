import { useEffect, useRef } from "react";
import { quizService } from "@/services/quizService";
import type { EventInput, EventResult, EventType } from "@/types/quiz";
import { uuid } from "@/utils/uuid";

/** Losing focus while still visible (side-by-side windows, assistant overlays) counts only after this long. */
const BLUR_GRACE_MS = 3000;
/** Reloading the page is fine. Being gone longer than this is treated as having left. */
const RELOAD_GRACE_MS = 8000;
const UNLOAD_KEY = "on-quiz-unload";

interface Options {
  /** Id of the question on screen, so the admin can see where the person was. */
  /** undefined while the review page is open */
  getQuestionId: () => number | undefined;
  /** Called when the person is back after leaving. */
  onReturn: (result: EventResult, awayMs: number) => void;
}

/**
 * Records everything a browser can tell about someone looking elsewhere during the exam.
 * It cannot see a second phone or a person sitting next to them.
 */
export function useExamGuard({ getQuestionId, onReturn }: Options) {
  const latest = useRef({ getQuestionId, onReturn });
  useEffect(() => {
    latest.current = { getQuestionId, onReturn };
  });

  useEffect(() => {
    let away: { id: string; since: number; questionId?: number } | null = null;
    let blurTimer: ReturnType<typeof setTimeout> | undefined;
    let blurredAt = 0;
    let unloading = false;
    let wasSplit = false;
    let wakeLock: WakeLockSentinel | null = null;
    const lastLogged: Partial<Record<EventType, number>> = {};

    const base = (type: EventType): EventInput => ({ id: uuid(), type, questionId: latest.current.getQuestionId() });

    /** Evidence only, at most one per type every few seconds. */
    const log = (type: EventType, detail?: string) => {
      const now = Date.now();
      if (now - (lastLogged[type] ?? 0) < 4000) return;
      lastLogged[type] = now;
      quizService.eventBeacon({ ...base(type), detail });
    };

    const leave = (since: number, detail: string) => {
      if (away) return;
      const event = base("leave");
      away = { id: event.id, since, questionId: event.questionId };
      // Sent right away, so it is on record even if they never come back.
      quizService.eventBeacon({ ...event, detail });
    };

    const back = async () => {
      if (!away) return;
      const { id, since, questionId } = away;
      away = null;
      const durationMs = Date.now() - since;
      for (let attempt = 0; attempt < 4; attempt++) {
        try {
          latest.current.onReturn(await quizService.event({ id, type: "leave", questionId, durationMs }), durationMs);
          return;
        } catch {
          await new Promise((resolve) => setTimeout(resolve, 1500));
        }
      }
    };

    const keepAwake = async () => {
      // Without this, the phone dimming during a long question would count as leaving.
      try {
        wakeLock = (await navigator.wakeLock?.request("screen")) ?? null;
      } catch {
        wakeLock = null;
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        clearTimeout(blurTimer);
        if (!unloading) leave(blurredAt || Date.now(), "hidden");
      } else {
        unloading = false;
        blurredAt = 0;
        void back();
        void keepAwake();
      }
    };

    const onBlur = () => {
      blurredAt = Date.now();
      clearTimeout(blurTimer);
      blurTimer = setTimeout(() => {
        if (!document.hidden && !document.hasFocus()) leave(blurredAt, "unfocused");
      }, BLUR_GRACE_MS);
    };
    const onFocus = () => {
      clearTimeout(blurTimer);
      blurredAt = 0;
      if (!document.hidden) void back();
    };

    const onPageHide = () => {
      unloading = true;
      localStorage.setItem(UNLOAD_KEY, JSON.stringify({ at: Date.now(), questionId: latest.current.getQuestionId() }));
    };
    const onPageShow = () => {
      unloading = false;
      const saved = localStorage.getItem(UNLOAD_KEY);
      if (!saved) return;
      localStorage.removeItem(UNLOAD_KEY);
      const { at, questionId } = JSON.parse(saved) as { at: number; questionId?: number };
      const gone = Date.now() - at;
      if (gone > RELOAD_GRACE_MS) {
        away = { id: uuid(), since: at, questionId };
        void back();
      } else {
        log("reload");
      }
    };

    const block = (type: EventType) => (event: Event) => {
      event.preventDefault();
      log(type);
    };
    const onCopy = block("copy");
    const onPaste = block("paste");
    const onMenu = block("contextmenu");
    const onDrag = (event: Event) => event.preventDefault();
    const onPrint = () => log("print");

    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const mod = event.ctrlKey || event.metaKey;
      if (key === "printscreen" || (event.metaKey && event.shiftKey && ["3", "4", "5", "s"].includes(key))) {
        log("screenshot");
      } else if (key === "f12" || (mod && event.shiftKey && ["i", "j", "c"].includes(key)) || (mod && key === "u")) {
        event.preventDefault();
        log("devtools", event.key);
      } else if (mod && (key === "p" || key === "s")) {
        event.preventDefault();
        log("print", `Ctrl+${event.key}`);
      }
    };

    const checkSplit = () => {
      const { width, height } = window.screen;
      const touch = navigator.maxTouchPoints > 0;
      // Compare long side with long side, so rotating the phone is not mistaken for split screen.
      const ratio = touch
        ? (window.innerWidth * window.innerHeight) / (width * height)
        : window.outerWidth / window.screen.availWidth;
      const split = ratio > 0 && ratio < (touch ? 0.55 : 0.62);
      if (split && !wasSplit) log("split", `${window.innerWidth}x${window.innerHeight} of ${width}x${height}`);
      wasSplit = split;
    };

    onPageShow();
    checkSplit();
    void keepAwake();

    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("copy", onCopy);
    document.addEventListener("cut", onCopy);
    document.addEventListener("paste", onPaste);
    document.addEventListener("contextmenu", onMenu);
    document.addEventListener("dragstart", onDrag);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("beforeprint", onPrint);
    window.addEventListener("resize", checkSplit);

    return () => {
      clearTimeout(blurTimer);
      void wakeLock?.release().catch(() => {});
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("cut", onCopy);
      document.removeEventListener("paste", onPaste);
      document.removeEventListener("contextmenu", onMenu);
      document.removeEventListener("dragstart", onDrag);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("beforeprint", onPrint);
      window.removeEventListener("resize", checkSplit);
    };
  }, []);
}
