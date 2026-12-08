
import { useState } from "react";
import Dashboard from "./pages/Dashboard";
import Donors from "./pages/Donors";
import Receivers from "./pages/Receivers";
import FoodDonations from "./pages/FoodDonations";
import Volunteers from "./pages/Volunteers";
import Deliveries from "./pages/Deliveries";
import Settings from "./pages/Settings";

function App() {
  const [currentPage, setCurrentPage] = useState("dashboard");

  return (
    <>
      {currentPage === "dashboard" && (
        <Dashboard
          currentPage={currentPage}
          onNavigate={setCurrentPage}
        />
      )}

      {currentPage === "donors" && (
        <Donors
          currentPage={currentPage}
          onNavigate={setCurrentPage}
        />
      )}

      {currentPage === "receivers" && (
        <Receivers
          currentPage={currentPage}
          onNavigate={setCurrentPage}
        />
      )}

      {currentPage === "food-donations" && (
        <FoodDonations
          currentPage={currentPage}
          onNavigate={setCurrentPage}
        />
     )}

      {currentPage === "volunteers" && (
        <Volunteers
          currentPage={currentPage}
          onNavigate={setCurrentPage}
        />
     )}

      {currentPage === "deliveries" && (
        <Deliveries
          currentPage={currentPage}
          onNavigate={setCurrentPage}
        />
     )}

      {currentPage === "settings" && (
        <Settings
          currentPage={currentPage}
          onNavigate={setCurrentPage}
        />
     )}

    </>
  );
}

export default App;

