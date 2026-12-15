"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/utils/cn";

interface Props {
  onClose: () => void;
  label: string;
  children: ReactNode;
  className?: string;
}

/** Mount it to open it. Escape and a click on the backdrop call onClose. */
export function Modal({ onClose, label, children, className }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={cn("w-[min(440px,calc(100vw-32px))] rounded-2xl bg-sheet p-0 text-ink", className)}
    >
      <div className="p-6">{children}</div>
    </dialog>
  );
}
