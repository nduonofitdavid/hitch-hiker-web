import { BusFront } from "lucide-react";

const BusStopIcon = ({ selected = false }: { selected?: boolean }) => (
  <span className={`bus-stop-sign ${selected ? "is-selected" : ""}`} aria-hidden="true">
    <span className="bus-stop-plate"><BusFront size={14} strokeWidth={1.8} /></span>
    <span className="bus-stop-pole" />
    <span className="bus-stop-foot" />
  </span>
);

export default BusStopIcon;
