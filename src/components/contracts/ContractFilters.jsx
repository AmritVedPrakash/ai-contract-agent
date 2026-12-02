import { Search, SlidersHorizontal, X } from "lucide-react";
import { Select } from "../common/Input.jsx";
import { CONTRACT_STATUSES, CONTRACT_TYPES } from "../../data/mockContracts.js";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "expiry", label: "Expiry soonest" },
  { value: "title", label: "Title A–Z" },
  { value: "value", label: "Highest value" },
];

export default function ContractFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  type,
  onTypeChange,
  sort,
  onSortChange,
  onReset,
  resultCount,
  total,
}) {
  const hasFilters = Boolean(search || status || type || (sort && sort !== "newest"));

  return (
    <div className="card p-4 sm:p-5">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-end">
        <div className="flex-1">
          <label
            htmlFor="contract-search"
            className="mb-1.5 block text-xs font-medium text-mist"
          >
            Search contracts
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70"
              aria-hidden="true"
            />
            <input
              id="contract-search"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search by contract name, party or type"
              className="h-10 w-full rounded-lg border border-line/40 bg-navy-850/70 pl-9 pr-9 text-sm text-mist transition placeholder:text-muted/50 focus:border-gold/70 focus:outline-none focus:ring-2 focus:ring-gold/20"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="focus-ring absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted transition hover:bg-white/5 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:flex sm:items-end">
          <Select
            label="Status"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            placeholder="All statuses"
            className="sm:w-40 [&_select]:h-10"
          >
            {CONTRACT_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>

          <Select
            label="Contract type"
            value={type}
            onChange={(event) => onTypeChange(event.target.value)}
            placeholder="All types"
            className="sm:w-48 [&_select]:h-10"
          >
            {CONTRACT_TYPES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>

          {onSortChange && (
            <Select
              label="Sort by"
              value={sort}
              onChange={(event) => onSortChange(event.target.value)}
              className="sm:w-44 [&_select]:h-10"
            >
              {SORT_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>
          )}

          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="focus-ring inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line/40 px-3 text-xs font-medium text-muted transition hover:border-line/70 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5 border-t border-line/15 pt-3 text-xs text-muted/70">
        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
        <span>
          Showing <span className="font-semibold text-mist">{resultCount}</span> of{" "}
          <span className="font-semibold text-mist">{total}</span> contracts
        </span>
      </div>
    </div>
  );
}
