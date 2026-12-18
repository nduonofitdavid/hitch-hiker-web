import type { ChangeEvent, ReactNode } from "react";
import { fieldClass } from "./formStyles";

type LocationField = "name" | "latitude" | "longitude";
type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export const Field = ({ label, children }: { label: string; children: ReactNode }) => <label className="block min-w-0 text-xs font-medium text-secondary-text">{label}{children}</label>;

const LocationFields = ({ field }: { field: (name: LocationField) => { name: string; value: string; onChange: (event: ChangeEvent<Control>) => void } }) => <>
  <Field label="Name"><input {...field("name")} required maxLength={128} autoComplete="off" placeholder="The name people know it by" className={fieldClass} /></Field>
  <div className="grid grid-cols-2 gap-3">
    <Field label="Latitude"><input {...field("latitude")} type="number" required min={-90} max={90} step="any" placeholder="9.0765" className={fieldClass} /></Field>
    <Field label="Longitude"><input {...field("longitude")} type="number" required min={-180} max={180} step="any" placeholder="7.3986" className={fieldClass} /></Field>
  </div>
  <p className="text-[11px] leading-relaxed text-secondary-text">Use the exact boarding point or entrance coordinates, in decimal degrees.</p>
</>;

export default LocationFields;
