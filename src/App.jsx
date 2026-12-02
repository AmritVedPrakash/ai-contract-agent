import { Navigate, Route, Routes } from "react-router-dom";
import DashboardLayout from "./components/layout/DashboardLayout.jsx";
import { ContractsProvider } from "./hooks/useContracts.js";
import Dashboard from "./pages/Dashboard.jsx";
import CreateContract from "./pages/CreateContract.jsx";
import ReviewContract from "./pages/ReviewContract.jsx";
import ManageContracts from "./pages/ManageContracts.jsx";
import ContractDetails from "./pages/ContractDetails.jsx";
import Settings from "./pages/Settings.jsx";

export default function App() {
  return (
    <ContractsProvider>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/create" element={<CreateContract />} />
          <Route path="/create/:id" element={<CreateContract />} />
          <Route path="/review" element={<ReviewContract />} />
          <Route path="/contracts" element={<ManageContracts />} />
          <Route path="/contracts/:id" element={<ContractDetails />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </ContractsProvider>
  );
}
