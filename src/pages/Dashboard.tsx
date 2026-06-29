import { useState, useEffect } from "react";
import { api } from "../api";
import { DashboardStats, Product } from "../types";
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  Package,
  ArrowDownRight,
  Clock
} from "lucide-react";
import { motion } from "motion/react";
import { User } from "../types";

interface DashboardProps {
  user: User;
}

export default function Dashboard({ user }: DashboardProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);

  useEffect(() => {
  const fetchStats = async () => {
    try {
      const data = await api.getStats();

      setStats(data);
      setBestSellers(data.bestSellers || []);

    } catch (err) {
      console.error("Gagal mengambil statistik", err);
    } finally {
      setLoading(false);
    }
  };

  // Ambil data pertama kali
  fetchStats();

  // Refresh setiap 5 detik
  const interval = setInterval(fetchStats, 5000);

  // Bersihkan interval saat keluar halaman
  return () => clearInterval(interval);

}, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  const cards = [
  { 
    title: "Penjualan Hari Ini", 
    value: formatCurrency(stats?.todaySales || 0), 
    icon: TrendingUp, 
    color: "bg-emerald-50 text-emerald-600",
  },
  { 
    title: "Total Transaksi", 
    value: stats?.todayTransactions || 0, 
    icon: ShoppingBag, 
    color: "bg-indigo-50 text-indigo-600",
  },
  { 
    title: "Pelanggan Baru", 
    value: stats?.newCustomers || 0, 
    icon: Users, 
    color: "bg-amber-50 text-amber-600",
  },
  { 
    title: "Stok Menipis", 
    value: stats?.lowStock || 0, 
    icon: Package, 
    color: "bg-rose-50 text-rose-600",

  },
];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
  <div className={`p-3 rounded-2xl ${card.color} transition-transform group-hover:scale-110`}>
    <card.icon size={24} />
  </div>
</div>
            <h3 className="text-slate-500 text-sm font-semibold mb-1">{card.title}</h3>
            <p className="text-2xl font-bold text-slate-800 tracking-tight">{card.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Best Sellers */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-slate-100"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-800">Produk Terlaris</h3>
            <button className="text-indigo-600 text-sm font-bold hover:underline">Lihat Semua</button>
          </div>
          <div className="space-y-6">
            {bestSellers.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between group cursor-pointer">
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500 font-bold mr-4 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{item.name}</p>
                    <p className="text-xs text-slate-400 font-medium">Kategori: Makanan</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-800">{item.total_sold}</p>
                  <p className="text-xs text-slate-400 font-medium">Terjual</p>
                </div>
              </div>
            ))}
            {bestSellers.length === 0 && (
  <div className="text-center py-12 text-slate-400 font-medium">
    Belum ada data penjualan
  </div>
)}
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100"
        >
          <h3 className="text-xl font-bold text-slate-800 mb-8">Aktivitas Terakhir</h3>
          <div className="space-y-4">

  <div>
    <h3 className="text-xl font-bold text-slate-800 mb-4">
      ⚠️ Produk Stok Menipis
    </h3>

    {stats?.lowStockProducts?.length ? (
      stats.lowStockProducts.map((product) => (
        <div
          key={product.id}
          className="flex items-center justify-between py-3 border-b border-slate-100"
        >
          <div>
            <p className="font-semibold text-slate-800">
              {product.name}
            </p>

            <p className="text-xs text-slate-500">
              Segera lakukan restock
            </p>
          </div>

          <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full font-bold">
            {product.stock}
          </span>
        </div>
      ))
    ) : (
      <p className="text-slate-400">
        Semua stok aman.
      </p>
    )}
  </div>

</div>
        </motion.div>
      </div>
    </div>
  );
}
