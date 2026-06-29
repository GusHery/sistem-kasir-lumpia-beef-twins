import React, { useState, useEffect } from "react";
import { api } from "../api";
import { User } from "../types";
import { Plus, Edit2, Trash2, Shield, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({ username: "", password: "", name: "", role: "cashier" });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    const data = await api.getUsers();
    setUsers(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      await api.updateUser(editingUser.id, formData);
    } else {
      await api.createUser(formData);
    }
    setShowModal(false);
    setEditingUser(null);
    setFormData({ username: "", password: "", name: "", role: "cashier" });
    fetchData();
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({ username: user.username, password: "", name: user.name, role: user.role });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Hapus user ini?")) {
      await api.deleteUser(id);
      fetchData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-800">Daftar Pengguna Sistem</h3>
        <button
          onClick={() => { setEditingUser(null); setShowModal(true); }}
          className="bg-indigo-600 text-white font-bold px-6 py-3 rounded-2xl flex items-center hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
        >
          <Plus size={20} className="mr-2" /> Tambah User
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map(user => (
          <motion.div
            layout
            key={user.id}
            className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xl">
                {user.name.charAt(0)}
              </div>
              <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleEdit(user)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl"><Edit2 size={16} /></button>
                <button onClick={() => handleDelete(user.id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl"><Trash2 size={16} /></button>
              </div>
            </div>
            <h4 className="font-bold text-slate-800 text-lg">{user.name}</h4>
            <p className="text-slate-500 text-sm font-medium">@{user.username}</p>
            <div className="mt-4 flex items-center">
              <Shield size={14} className="text-indigo-600 mr-1.5" />
              <span className={`text-xs font-bold uppercase tracking-wider ${user.role === 'admin' ? "text-indigo-600" : "text-emerald-600"}`}>
                {user.role}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-800">{editingUser ? "Edit User" : "Tambah User"}</h3>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-xl"><X size={20} /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-8 space-y-4">
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700">Nama Lengkap</label>
                  <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700">Username</label>
                  <input type="text" required value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                {!editingUser && (
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-700">Password</label>
                    <input type="password" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>
                )}
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700">Role</label>
                  <select
  value={formData.role}
  onChange={(e) =>
    setFormData({ ...formData, role: e.target.value })
  }
  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500 outline-none"
>
  <option value="admin">Administrator</option>
  <option value="cashier">Cashier</option>
</select>
                </div>
                <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl mt-4 hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">
                  Simpan Perubahan
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
