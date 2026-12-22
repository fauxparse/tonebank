import type { ComponentProps } from "react";
const control =
  "mt-2 w-full rounded-lg border border-white/10 bg-[#25272d] p-3 focus:border-mint/60 outline-none";
export function Field(props: ComponentProps<"label">) {
  return <label className="mb-5 block text-sm" {...props} />;
}
export function Input(props: ComponentProps<"input">) {
  return <input className={control} {...props} />;
}
export function Select(props: ComponentProps<"select">) {
  return <select className={control} {...props} />;
}
