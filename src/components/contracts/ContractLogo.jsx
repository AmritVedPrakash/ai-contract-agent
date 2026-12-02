import { cn, getInitials } from "../../utils/helpers.js";

const sizes = {
  sm: "h-8 w-8 text-[10px]",
  md: "h-10 w-10 text-xs",
  lg: "h-14 w-14 text-sm",
};

export default function ContractLogo({ contract, size = "md", className }) {
  const name = contract?.title || contract?.firstParty || "Contract";
  const safeSize = sizes[size] || sizes.md;

  if (contract?.logoData) {
    return (
      <img
        src={contract.logoData}
        alt={`${name} logo`}
        className={cn(
          "shrink-0 rounded-lg border border-line/30 bg-white object-contain",
          safeSize,
          className
        )}
      />
    );
  }

  const initials = getInitials(contract?.firstParty || contract?.title || "C") || "C";

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold/10 font-semibold text-gold",
        safeSize,
        className
      )}
    >
      {initials}
    </span>
  );
}
