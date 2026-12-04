import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

type SearchIconProps = {
  className: string;
};

const SearchIcon = ({ className }: SearchIconProps) => (
  <MagnifyingGlassIcon aria-hidden="true" className={className} />
);

export default SearchIcon;
