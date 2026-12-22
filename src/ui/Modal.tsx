import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      className="m-auto w-[min(410px,92%)] overlay-panel p-6 backdrop:bg-well/65 backdrop:backdrop-blur-sm"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2>{title}</h2>
          <button
            className="rounded p-1 text-muted hover:bg-white/8 hover:text-paper"
            onClick={close}
            aria-label="Close"
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
