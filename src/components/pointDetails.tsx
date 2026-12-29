import type { ReactNode } from "react";
import { Flag, MapPin, Navigation2, Star, X } from "lucide-react";
import CatalogueRow from "./catalogueRow";

type PointDetailsProps = {
  name: string;
  detail: string;
  description?: string;
  saved: boolean;
  onToggleSaved: () => void;
  onClose: () => void;
  onDirections: () => void;
  onStartHere: () => void;
  onReport: () => void;
  children?: ReactNode;
};

/* The panel for one stop or place, opened from the map or a list. */
const PointDetails = ({ name, detail, description, saved, onToggleSaved, onClose, onDirections, onStartHere, onReport, children }: PointDetailsProps) => (
  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-tab-bar scrollbar-none tablet:px-5 tablet:pt-[22px]">
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <h1 className="app-title text-[19px] break-words tablet:text-[22px]">{name}</h1>
        <p className="mt-1 text-[13px] leading-[18px] text-secondary-text">{detail}</p>
      </div>
      <button type="button" className="app-icon-button -mr-2 text-secondary-text" aria-label="Close" onClick={onClose}><X size={19} aria-hidden="true" /></button>
    </div>
    {description && <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-secondary-text">{description}</p>}
    <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 scrollbar-none tablet:-mx-5 tablet:px-5">
      <button type="button" className="app-pill bg-action text-white hover:bg-action-hover" onClick={onDirections}><Navigation2 size={16} aria-hidden="true" />Directions</button>
      <button type="button" className="app-pill" onClick={onStartHere}><MapPin size={16} className="text-accent-green" aria-hidden="true" />Start here</button>
      <button type="button" className="app-pill" aria-pressed={saved} onClick={onToggleSaved}><Star size={16} className="text-accent-amber" fill={saved ? "currentColor" : "none"} aria-hidden="true" />{saved ? "Saved" : "Save"}</button>
    </div>
    {children}
    <ul className="mt-2"><CatalogueRow icon={Flag} tone="red" name="Report a problem" onClick={onReport} /></ul>
  </div>
);

export default PointDetails;
