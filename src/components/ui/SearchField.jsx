import { Search } from "lucide-react";
import { CAMPO } from "./field";

export default function SearchField({ rotulo, className = "", ...props }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-suave" />
      <input type="search" aria-label={rotulo} className={`${CAMPO} !pl-12`} {...props} />
    </div>
  );
}
