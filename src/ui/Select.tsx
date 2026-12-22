import { Select as Primitive } from "@animate-ui/react/primitives/base-ui/select";
import { Icon } from "./Icon";

type SelectProps<T extends string> = {
  label: string;
  options: readonly T[];
  name?: string;
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  container?: Primitive.Portal.Props["container"];
};
export function Select<T extends string>({
  label,
  options,
  name,
  value,
  defaultValue,
  onChange,
  container,
}: SelectProps<T>) {
  return (
    <Primitive.Root<T>
      name={name}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => {
        if (next !== null) onChange?.(next);
      }}
    >
      <div className="mb-5 text-sm">
        <Primitive.Label className="mb-2 block">{label}</Primitive.Label>
        <Primitive.Trigger className="group flex w-full items-center justify-between rounded-md border border-white/10 bg-[#373731] p-3 text-left transition-colors hover:border-white/25 aria-expanded:border-flame/60">
          <Primitive.Value />
          <Icon
            name="down"
            size={16}
            className="text-muted transition-transform group-aria-expanded:rotate-180"
          />
        </Primitive.Trigger>
      </div>
      <Primitive.Portal container={container}>
        <Primitive.Positioner
          sideOffset={5}
          align="start"
          alignItemWithTrigger={false}
          className="z-60"
        >
          <Primitive.Popup className="max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-md border border-white/12 bg-[#35352e] p-1 text-sm text-white shadow-xl">
            <Primitive.List>
              {options.map((option) => (
                <Primitive.Item
                  key={option}
                  value={option}
                  className="flex cursor-pointer items-center justify-between rounded-md px-3 py-2 outline-none select-none data-highlighted:bg-white/8 data-selected:text-flame"
                >
                  <Primitive.ItemText>{option}</Primitive.ItemText>
                  <Primitive.ItemIndicator>
                    <Icon name="check" size={16} />
                  </Primitive.ItemIndicator>
                </Primitive.Item>
              ))}
            </Primitive.List>
          </Primitive.Popup>
        </Primitive.Positioner>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
