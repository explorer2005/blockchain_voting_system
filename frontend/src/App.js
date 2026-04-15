import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { WalletProvider } from "./context/WalletContext";
import Navbar from "./components/Navbar";
import LoadingSplash from "./components/LoadingSplash";

// Pages
import LandingPage   from "./pages/LandingPage";
import ElectionsPage from "./pages/ElectionsPage";
import ElectionDetail from "./pages/ElectionDetail";
import ResultsPage   from "./pages/ResultsPage";
import ParticipateHub from "./pages/ParticipateHub";
import CandidateRegister from "./pages/CandidateRegister";
import VoterRegister from "./pages/VoterRegister";
import SuggestionsPage from "./pages/SuggestionsPage";
import AdminPanel    from "./pages/AdminPanel";

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <LoadingSplash />;

  return (
    <WalletProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/"                    element={<LandingPage />} />
          <Route path="/elections"           element={<ElectionsPage />} />
          <Route path="/elections/:id"       element={<ElectionDetail />} />
          <Route path="/results/:electionId" element={<ResultsPage />} />
          <Route path="/participate"         element={<ParticipateHub />} />
          <Route path="/participant"         element={<ParticipateHub />} />
          <Route path="/register"            element={<CandidateRegister />} />
          <Route path="/register/voter"      element={<VoterRegister />} />
          <Route path="/register-voter"      element={<VoterRegister />} />
          <Route path="/suggestions"         element={<SuggestionsPage />} />
          <Route path="/admin"               element={<AdminPanel />} />
        </Routes>
      </BrowserRouter>
    </WalletProvider>
  );
}

export default App;