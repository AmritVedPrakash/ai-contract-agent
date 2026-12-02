import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { CheckCircle2, FilePlus2, Trash2, X } from "lucide-react";
import Button from "../components/common/Button.jsx";
import Modal from "../components/common/Modal.jsx";
import ContractFilters from "../components/contracts/ContractFilters.jsx";
import ContractTable from "../components/contracts/ContractTable.jsx";
import { useContracts } from "../hooks/useContracts.js";
import { downloadContract, truncate } from "../utils/helpers.js";

export default function ManageContracts() {
  const { contracts, deleteContract } = useContracts();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState("newest");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [notice, setNotice] = useState(location.state?.notice || "");

  useEffect(() => {
    setSearch(searchParams.get("q") || "");
  }, [searchParams]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = [...contracts].filter((contract) => {
      const haystack = [
        contract.title,
        contract.firstParty,
        contract.secondParty,
        contract.type,
        contract.status,
        contract.description,
        contract.keyTerms,
        contract.id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const matchesSearch = !query || haystack.includes(query);
      const matchesStatus = !status || contract.status === status;
      const matchesType = !type || contract.type === type;
      return matchesSearch && matchesStatus && matchesType;
    });

    const byExpiry = (a, b) =>
      new Date(a.expiryDate || "9999-12-31") - new Date(b.expiryDate || "9999-12-31");
    const byValue = (a, b) => (Number(b.value) || 0) - (Number(a.value) || 0);

    switch (sort) {
      case "oldest":
        list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case "expiry":
        list.sort(byExpiry);
        break;
      case "title":
        list.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
        break;
      case "value":
        list.sort(byValue);
        break;
      case "newest":
      default:
        list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
    }

    return list;
  }, [contracts, search, status, type, sort]);

  function resetFilters() {
    setSearch("");
    setStatus("");
    setType("");
    setSort("newest");
    setSearchParams({}, { replace: true });
  }

  function handleDownload(contract) {
    downloadContract(contract);
    setNotice(`Download started for "${truncate(contract.title, 48)}".`);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    deleteContract(deleteTarget.id);
    setNotice(`"${truncate(deleteTarget.title, 48)}" was deleted.`);
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-white">
            Manage contracts
          </h2>
          <p className="mt-1 text-sm text-muted">
            Search, filter and manage every agreement in your workspace.
          </p>
        </div>
        <Link
          to="/create"
          className="focus-ring inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-gradient-to-r from-[#E0AA48] via-[#D99B2B] to-[#C98A24] px-4 text-sm font-semibold text-[#07111B] shadow-[0_6px_18px_rgba(214,154,43,0.16)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(214,154,43,0.28)] sm:self-auto"
        >
          <FilePlus2 className="h-4 w-4" />
          Create contract
        </Link>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="flex-1">{notice}</p>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss message"
            className="focus-ring rounded p-0.5 text-emerald-200/70 transition hover:text-emerald-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <ContractFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        type={type}
        onTypeChange={setType}
        sort={sort}
        onSortChange={setSort}
        onReset={resetFilters}
        resultCount={filtered.length}
        total={contracts.length}
      />

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/20 px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-white">All contracts</h3>
            <p className="mt-0.5 text-xs text-muted">
              {filtered.length} {filtered.length === 1 ? "contract" : "contracts"}{" "}
              shown
            </p>
          </div>
          <span className="rounded-full border border-line/30 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-muted">
            Local demo data
          </span>
        </div>

        <ContractTable
          contracts={filtered}
          onDelete={setDeleteTarget}
          onDownload={handleDownload}
        />
      </div>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete contract?"
        description="The contract and any saved review will be removed from this workspace."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              <Trash2 className="h-4 w-4" />
              Delete contract
            </Button>
          </>
        }
      >
        {deleteTarget && (
          <>
            <div className="rounded-lg border border-line/25 bg-navy-850/60 px-3.5 py-3">
              <p className="text-sm font-medium text-mist">{deleteTarget.title}</p>
              <p className="mt-0.5 text-xs text-muted">
                {deleteTarget.type} · {deleteTarget.firstParty} /{" "}
                {deleteTarget.secondParty}
              </p>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              This action cannot be undone. Uploaded documents stored in this
              browser will also be removed.
            </p>
          </>
        )}
      </Modal>
    </div>
  );
}
