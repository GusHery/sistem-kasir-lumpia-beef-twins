import React, { useState, useEffect } from "react";
import { api } from "../api";
import { Customer } from "../types";
import { Plus, Search, UserCircle, Phone, Award, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: "", phone: "" });
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    const data = await api.getCustomers();
    setCustomers(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  await api.createCustomer(formData);

  await fetchData(); // 🔥 penting banget

  setShowModal(false);
  setFormData({ name: "", phone: "" });
};

  const filtered = customers.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.phone.includes(searchQuery));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input type="text" placeholder="Cari pelanggan..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm" />
        </div>
        <button onClick={() => setShowModal(true)} className="bg-indigo-600 text-white font-bold px-6 py-3 rounded-2xl flex items-center hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
          <Plus size={20} className="mr-2" /> Tambah Pelanggan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(customer => (
          <motion.div layout key={customer.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <UserCircle size={24} />
              </div>
              <div className="ml-4">
                <h4 className="font-bold text-slate-800">{customer.name}</h4>
                <div className="flex items-center text-xs text-slate-500 font-medium">
                  <Phone size={12} className="mr-1" /> {customer.phone}
                </div>
              </div>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between">
              <div className="flex items-center text-indigo-600 font-bold">
                <Award size={18} className="mr-2" />
                <span>Poin Member</span>
              </div>
              <span className="text-xl font-black text-slate-800">{customer.points}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-800">Tambah Pelanggan</h3>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-xl"><X size={20} /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-8 space-y-4">
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700">Nama Pelanggan</label>
                  <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700">Nomor Telepon</label>
                  <input type="tel" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl mt-4 hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">
                  Simpan Pelanggan
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
