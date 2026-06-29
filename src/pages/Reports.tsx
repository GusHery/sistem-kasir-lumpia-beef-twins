import { useState, useEffect } from "react";
import { api } from "../api";
import { Transaction } from "../types";
import { Calendar, FileText, Download, Search, Eye } from "lucide-react";
import { motion } from "motion/react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export default function Reports() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const data = await api.getTransactions();
        setTransactions(data);
      } catch (err) {
        console.error("Gagal mengambil transaksi", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  const filtered = transactions.filter(t => 
    t.id.toString().includes(searchQuery) || 
    (t.customer_name && t.customer_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
    t.user_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );
const totalIncome = transactions.reduce(
  (sum, t) => sum + Number(t.total || 0),
  0
);
const grandTotal = filtered.reduce(
  (sum, t) => sum + Number(t.total || 0),
  0
);
const downloadPDF = () => {
  const doc = new jsPDF();

  // ===========================
  // 1. Hitung data
  // ===========================
  const grandTotal = filtered.reduce(
    (sum, t) => sum + Number(t.total || 0),
    0
  );

  const average =
    filtered.length > 0 ? grandTotal / filtered.length : 0;

  const cash = filtered
    .filter(t => t.payment_method === "cash")
    .reduce((sum, t) => sum + Number(t.total || 0), 0);

  const qris = filtered
    .filter(t => t.payment_method === "qris")
    .reduce((sum, t) => sum + Number(t.total || 0), 0);

  const transfer = filtered
    .filter(t => t.payment_method === "transfer")
    .reduce((sum, t) => sum + Number(t.total || 0), 0);

  // ===========================
  // 2. Header PDF
  // ===========================
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("SISTEM KASIR", 105, 15, { align: "center" });

  doc.setFontSize(15);
  doc.text("LAPORAN PENJUALAN", 105, 23, { align: "center" });

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");

  doc.text(
    `Tanggal Cetak : ${new Date().toLocaleDateString("id-ID")}`,
    14,
    35
  );

  doc.text(`Total Transaksi : ${filtered.length}`, 14, 42);

  doc.text(
    `Total Pendapatan : ${formatCurrency(grandTotal)}`,
    120,
    35
  );

  doc.text(
    `Rata-rata : ${formatCurrency(average)}`,
    120,
    42
  );

  // ===========================
  // 3. Tabel
  // ===========================
  autoTable(doc, {
    startY: 50,
    head: [["ID", "Tanggal", "Pelanggan", "Kasir", "Metode", "Total"]],
    body: filtered.map((t) => [
      `${t.id}`,
      new Date(t.created_at).toLocaleDateString("id-ID"),
      t.customer_name || "-",
      t.user_name || "-",
      t.payment_method || "-",
      formatCurrency(Number(t.total || 0)),
    ]),
  });

  // ===========================
  // 4. Ringkasan bawah
  // ===========================
  const finalY = (doc as any).lastAutoTable.finalY + 15;

  doc.setFont("helvetica", "bold");

  doc.text(`Cash : ${formatCurrency(cash)}`, 14, finalY);
  doc.text(`QRIS : ${formatCurrency(qris)}`, 14, finalY + 8);
  doc.text(`Transfer : ${formatCurrency(transfer)}`, 14, finalY + 16);

  doc.text(
    `TOTAL PENDAPATAN : ${formatCurrency(grandTotal)}`,
    14,
    finalY + 30
  );

  doc.text("Mengetahui,", 150, finalY + 20);

  doc.line(145, finalY + 45, 190, finalY + 45);

  doc.text("Administrator", 150, finalY + 50);

  // ===========================
  // 5. Simpan PDF
  // ===========================
  doc.save("Laporan-Transaksi.pdf");
};
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center text-indigo-600 mb-2">
            <Calendar size={20} className="mr-2" />
            <span className="text-sm font-bold uppercase tracking-wider">Bulan Ini</span>
          </div>
          <p className="text-2xl font-black text-slate-800">{formatCurrency(totalIncome)}</p>
          <p className="text-xs text-slate-400 mt-1 font-medium">Total Pendapatan</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center text-emerald-600 mb-2">
            <FileText size={20} className="mr-2" />
            <span className="text-sm font-bold uppercase tracking-wider">Total Transaksi</span>
          </div>
          <p className="text-2xl font-black text-slate-800">{transactions.length}</p>
          <p className="text-xs text-slate-400 mt-1 font-medium">Transaksi Berhasil</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center text-amber-600 mb-2">
            <Download size={20} className="mr-2" />
            <span className="text-sm font-bold uppercase tracking-wider">Export Data</span>
          </div>
          <button
  onClick={downloadPDF}
  className="w-full mt-2 bg-slate-50 text-slate-700 font-bold py-2 rounded-xl border border-slate-200 hover:bg-slate-100 transition-colors"
>
  Download PDF
</button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-lg font-bold text-slate-800">Riwayat Transaksi</h3>
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input type="text" placeholder="Cari ID atau nama..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Tanggal</th>
                <th className="px-6 py-4">Pelanggan</th>
                <th className="px-6 py-4">Kasir</th>
                <th className="px-6 py-4">Metode</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map(t => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors text-sm">
                  <td className="px-6 py-4 font-bold text-slate-800">#{t.id}</td>
                  <td className="px-6 py-4 text-slate-500 font-medium">{new Date(t.created_at).toLocaleDateString('id-ID')}</td>
                  <td className="px-6 py-4 font-bold text-slate-800">{t.customer_name || "-"}</td>
                  <td className="px-6 py-4 text-slate-500 font-medium">{t.user_name}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                      {t.payment_method}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-black text-indigo-600">{formatCurrency(t.total)}</td>
                  <td className="px-6 py-4 text-center">
                    <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
