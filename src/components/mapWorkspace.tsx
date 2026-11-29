import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

type MapWorkspaceProps = {
  map: ReactNode;
  header: ReactNode;
  children: ReactNode;
  collapsed: ReactNode;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
};

const MapWorkspace = ({ map, header, children, collapsed, expanded, onExpandedChange }: MapWorkspaceProps) => {
  const workspaceRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      workspaceRef.current?.style.setProperty("--mobile-panel-height", `${(sheetRef.current?.offsetHeight ?? 0) + 8}px`);
    });
    if (sheetRef.current) observer.observe(sheetRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={workspaceRef} className="map-workspace relative grid h-full min-h-0 grid-cols-1 overflow-hidden tablet:grid-cols-[340px_minmax(0,1fr)] desktop:grid-cols-[370px_minmax(0,1fr)]">
      <div className="absolute inset-0 min-h-0 tablet:relative tablet:col-start-2 tablet:row-start-1">{map}</div>
      <aside className="pointer-events-none absolute inset-0 z-20 flex min-h-0 flex-col tablet:pointer-events-auto tablet:static tablet:col-start-1 tablet:row-start-1 tablet:border-r tablet:border-divider tablet:bg-surface" aria-label="Map search and journey details">
        <header className="pointer-events-auto m-3 mr-[72px] shrink-0 rounded-xl border border-divider bg-surface p-2 shadow-sm tablet:m-0 tablet:rounded-none tablet:border-x-0 tablet:border-t-0 tablet:p-6 tablet:shadow-none">{header}</header>
        <div ref={sheetRef} className={`pointer-events-auto mt-auto flex min-h-0 flex-col overflow-hidden rounded-t-[22px] border-t border-divider bg-surface shadow-[0_-4px_24px_#192b3410] tablet:mt-0 tablet:max-h-none tablet:flex-1 tablet:rounded-none tablet:border-0 tablet:shadow-none ${expanded ? "max-h-[55%]" : ""}`}>
          <button className="flex min-h-8 shrink-0 items-center justify-center gap-2 text-secondary-text tablet:hidden" aria-label={expanded ? "Collapse panel" : "Expand panel"} aria-expanded={expanded} onClick={() => onExpandedChange(!expanded)}><span className="h-1 w-8 rounded-full bg-divider" />{expanded ? <ChevronDown size={15} aria-hidden="true" /> : <ChevronUp size={15} aria-hidden="true" />}</button>
          {!expanded && <div className="px-5 pb-4 tablet:hidden">{collapsed}</div>}
          <div className={`${expanded ? "flex" : "hidden"} min-h-0 flex-1 flex-col tablet:flex`}>{children}</div>
        </div>
      </aside>
    </div>
  );
};

export default MapWorkspace;
