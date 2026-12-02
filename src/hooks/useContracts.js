import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { mockContracts } from "../data/mockContracts.js";
import { uid } from "../utils/helpers.js";

const STORAGE_KEY = "contractai.contracts.v1";
const ContractsContext = createContext(null);

function loadContracts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return mockContracts;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : mockContracts;
  } catch {
    return mockContracts;
  }
}

function persistContracts(contracts) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contracts));
    return;
  } catch {
    // localStorage can overflow when uploaded files are large. Keep the demo
    // usable by persisting contract metadata without the embedded binary data.
    try {
      const lightweight = contracts.map((contract) => ({
        ...contract,
        fileData: null,
        logoData: null,
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lightweight));
    } catch {
      // Ignore persistence failures — the current session still works.
    }
  }
}

export function ContractsProvider({ children }) {
  const [contracts, setContracts] = useState(loadContracts);

  useEffect(() => {
    persistContracts(contracts);
  }, [contracts]);

  useEffect(() => {
    function handleStorage(event) {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const next = JSON.parse(event.newValue);
        if (Array.isArray(next)) setContracts(next);
      } catch {
        // Ignore malformed data from other tabs.
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const addContract = useCallback((data) => {
    const now = new Date().toISOString();
    const contract = {
      id: uid("c"),
      createdAt: now,
      updatedAt: now,
      review: null,
      fileData: null,
      logoData: null,
      logoName: null,
      value: null,
      currency: "USD",
      renewals: [],
      ...data,
    };
    setContracts((current) => [contract, ...current]);
    return contract;
  }, []);

  const updateContract = useCallback((id, patch) => {
    setContracts((current) =>
      current.map((contract) =>
        contract.id === id
          ? { ...contract, ...patch, updatedAt: new Date().toISOString() }
          : contract
      )
    );
  }, []);

  const attachReview = useCallback((id, review) => {
    setContracts((current) =>
      current.map((contract) =>
        contract.id === id
          ? {
              ...contract,
              review,
              status: contract.status === "Draft" ? "Under Review" : contract.status,
              updatedAt: new Date().toISOString(),
            }
          : contract
      )
    );
  }, []);

  const deleteContract = useCallback((id) => {
    setContracts((current) => current.filter((contract) => contract.id !== id));
  }, []);

  const renewContract = useCallback((id, { newExpiry, note } = {}) => {
    const now = new Date().toISOString();
    setContracts((current) =>
      current.map((contract) => {
        if (contract.id !== id) return contract;
        const entry = {
          renewedAt: now,
          previousExpiry: contract.expiryDate || null,
          newExpiry,
          note: note?.trim() ? note.trim() : null,
        };
        return {
          ...contract,
          expiryDate: newExpiry,
          status: contract.status === "Expired" ? "Under Review" : contract.status,
          renewals: [entry, ...(contract.renewals || [])],
          updatedAt: now,
        };
      })
    );
  }, []);

  const duplicateContract = useCallback(
    (id) => {
      const original = contracts.find((contract) => contract.id === id);
      if (!original) return null;
      const now = new Date().toISOString();
      const created = {
        ...original,
        id: uid("c"),
        title: `${original.title} (Copy)`,
        status: "Draft",
        review: null,
        renewals: [],
        createdAt: now,
        updatedAt: now,
      };
      setContracts((current) => [created, ...current]);
      return created;
    },
    [contracts]
  );

  const replaceContracts = useCallback((next) => {
    setContracts(Array.isArray(next) ? next : []);
  }, []);

  const resetContracts = useCallback(() => {
    setContracts(mockContracts);
  }, []);

  const getContract = useCallback(
    (id) => contracts.find((contract) => contract.id === id),
    [contracts]
  );

  const value = useMemo(
    () => ({
      contracts,
      addContract,
      updateContract,
      deleteContract,
      renewContract,
      duplicateContract,
      replaceContracts,
      attachReview,
      resetContracts,
      getContract,
    }),
    [
      contracts,
      addContract,
      updateContract,
      deleteContract,
      renewContract,
      duplicateContract,
      replaceContracts,
      attachReview,
      resetContracts,
      getContract,
    ]
  );

  return createElement(ContractsContext.Provider, { value }, children);
}

export function useContracts() {
  const context = useContext(ContractsContext);
  if (!context) {
    throw new Error("useContracts must be used inside a ContractsProvider.");
  }
  return context;
}
