import type { ChangeEvent } from "react";
import type { PlaceType } from "../../interfaces/transit";
import { Field } from "./locationFields";
import { fieldClass } from "./formStyles";

type Props = {
  placeTypes: PlaceType[];
  field: (name: "place_type" | "description") => { name: string; value: string; onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void };
};

const PlaceDetailsFields = ({ field, placeTypes }: Props) => <>
    <Field label="Category"><select {...field("place_type")} className={fieldClass}><option value="">Other / not sure</option>{placeTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select></Field>
    <Field label="About this place"><textarea {...field("description")} required minLength={50} maxLength={256} rows={4} placeholder="What is here, how to recognise it, and where the entrance is." className={`${fieldClass} resize-y py-3 leading-relaxed`} /><span className="mt-1.5 block text-[10px] font-normal">50–256 characters. Include details that help someone find it.</span></Field>
  </>;

export default PlaceDetailsFields;
