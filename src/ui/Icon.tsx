import { HugeiconsIcon } from "@hugeicons/react";
import {
  Download01Icon,
  Share08Icon,
  Copy01Icon,
  Bookmark02Icon,
  Settings02Icon,
  Search01Icon,
  RefreshIcon,
  Cancel01Icon,
  GuitarIcon,
  Speaker01Icon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  PencilEdit02Icon,
  Delete02Icon,
  Tick02Icon,
  Add01Icon,
  Vynil01Icon,
  MusicNote01Icon,
} from "@hugeicons/core-free-icons";
const icons = {
  download: Download01Icon,
  share: Share08Icon,
  copy: Copy01Icon,
  bookmark: Bookmark02Icon,
  settings: Settings02Icon,
  search: Search01Icon,
  refresh: RefreshIcon,
  close: Cancel01Icon,
  guitar: GuitarIcon,
  speaker: Speaker01Icon,
  down: ArrowDown01Icon,
  back: ArrowLeft01Icon,
  edit: PencilEdit02Icon,
  delete: Delete02Icon,
  check: Tick02Icon,
  add: Add01Icon,
  record: Vynil01Icon,
  music: MusicNote01Icon,
};
export function Icon({
  name,
  size = 20,
  className,
}: {
  name: keyof typeof icons;
  size?: number;
  className?: string;
}) {
  return (
    <HugeiconsIcon
      icon={icons[name]}
      aria-hidden
      size={size}
      className={className}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}
