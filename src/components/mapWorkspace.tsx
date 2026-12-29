import { useEffect, useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";

type MapWorkspaceProps = {
  map: ReactNode;
  children: ReactNode;
  /** Buttons that float over the map on phones. The side panel has its own from tablet up. */
  controls?: ReactNode;
  /** Stands on the edge of the phone sheet. */
  mascot?: ReactNode;
  /** What a phone shows: a sheet over the map, a page of its own, or a screen that covers the tab bar too. */
  layout?: "sheet" | "page" | "cover";
  /** How much of a phone screen the open sheet takes. */
  sheet?: keyof typeof sheetHeights;
  collapsed?: ReactNode;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
};

const sheetHeights = {
  home: "max-tablet:h-[57%]",
  point: "max-tablet:h-[55%]",
  journey: "max-tablet:h-[58%]",
  places: "max-tablet:h-1/2",
};
const layouts = {
  sheet: "max-tablet:mt-auto max-tablet:bg-surface max-tablet:rounded-t-3xl max-tablet:shadow-[0_-6px_24px_rgba(10,18,48,.12)]",
  page: "max-tablet:h-full max-tablet:bg-page",
  cover: "max-tablet:h-full max-tablet:bg-surface",
};

const MapWorkspace = ({ map, children, controls, mascot, layout = "sheet", sheet = "home", collapsed, expanded = true, onExpandedChange }: MapWorkspaceProps) => {
  const workspaceRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isSheet = layout === "sheet";
  const open = expanded || !isSheet;

  const measure = () => {
    workspaceRef.current?.style.setProperty("--map-bottom-inset", `${panelRef.current?.offsetHeight ?? 0}px`);
  };
  // The map reads this height when it frames a route, so it must be current before the map's effects run.
  useLayoutEffect(measure);
  useEffect(() => {
    const observer = new ResizeObserver(measure);
    if (panelRef.current) observer.observe(panelRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={workspaceRef} data-sheet={isSheet ? sheet : undefined} data-cover={layout === "cover" ? "" : undefined} className="relative h-full min-h-0 overflow-hidden [--map-left-inset:452px] desktop:[--map-left-inset:492px]">
      <div className="absolute inset-0">{map}</div>
      <aside className="pointer-events-none absolute inset-0 z-20 flex min-h-0 flex-col tablet:inset-y-5 tablet:right-auto tablet:left-28 tablet:w-[340px] desktop:w-[380px]" aria-label="Map search and journey details">
        {isSheet && controls && <div className="absolute inset-x-4 top-4 tablet:hidden [&>*]:pointer-events-auto">{controls}</div>}
        <div ref={panelRef} className={`pointer-events-auto relative flex min-h-0 flex-col tablet:h-full tablet:rounded-[28px] tablet:bg-surface tablet:shadow-[0_6px_24px_rgba(10,18,48,.14)] ${layouts[layout]} ${isSheet && open ? sheetHeights[sheet] : ""}`}>
          {isSheet && mascot && <div className="absolute right-[22px] bottom-full -mb-2.5 tablet:hidden" aria-hidden="true">{mascot}</div>}
          {isSheet && <button type="button" className="relative flex h-6 shrink-0 justify-center pt-2 after:absolute after:-inset-y-2 after:w-24 tablet:hidden" aria-label={expanded ? "Collapse panel" : "Expand panel"} aria-expanded={expanded} onClick={() => onExpandedChange?.(!expanded)}><span className="h-1 w-[34px] rounded-full bg-grabber" /></button>}
          {!open && <div className="px-4 pb-tab-bar tablet:hidden">{collapsed}</div>}
          <div className={`${open ? "flex" : "hidden"} min-h-0 flex-1 flex-col overflow-hidden tablet:flex tablet:rounded-[28px]`}>{children}</div>
        </div>
      </aside>
    </div>
  );
};

export default MapWorkspace;
