import { Link } from "react-router-dom";
import {
  ArrowRight,
  Download,
  Eye,
  FileText,
  Pencil,
  Trash2,
} from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";
import ContractCard from "./ContractCard.jsx";
import ContractLogo from "./ContractLogo.jsx";
import { cn, formatDate, formatMoney } from "../../utils/helpers.js";

const iconButton =
  "focus-ring inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-muted transition hover:border-line/40 hover:bg-white/5 hover:text-white";

function EmptyState({ compact }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/25 bg-gold/10 text-gold">
        <FileText className="h-6 w-6" />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-white">No contracts found</h3>
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">
        {compact
          ? "Your workspace is empty. Create your first contract to get started."
          : "Try adjusting your search or filters, or create a new contract."}
      </p>
      <Link
        to="/create"
        className="focus-ring mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-line/60 px-4 text-xs font-semibold text-gold-light transition hover:border-gold hover:bg-gold/10"
      >
        Create contract
      </Link>
    </div>
  );
}

export default function ContractTable({
  contracts,
  onDelete,
  onDownload,
  showActions = true,
  compact = false,
}) {
  if (!contracts.length) return <EmptyState compact={compact} />;

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line/20 text-[10px] uppercase tracking-[0.14em] text-muted/60">
              <th className="px-5 py-3 font-semibold">Contract</th>
              <th className="px-4 py-3 font-semibold">Parties</th>
              {!compact && <th className="px-4 py-3 font-semibold">Created</th>}
              {!compact && <th className="px-4 py-3 font-semibold">Value</th>}
              <th className="px-4 py-3 font-semibold">Expiry</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/10">
            {contracts.map((contract) => (
              <tr
                key={contract.id}
                className="group transition-colors hover:bg-white/[0.02]"
              >
                <td className="px-5 py-3.5">
                  <Link
                    to={`/contracts/${contract.id}`}
                    className="focus-ring flex items-center gap-3 rounded"
                  >
                    <ContractLogo contract={contract} size="sm" />
                    <span className="min-w-0">
                      <span className="block max-w-[240px] truncate text-sm font-medium text-mist transition group-hover:text-gold-light">
                        {contract.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted/70">
                        {contract.type}
                      </span>
                    </span>
                  </Link>
                </td>
                <td className="px-4 py-3.5">
                  <p className="max-w-[190px] truncate text-xs text-mist">
                    {contract.firstParty}
                  </p>
                  <p className="max-w-[190px] truncate text-xs text-muted/70">
                    {contract.secondParty}
                  </p>
                </td>
                {!compact && (
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted">
                    {formatDate(contract.createdAt)}
                  </td>
                )}
                {!compact && (
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-mist">
                    {formatMoney(contract.value, contract.currency)}
                  </td>
                )}
                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted">
                  {formatDate(contract.expiryDate)}
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={contract.status} />
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-0.5">
                    {showActions ? (
                      <>
                        <Link
                          to={`/contracts/${contract.id}`}
                          title="View contract"
                          aria-label={`View ${contract.title}`}
                          className={iconButton}
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          to={`/create/${contract.id}`}
                          title="Edit contract"
                          aria-label={`Edit ${contract.title}`}
                          className={iconButton}
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => onDownload?.(contract)}
                          title="Download contract"
                          aria-label={`Download ${contract.title}`}
                          className={iconButton}
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete?.(contract)}
                          title="Delete contract"
                          aria-label={`Delete ${contract.title}`}
                          className={cn(iconButton, "hover:text-red-300")}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <Link
                        to={`/contracts/${contract.id}`}
                        aria-label={`View ${contract.title}`}
                        className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-md text-muted transition hover:bg-white/5 hover:text-gold-light"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 p-4 md:hidden">
        {contracts.map((contract) => (
          <ContractCard
            key={contract.id}
            contract={contract}
            onDelete={onDelete}
            onDownload={onDownload}
            showActions={showActions}
          />
        ))}
      </div>
    </>
  );
}
