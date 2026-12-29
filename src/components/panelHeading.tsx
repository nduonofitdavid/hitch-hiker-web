import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";

type PanelHeadingProps = {
  title: string;
  backLabel: string;
  onBack: () => void;
  badge?: ReactNode;
};

const PanelHeading = ({ title, backLabel, onBack, badge }: PanelHeadingProps) => (
  <div className="flex items-center gap-1">
    <button type="button" className="app-icon-button -ml-2.5" aria-label={backLabel} title={backLabel} onClick={onBack}>
      <ChevronLeft size={20} aria-hidden="true" />
    </button>
    <h1 className="app-title min-w-0 flex-1 text-lg">{title}</h1>
    {badge}
  </div>
);

export default PanelHeading;
