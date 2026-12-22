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
      className="m-auto w-[min(410px,92%)] rounded-2xl border border-white/15 bg-panel p-6 text-white shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-sm"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2>{title}</h2>
          <button onClick={close} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
