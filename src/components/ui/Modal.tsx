"use client";
import { X } from "lucide-react";
import { useEffect, useEffectEvent, useRef } from "react";
import type { ReactNode } from "react";

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeModalEvent = useEffectEvent(onClose);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const closeOnBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) closeModalEvent();
    };
    dialog.addEventListener("click", closeOnBackdrop);
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    return () => dialog.removeEventListener("click", closeOnBackdrop);
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="dashboard-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-x-0 bottom-0 m-0 w-full max-h-[92vh] border-0 bg-transparent p-0 backdrop:bg-black/55 sm:inset-0 sm:m-auto sm:max-w-lg"
    >
      {open && (
        <div className="max-h-[92vh] w-full overflow-auto rounded-t-[28px] bg-(--bg) text-(--ink) p-5 sm:rounded-[28px]">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="dashboard-modal-title" className="font-display text-xl text-(--ink)">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="grid h-10 w-10 place-items-center rounded-full border border-(--line) text-(--ink) hover:bg-(--line)"
            >
              <X size={18} />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}