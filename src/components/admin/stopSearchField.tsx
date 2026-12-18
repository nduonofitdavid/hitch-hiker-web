import { useEffect, useId, useRef, useState } from "react";
import { LoaderCircle, Search, X } from "lucide-react";
import { apiErrorMessage } from "../../common/api";
import { getAdminStop } from "../../common/adminCatalogue";
import { useAdminStopSearch } from "../../hooks/useAdminStopSearch";
import type { AdminStop } from "../../interfaces/adminCatalogue";

type Props = { label: string; name: string; defaultValue?: string; disabled?: boolean; isActive?: boolean };

const StopSearchField = ({ label, name, defaultValue, disabled = false, isActive = true }: Props) => {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resolveRef = useRef<AbortController | null>(null);
  const [selection, setSelection] = useState<AdminStop | null>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [resolving, setResolving] = useState(Boolean(defaultValue));
  const [resolveError, setResolveError] = useState("");
  const [resolveRevision, setResolveRevision] = useState(0);
  const results = useAdminStopSearch(query, isActive, open && !selection && !disabled);

  useEffect(() => {
    if (!defaultValue) return;
    const controller = new AbortController();
    resolveRef.current = controller;
    const resolve = async () => {
      setResolving(true); setResolveError("");
      try {
        const stop = await getAdminStop(defaultValue, controller.signal);
        if (!controller.signal.aborted) setSelection(stop);
      } catch (error) {
        if (!controller.signal.aborted) setResolveError(apiErrorMessage(error));
      } finally { if (!controller.signal.aborted) setResolving(false); }
    };
    void resolve();
    return () => controller.abort();
  }, [defaultValue, resolveRevision]);

  useEffect(() => {
    inputRef.current?.setCustomValidity(selection ? "" : "Choose a stop from the search results.");
  }, [selection]);

  const choose = (stop: AdminStop) => {
    resolveRef.current?.abort();
    setSelection(stop); setQuery(""); setOpen(false); setActiveIndex(-1);
    setResolving(false); setResolveError("");
    inputRef.current?.setCustomValidity("");
    inputRef.current?.focus();
  };
  const edit = (value: string) => {
    resolveRef.current?.abort();
    setSelection(null); setQuery(value); setOpen(true); setActiveIndex(-1);
    setResolving(false); setResolveError("");
    inputRef.current?.setCustomValidity("Choose a stop from the search results.");
  };
  const showResults = open && !selection && !disabled;
  const activeOption = activeIndex >= 0 && activeIndex < results.stops.length ? activeIndex : -1;

  return <div ref={rootRef} className="relative min-w-0" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false); }}>
    <label htmlFor={id} className="block text-xs font-medium text-secondary-text">{label}</label>
    <input type="hidden" name={name} value={selection?.id ?? ""} disabled={disabled} />
    <div className="mt-2 flex items-center gap-2 rounded-lg border border-divider bg-page px-3 focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/10">
      {resolving ? <LoaderCircle size={15} className="shrink-0 animate-spin text-primary" aria-hidden="true" /> : <Search size={15} className="shrink-0 text-secondary-text" aria-hidden="true" />}
      <input ref={inputRef} id={id} role="combobox" aria-autocomplete="list" aria-expanded={showResults} aria-controls={showResults ? `${id}-results` : undefined} aria-activedescendant={showResults && activeOption >= 0 ? `${id}-option-${activeOption}` : undefined} aria-describedby={`${id}-help`} autoComplete="off" required maxLength={128} disabled={disabled} value={selection?.name ?? query} placeholder={resolving ? "Loading selected stop…" : "Search by stop name"} onChange={(event) => edit(event.target.value)} onFocus={() => setOpen(true)} onKeyDown={(event) => {
        if (event.key === "Escape" && open) { event.preventDefault(); event.stopPropagation(); setOpen(false); }
        else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault(); setOpen(true);
          setActiveIndex(results.stops.length ? activeOption < 0 ? (event.key === "ArrowDown" ? 0 : results.stops.length - 1) : (activeOption + (event.key === "ArrowDown" ? 1 : -1) + results.stops.length) % results.stops.length : -1);
        } else if (event.key === "Enter" && showResults) {
          event.preventDefault();
          if (activeOption >= 0) choose(results.stops[activeOption]);
        }
      }} className="min-h-11 w-full min-w-0 bg-transparent text-sm text-main-text outline-none" />
      {(selection || query) && !disabled && <button type="button" aria-label={`Clear ${label.toLowerCase()}`} onClick={() => { edit(""); inputRef.current?.focus(); }} className="grid size-8 shrink-0 place-items-center rounded-lg text-secondary-text hover:bg-surface"><X size={14} aria-hidden="true" /></button>}
    </div>
    <p id={`${id}-help`} className="mt-1.5 text-[11px] leading-5 text-secondary-text">{selection ? `${selection.latitude.toFixed(5)}, ${selection.longitude.toFixed(5)}${selection.is_active ? "" : " · Inactive stop"}` : "Type at least 2 characters, then select a matching stop."}</p>
    {resolveError && <p role="alert" className="mt-2 text-xs leading-5 text-error-text">{resolveError} <button type="button" disabled={disabled} onClick={() => setResolveRevision((value) => value + 1)} className="min-h-9 font-medium underline">Reload selected stop</button></p>}
    {showResults && <div className="absolute right-0 left-0 z-20 mt-1 rounded-xl border border-divider bg-surface p-1 shadow-lg">
      <p role="status" className="px-3 py-2 text-[11px] text-secondary-text">{query.trim().length < 2 ? "Search by stop name." : results.loading ? "Searching stops…" : results.error ? results.error : results.stops.length ? `${results.stops.length} matching stops${results.hasMore ? "; keep typing to narrow the results" : ""}.` : "No matching stops. Try another name."}</p>
      {results.error && <button type="button" onClick={results.retry} className="min-h-9 px-3 text-xs font-medium text-primary">Retry search</button>}
      <ul id={`${id}-results`} role="listbox" aria-label={`${label} results`} className="max-h-52 overflow-y-auto">{results.stops.map((stop, index) => <li key={stop.id} id={`${id}-option-${index}`} role="option" aria-selected={activeOption === index} className={`cursor-pointer rounded-lg px-3 py-3 ${activeOption === index ? "bg-selected-item" : "hover:bg-page"}`} onMouseDown={(event) => event.preventDefault()} onClick={() => choose(stop)}>
        <span className="block text-xs font-medium">{stop.name}</span><span className="mt-1 block text-[10px] text-secondary-text">{stop.latitude.toFixed(5)}, {stop.longitude.toFixed(5)}{!stop.is_active && " · Inactive"}</span>
      </li>)}</ul>
    </div>}
  </div>;
};

export default StopSearchField;
