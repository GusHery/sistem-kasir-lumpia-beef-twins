import { useState, useEffect } from "react";
import { User } from "./types";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import POS from "./pages/POS";
import Products from "./pages/Products";
import Users from "./pages/Users";
import Customers from "./pages/Customers";
import Reports from "./pages/Reports";
import Layout from "./components/Layout";

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
  const [currentPage, setCurrentPage] = useState(
  user?.role === "cashier" ? "pos" : "dashboard"
);

  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
  }, [user]);
useEffect(() => {
  if (user) {
    setCurrentPage(user.role === "cashier" ? "pos" : "dashboard");
  }
}, [user]);
  if (!user) {
    return <Login onLogin={setUser} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
      return <Dashboard user={user} />;;
      case "pos": return <POS user={user} />;
      case "products": return <Products />;
      case "users": return <Users />;
      case "customers": return <Customers />;
      case "reports": return <Reports />;
      default:return <Dashboard user={user} />;
    }
  };

  return (
    <Layout user={user} onLogout={() => setUser(null)} currentPage={currentPage} onPageChange={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}
