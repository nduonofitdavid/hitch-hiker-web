import { Search, X } from "lucide-react";
import ProfileMenu from "./profileMenu";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  onFocus?: () => void;
};

const SearchBar = ({value, onChange, placeholder = "Search stops", label = placeholder, onFocus}: SearchBarProps) => (
  <div className="flex w-full min-w-0 items-center gap-3">
    <div
      role="search"
      className="flex min-h-12 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-divider bg-page px-3.5 focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/10"
    >
      <Search size={15} className="shrink-0 text-secondary-text" aria-hidden="true"/>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={onFocus}
        aria-label={label}
        placeholder={placeholder}
        className="w-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-input-outline focus-visible:outline-none tablet:text-sm [&::-webkit-search-cancel-button]:appearance-none"
      />
    </div>

    <div className="block shrink-0 tablet:hidden">
      <ProfileMenu />
    </div>
  </div>
);

export default SearchBar;
