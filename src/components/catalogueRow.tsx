import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import IconTile, { type TileTone } from "./iconTile";

type CatalogueRowProps = {
  icon: LucideIcon;
  tone?: TileTone;
  name: string;
  detail?: string;
  /** A second action at the end of the row. */
  action?: ReactNode;
  onClick: () => void;
};

const CatalogueRow = ({ icon, tone, name, detail, action, onClick }: CatalogueRowProps) => (
  <li className="flex items-center gap-3">
    <button type="button" className="group flex min-w-0 flex-1 items-center gap-3 py-[9px] text-left focus-visible:-outline-offset-2" onClick={onClick}>
      <IconTile icon={icon} tone={tone} />
      <span className="min-w-0 flex-1">
        <span className="block text-sm leading-[19px] font-medium transition-colors group-hover:text-primary">{name}</span>
        {detail && <span className="block text-xs leading-4 text-secondary-text">{detail}</span>}
      </span>
    </button>
    {action}
  </li>
);

export default CatalogueRow;
