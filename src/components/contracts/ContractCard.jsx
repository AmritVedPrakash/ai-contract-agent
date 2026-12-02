import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";
import ContractLogo from "./ContractLogo.jsx";
import { formatDate, formatMoney } from "../../utils/helpers.js";

export default function ContractCard({
  contract,
  onDelete,
  onDownload,
  showActions = true,
}) {
  return (
    <article className="rounded-lg border border-line/25 bg-navy-900 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <ContractLogo contract={contract} size="sm" />
          <div className="min-w-0">
            <Link
              to={`/contracts/${contract.id}`}
              className="focus-ring block truncate rounded text-sm font-semibold text-mist transition hover:text-gold-light"
            >
              {contract.title}
            </Link>
            <p className="mt-1 text-xs text-muted">{contract.type}</p>
          </div>
        </div>
        <StatusBadge status={contract.status} size="sm" />
      </div>

      <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
        <div className="min-w-0">
          <dt className="text-[10px] uppercase tracking-wide text-muted/60">Parties</dt>
          <dd className="mt-0.5 truncate text-mist">{contract.firstParty}</dd>
          <dd className="truncate text-muted/80">{contract.secondParty}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-wide text-muted/60">Expiry</dt>
          <dd className="mt-0.5 text-mist">{formatDate(contract.expiryDate)}</dd>
          <dt className="mt-2 text-[10px] uppercase tracking-wide text-muted/60">
            Created
          </dt>
          <dd className="mt-0.5 text-muted/80">{formatDate(contract.createdAt)}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[10px] uppercase tracking-wide text-muted/60">Value</dt>
          <dd className="mt-0.5 text-mist">
            {formatMoney(contract.value, contract.currency)}
          </dd>
          <dt className="mt-2 text-[10px] uppercase tracking-wide text-muted/60">
            Renewals
          </dt>
          <dd className="mt-0.5 text-muted/80">{(contract.renewals || []).length}</dd>
        </div>
      </dl>

      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-line/15 pt-3">
        <Link
          to={`/contracts/${contract.id}`}
          className="focus-ring inline-flex items-center gap-1 rounded text-xs font-medium text-gold-light transition hover:text-gold"
        >
          View details
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>

        {showActions ? (
          <div className="flex items-center gap-1">
            <Link
              to={`/create/${contract.id}`}
              className="focus-ring rounded-md px-2 py-1 text-xs text-muted transition hover:bg-white/5 hover:text-white"
            >
              Edit
            </Link>
            <button
              type="button"
              onClick={() => onDownload?.(contract)}
              className="focus-ring rounded-md px-2 py-1 text-xs text-muted transition hover:bg-white/5 hover:text-white"
            >
              Download
            </button>
            <button
              type="button"
              onClick={() => onDelete?.(contract)}
              className="focus-ring rounded-md px-2 py-1 text-xs text-red-300/80 transition hover:bg-red-500/10 hover:text-red-300"
            >
              Delete
            </button>
          </div>
        ) : (
          <span className="text-[11px] text-muted/50">workspace</span>
        )}
      </div>
    </article>
  );
}
