import { Search } from "lucide-react";
import ProfileMenu from "./profileMenu";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  onFocus?: () => void;
  /** Sits over the map on phones, with the account menu inside it. */
  floating?: boolean;
};

const SearchBar = ({value, onChange, placeholder = "Search stops", label = placeholder, onFocus, floating = false}: SearchBarProps) => (
  <div className={`flex h-12 w-full min-w-0 items-center rounded-3xl pr-[5px] focus-within:ring-[1.5px] focus-within:ring-action ${floating ? "map-float" : "bg-field"}`}>
    <div role="search" className="flex h-full min-w-0 flex-1 items-center gap-2.5 pl-4">
      <Search size={18} className="shrink-0 text-primary" aria-hidden="true"/>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={onFocus}
        aria-label={label}
        placeholder={placeholder}
        className="h-full w-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-sm! placeholder:text-secondary-text! focus-visible:outline-none tablet:text-sm [&::-webkit-search-cancel-button]:appearance-none"
      />
    </div>
    {floating && <ProfileMenu />}
  </div>
);

export default SearchBar;
