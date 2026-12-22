import type { ComponentProps } from "react";
const control = "mt-2 w-full inset-field p-3 outline-none";
export function Field(props: ComponentProps<"label">) {
  return <label className="mb-5 block text-sm" {...props} />;
}
export function Input(props: ComponentProps<"input">) {
  return <input className={control} {...props} />;
}
