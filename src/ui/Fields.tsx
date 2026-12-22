import type { ComponentProps } from "react";
const control =
  "mt-2 w-full rounded-md border border-white/10 bg-[#373731] p-3 focus:border-flame/60 outline-none";
export function Field(props: ComponentProps<"label">) {
  return <label className="mb-5 block text-sm" {...props} />;
}
export function Input(props: ComponentProps<"input">) {
  return <input className={control} {...props} />;
}
