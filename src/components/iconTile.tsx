import type { LucideIcon } from "lucide-react";

const tones = {
  neutral: "bg-icon-tile text-icon-tile-text",
  blue: "bg-action text-white",
  green: "bg-accent-green text-white",
  orange: "bg-accent-orange text-white",
  amber: "bg-accent-amber text-white",
  purple: "bg-accent-purple text-white",
  red: "bg-accent-red text-white",
};
const sizes = {
  small: "size-7 rounded-[9px] [&>svg]:size-4",
  medium: "size-[34px] rounded-xl [&>svg]:size-[19px]",
  large: "size-[46px] rounded-2xl [&>svg]:size-[26px]",
  row: "size-9 rounded-xl [&>svg]:size-5",
  circle: "size-9 rounded-full [&>svg]:size-[19px]",
};

export type TileTone = keyof typeof tones;

const IconTile = ({ icon: Icon, tone = "neutral", size = "circle" }: { icon: LucideIcon; tone?: TileTone; size?: keyof typeof sizes }) => (
  <span className={`grid shrink-0 place-items-center ${sizes[size]} ${tones[tone]}`} aria-hidden="true">
    <Icon strokeWidth={2} />
  </span>
);

export default IconTile;
