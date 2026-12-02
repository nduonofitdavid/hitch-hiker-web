import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { AlertCircle, LoaderCircle, X } from "lucide-react";
import { apiErrorMessage } from "../../common/api";
import { saveAdminLookup, saveAdminPlace, saveAdminRoute, saveAdminStop } from "../../common/adminCatalogue";
import type { AdminPlace, AdminRoute, AdminStop, CatalogueItem, CatalogueLookups, LookupItem, LookupKind } from "../../interfaces/adminCatalogue";

export type EditorKind = "stops" | "routes" | "places" | LookupKind;
export interface CatalogueEditorProps {
  kind: EditorKind;
  item?: CatalogueItem | LookupItem;
  byReference?: boolean;
  lookups: CatalogueLookups;
  stops: AdminStop[];
  moreStops: boolean;
  stopsLoading: boolean;
  stopsError: string;
  onLoadStops: () => void;
  onClose: () => void;
  onSaved: (item: CatalogueItem | LookupItem) => void;
}
const inputClass = "mt-2 min-h-11 w-full min-w-0 rounded-lg border border-divider bg-page px-3 text-sm text-main-text outline-none focus:border-primary focus:ring-3 focus:ring-primary/10 disabled:opacity-60";
const uuidPattern = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";
const names: Record<EditorKind, string> = { stops: "stop", routes: "route", places: "place", countries: "country", cities: "city", modes: "transport mode", types: "place type" };
const Field = ({ label, children }: { label: string; children: ReactNode }) => <label className="block min-w-0 text-xs font-medium text-secondary-text">{label}{children}</label>;

const StopField = ({ label, name, value, stops, disabled }: { label: string; name: string; value: string; stops: AdminStop[]; disabled: boolean }) => {
  const [useReference, setUseReference] = useState(Boolean(value && !stops.some((stop) => stop.id === value)));
  const [selected, setSelected] = useState(value);
  return <div className="min-w-0">
    <Field label={label}>{useReference ? <input name={name} className={`${inputClass} font-mono text-xs`} defaultValue={value} required pattern={uuidPattern} placeholder="Stop reference (UUID)" disabled={disabled} /> : <select name={name} className={inputClass} value={selected} onChange={(event) => setSelected(event.target.value)} required disabled={disabled}>
      <option value="">Choose a stop</option>
      {value && !stops.some((stop) => stop.id === value) && <option value={value}>{value}</option>}
      {stops.map((stop) => <option value={stop.id} key={stop.id}>{stop.name} · {stop.latitude.toFixed(4)}, {stop.longitude.toFixed(4)}</option>)}
    </select>}</Field>
    <button type="button" className="mt-1 min-h-9 text-[11px] text-primary underline-offset-4 hover:underline disabled:opacity-50" disabled={disabled} onClick={() => setUseReference((current) => !current)}>{useReference ? "Choose from loaded stops" : "Enter a stop reference instead"}</button>
  </div>;
};

const CatalogueEditor = ({ kind, item, byReference = false, lookups, stops, moreStops, stopsLoading, stopsError, onLoadStops, onClose, onSaved }: CatalogueEditorProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const busyRef = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const isLocation = kind === "stops" || kind === "places";
  const location = isLocation ? item as AdminStop | AdminPlace | undefined : undefined;
  const place = kind === "places" ? item as AdminPlace | undefined : undefined;
  const route = kind === "routes" ? item as AdminRoute | undefined : undefined;
  const lookup = item && "name" in item ? item : undefined;
  const initialCity = location?.city ?? lookups.cities.find((city) => city.name.toLowerCase() === "abuja")?.id ?? lookups.cities[0]?.id ?? "";
  const availableCities = location && !lookups.cities.some((city) => city.id === location.city) ? [...lookups.cities, { id: location.city, name: `City · ${location.city.slice(0, 8)}`, country: location.country }] : lookups.cities;
  const [cityId, setCityId] = useState(initialCity);
  const [modeIds, setModeIds] = useState(route?.transport_modes.map((mode) => mode.id) ?? []);
  const [countryId, setCountryId] = useState(item && "country" in item ? item.country : lookups.countries[0]?.id ?? "");
  const editing = Boolean(item || byReference);
  const title = `${editing ? "Update" : "Add"} ${names[kind]}`;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => { requestRef.current?.abort(); dialog?.close(); };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busyRef.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const id = byReference ? text("reference") : item?.id;
    const name = text("name");
    if (kind !== "routes" && !name) {
      const control = form.elements.namedItem("name") as HTMLInputElement;
      control.setCustomValidity("Enter a name."); control.reportValidity(); return;
    }
    if (kind === "routes" && text("start") === text("end")) { setError("Choose two different stops for this route."); return; }
    if (kind === "routes" && !modeIds.length) { setError("Select at least one transport mode."); return; }
    if ((kind === "places" || kind === "types") && text("description").length < (kind === "types" ? 25 : 50)) {
      const control = form.elements.namedItem("description") as HTMLTextAreaElement;
      control.setCustomValidity(`Enter at least ${kind === "types" ? 25 : 50} characters, excluding spaces at the beginning and end.`); control.reportValidity(); return;
    }
    if (kind === "places" && place?.is_active && data.get("is_active") !== "on" && !window.confirm(`Make ${place.name} unavailable to travellers?`)) return;
    const controller = new AbortController();
    requestRef.current = controller;
    busyRef.current = true;
    setPending(true); setError("");
    try {
      let saved: CatalogueItem | LookupItem;
      if (isLocation) {
        const city = availableCities.find((entry) => entry.id === cityId);
        if (!city) throw new Error("Choose a city before saving.");
        const payload = { name, latitude: Number(text("latitude")), longitude: Number(text("longitude")), city: city.id, country: city.country };
        saved = kind === "stops" ? await saveAdminStop(payload, id, controller.signal) : await saveAdminPlace({ ...payload, description: text("description"), place_type: text("place_type") || null, is_active: data.get("is_active") === "on" }, id, controller.signal);
      } else if (kind === "routes") {
        saved = await saveAdminRoute({ start: text("start"), end: text("end"), time: Number(text("time")), price: Number(text("price")), transport_mode: modeIds }, id, controller.signal);
      } else {
        saved = await saveAdminLookup(kind, { name, country: kind === "cities" ? countryId : undefined, description: kind === "types" ? text("description") : undefined }, id, controller.signal);
      }
      if (!controller.signal.aborted) onSaved(saved);
    } catch (failure) {
      if (!controller.signal.aborted) setError(apiErrorMessage(failure));
    } finally {
      if (!controller.signal.aborted) { busyRef.current = false; setPending(false); }
    }
  };

  return <dialog ref={dialogRef} aria-labelledby="catalogue-editor-title" className="fixed inset-0 m-auto max-h-[calc(100dvh_-_32px)] w-[calc(100%_-_32px)] max-w-[620px] overflow-y-auto rounded-2xl border border-divider bg-surface p-0 text-main-text shadow-xl backdrop:bg-black/45 backdrop:backdrop-blur-[3px]" onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-divider bg-surface px-5 py-5 tablet:px-6">
      <div><h2 id="catalogue-editor-title" className="text-lg font-semibold tracking-tight">{title}</h2><p className="mt-1 text-xs leading-relaxed text-secondary-text">{kind === "routes" ? "A route describes travel in one direction between two stops." : "Changes are published to the shared city catalogue."}</p></div>
      <button type="button" aria-label="Close editor" className="-mt-2 -mr-2 grid size-10 shrink-0 place-items-center rounded-lg text-secondary-text hover:bg-page" onClick={onClose}><X size={18} aria-hidden="true" /></button>
    </header>
    <form onSubmit={submit} aria-busy={pending}>
      <fieldset disabled={pending} className="space-y-5 px-5 py-5 tablet:px-6">
        {byReference && <><Field label="Existing reference"><input name="reference" required pattern={uuidPattern} placeholder="Paste the existing reference (UUID)" className={`${inputClass} font-mono text-xs`} autoFocus /></Field><p className="rounded-lg bg-page p-3 text-xs leading-relaxed text-secondary-text">Enter all current details, including the changes. Inactive places are unavailable in the public list, so their existing details must be supplied.</p></>}
        {item && <Field label="Reference"><input readOnly value={item.id} onFocus={(event) => event.currentTarget.select()} className={`${inputClass} min-h-9 font-mono text-[11px] text-secondary-text`} /></Field>}
        {kind !== "routes" && <Field label="Name"><input name="name" required maxLength={kind === "modes" || kind === "types" ? 50 : 128} defaultValue={lookup?.name ?? ""} placeholder={`Name of the ${names[kind]}`} className={inputClass} autoFocus={!byReference} onInput={(event) => event.currentTarget.setCustomValidity("")} /></Field>}
        {isLocation && <>
          <Field label="City"><select value={cityId} onChange={(event) => setCityId(event.target.value)} required className={inputClass}><option value="">Choose a city</option>{availableCities.map((city) => <option value={city.id} key={city.id}>{city.name} · {lookups.countries.find((country) => country.id === city.country)?.name ?? `Country · ${city.country.slice(0, 8)}`}</option>)}</select></Field>
          <div className="grid grid-cols-2 gap-3"><Field label="Latitude"><input name="latitude" type="number" required min={-90} max={90} step="any" defaultValue={location?.latitude} placeholder="9.0765" className={inputClass} /></Field><Field label="Longitude"><input name="longitude" type="number" required min={-180} max={180} step="any" defaultValue={location?.longitude} placeholder="7.3986" className={inputClass} /></Field></div>
          <p className="-mt-3 text-[11px] leading-relaxed text-secondary-text">Use the boarding point or entrance coordinates, in decimal degrees.</p>
        </>}
        {kind === "cities" && <Field label="Country"><select value={countryId} onChange={(event) => setCountryId(event.target.value)} required className={inputClass}><option value="">Choose a country</option>{countryId && !lookups.countries.some((country) => country.id === countryId) && <option value={countryId}>Country · {countryId.slice(0, 8)}</option>}{lookups.countries.map((country) => <option value={country.id} key={country.id}>{country.name}</option>)}</select></Field>}
        {kind === "places" && <Field label="Place type"><select name="place_type" defaultValue={place?.place_type ?? ""} className={inputClass}><option value="">No category</option>{place?.place_type && !lookups.types.some((type) => type.id === place.place_type) && <option value={place.place_type}>{place.place_type}</option>}{lookups.types.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select></Field>}
        {(kind === "places" || kind === "types") && <Field label={`Description (${kind === "types" ? "25–128" : "50–256"} characters)`}><textarea name="description" defaultValue={lookup && "description" in lookup && typeof lookup.description === "string" ? lookup.description : ""} required minLength={kind === "types" ? 25 : 50} maxLength={kind === "types" ? 128 : 256} placeholder="A useful description for people exploring the city" rows={3} className={`${inputClass} resize-y py-3`} onInput={(event) => event.currentTarget.setCustomValidity("")} /></Field>}
        {kind === "places" && <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" name="is_active" defaultChecked={place?.is_active ?? true} className="size-4 accent-action" /><span>Available to travellers</span></label>}
        {kind === "routes" && <>
          <div className="grid gap-2 tablet:grid-cols-2 tablet:gap-4"><StopField label="From stop" name="start" value={route?.start ?? ""} stops={stops} disabled={pending} /><StopField label="To stop" name="end" value={route?.end ?? ""} stops={stops} disabled={pending} /></div>
          {(moreStops || stopsError || stopsLoading) && <div className="rounded-lg border border-divider px-3 py-2 text-xs text-secondary-text">{stopsError && <p role="alert" className="mb-2 text-error-text">{stopsError}</p>}<button type="button" onClick={onLoadStops} disabled={stopsLoading} className="inline-flex min-h-9 items-center gap-2 font-medium text-primary disabled:opacity-60">{stopsLoading && <LoaderCircle size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}{stopsLoading ? "Loading stops…" : stopsError ? "Try loading stops again" : "Load more stop options"}</button></div>}
          <div className="grid grid-cols-2 gap-3"><Field label="Travel time (minutes)"><input name="time" type="number" required min={0.01} step="any" defaultValue={route?.time} placeholder="25" className={inputClass} /></Field><Field label="Fare (NGN)"><input name="price" type="number" required min={0} max={999999999999.99} step="0.01" defaultValue={route?.price} placeholder="500" className={inputClass} /></Field></div>
          <fieldset><legend className="text-xs font-medium text-secondary-text">Transport modes · choose at least one</legend><div className="mt-2 flex flex-wrap gap-2">{[...lookups.modes, ...(route?.transport_modes.filter((mode) => !lookups.modes.some((entry) => entry.id === mode.id)) ?? [])].map((mode) => <label key={mode.id} className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs ${modeIds.includes(mode.id) ? "border-primary/40 bg-selected-item text-primary" : "border-divider"}`}><input type="checkbox" checked={modeIds.includes(mode.id)} onChange={(event) => setModeIds((current) => event.target.checked ? [...current, mode.id] : current.filter((id) => id !== mode.id))} className="size-3.5 accent-action" />{mode.name}</label>)}</div>{!lookups.modes.length && <p className="mt-2 text-xs text-secondary-text">Add a transport mode in Catalogue → Lookups first.</p>}</fieldset>
        </>}
        {error && <p role="alert" className="flex items-start gap-2 rounded-lg bg-error-bg p-3 text-xs leading-relaxed text-error-text"><AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />{error}</p>}
      </fieldset>
      <footer className="sticky bottom-0 flex justify-end gap-3 border-t border-divider bg-surface px-5 py-4 tablet:px-6"><button type="button" onClick={onClose} className="min-h-11 rounded-lg border border-divider px-4 text-sm font-medium hover:bg-page">Cancel</button><button type="submit" disabled={pending} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-action px-5 text-sm font-semibold text-white hover:bg-action-hover disabled:opacity-60">{pending && <LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}{pending ? "Saving…" : editing ? "Save changes" : `Add ${names[kind]}`}</button></footer>
    </form>
  </dialog>;
};

export default CatalogueEditor;
