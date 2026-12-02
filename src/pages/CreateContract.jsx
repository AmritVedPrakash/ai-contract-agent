import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, FileX2, Sparkles } from "lucide-react";
import ContractForm from "../components/contracts/ContractForm.jsx";
import { useContracts } from "../hooks/useContracts.js";

export default function CreateContract() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getContract, addContract, updateContract } = useContracts();

  const isEdit = Boolean(id);
  const contract = isEdit ? getContract(id) : null;

  if (isEdit && !contract) {
    return (
      <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/25 bg-gold/10 text-gold">
          <FileX2 className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-base font-semibold text-white">
          Contract not found
        </h2>
        <p className="mt-1 max-w-sm text-sm text-muted">
          This contract may have been deleted, or the link is incorrect.
        </p>
        <Link
          to="/contracts"
          className="focus-ring mt-5 inline-flex h-10 items-center gap-2 rounded-lg border border-line/60 px-4 text-sm font-semibold text-gold-light transition hover:border-gold hover:bg-gold/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to contracts
        </Link>
      </div>
    );
  }

  async function handleSubmit({ values, fileMeta, logoMeta, intent }) {
    if (isEdit) {
      const statusPatch = intent === "Draft" ? { status: "Draft" } : {};
      updateContract(id, {
        ...values,
        ...(fileMeta || {}),
        ...(logoMeta || {}),
        ...statusPatch,
      });
      navigate(`/contracts/${id}`, {
        state: { notice: "Contract updated successfully." },
      });
      return;
    }

    const status = intent === "Draft" ? "Draft" : "Under Review";
    const created = addContract({
      ...values,
      status,
      ...(fileMeta || {}),
      ...(logoMeta || {}),
    });

    navigate(`/contracts/${created.id}`, {
      state: {
        notice:
          status === "Draft"
            ? "Draft saved. You can submit it for review when ready."
            : "Contract created and added to the review queue.",
      },
    });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <Link
          to={isEdit ? `/contracts/${id}` : "/contracts"}
          className="focus-ring inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-muted transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isEdit ? "Back to contract" : "Back to contracts"}
        </Link>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white">
              {isEdit ? "Edit contract" : "Create a new contract"}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {isEdit
                ? "Update the agreement details or replace the attached document."
                : "Add the core agreement details and attach the current document."}
            </p>
          </div>
          
        </div>
      </div>

      <ContractForm
        key={contract?.id || "new"}
        initialContract={contract}
        mode={isEdit ? "edit" : "create"}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
