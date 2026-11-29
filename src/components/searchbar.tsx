import { Search, X } from "lucide-react";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  onFocus?: () => void;
};

const SearchBar = ({ value, onChange, placeholder = "Search stops", label = placeholder, onFocus }: SearchBarProps) => (
  <div role="search" className="flex min-h-12 items-center gap-2.5 rounded-xl border border-divider bg-page px-3.5 focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/10">
    <Search size={18} className="shrink-0 text-secondary-text" aria-hidden="true" />
    <input type="search" value={value} onChange={(event) => onChange(event.target.value)} onFocus={onFocus} aria-label={label} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent py-3 text-base outline-none placeholder:text-input-outline focus-visible:outline-none tablet:text-sm [&::-webkit-search-cancel-button]:appearance-none" />
    {value && <button className="grid size-8 shrink-0 place-items-center rounded-full text-secondary-text hover:bg-divider/50" onClick={() => onChange("")} aria-label="Clear search"><X size={15} aria-hidden="true" /></button>}
  </div>
);

export default SearchBar;
