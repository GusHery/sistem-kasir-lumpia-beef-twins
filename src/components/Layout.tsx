import React from "react";
import { User } from "../types";
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  UserCircle, 
  BarChart3, 
  LogOut,
  Menu,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface LayoutProps {
  user: User;
  onLogout: () => void;
  currentPage: string;
  onPageChange: (page: string) => void;
  children: React.ReactNode;
}

export default function Layout({ user, onLogout, currentPage, onPageChange, children }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin"] },
  { id: "pos", label: "Transaksi (POS)", icon: ShoppingCart, roles: ["admin","cashier"] },
  { id: "products", label: "Produk", icon: Package, roles: ["admin"] },
  { id: "users", label: "Manajemen User", icon: Users, roles: ["admin"] },
  { id: "customers", label: "Pelanggan", icon: UserCircle, roles: ["admin","cashier"] },
  { id: "reports", label: "Laporan", icon: BarChart3, roles: ["admin"] },
];
console.log(user);
console.log("Role:", user.role);
  const filteredItems = menuItems.filter(item => item.roles.includes(user.role));

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      {/* Sidebar */}
      <motion.aside   
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        className="bg-white border-r border-slate-200 flex flex-col shadow-sm z-20"
      >
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && (
            <motion.h1 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xl font-bold text-slate-800 tracking-tight"
            >
              Lumpia Beef Twins
            </motion.h1>
          )}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`w-full flex items-center p-3 rounded-xl transition-all ${
                currentPage === item.id 
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-200" 
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <item.icon size={20} className={isSidebarOpen ? "mr-3" : "mx-auto"} />
              {isSidebarOpen && <span className="font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className={`flex items-center ${isSidebarOpen ? "px-2" : "justify-center"} mb-4`}>
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
              {user.name.charAt(0)}
            </div>
            {isSidebarOpen && (
              <div className="ml-3 overflow-hidden">
                <p className="text-sm font-semibold text-slate-800 truncate">{user.name}</p>
                <p className="text-xs text-slate-500 capitalize">{user.role}</p>
              </div>
            )}
          </div>
          <button
            onClick={onLogout}
            className={`w-full flex items-center p-3 rounded-xl text-red-600 hover:bg-red-50 transition-colors`}
          >
            <LogOut size={20} className={isSidebarOpen ? "mr-3" : "mx-auto"} />
            {isSidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="bg-white border-b border-slate-200 p-6 sticky top-0 z-10 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-800 capitalize">
            {menuItems.find(i => i.id === currentPage)?.label || currentPage}
          </h2>
          <div className="text-sm text-slate-500 font-medium">
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </header>
        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
