import { useState, useEffect, useMemo } from "react";
import { api } from "../api";
import { Product, Category, Customer, User } from "../types";
import { 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  UserPlus, 
  CreditCard, 
  Banknote, 
  QrCode,
  ShoppingCart,
  Receipt,
  CheckCircle2,
  Package,
  UserCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface POSProps {
  user: User;
}

export default function POS({ user }: POSProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [discount, setDiscount] = useState(0);
  const [taxRate] = useState(0.1); // 10% tax
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastTransactionId, setLastTransactionId] = useState<number | null>(null);
  const [cashReceived, setCashReceived] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      const [p, c, cust] = await Promise.all([
        api.getProducts(),
        api.getCategories(),
        api.getCustomers()
      ]);
      setProducts(p);
      setCategories(c);
      setCustomers(cust);
    };
    fetchData();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesCategory = selectedCategory ? p.category_id === selectedCategory : true;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           (p.barcode && p.barcode.includes(searchQuery));
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      alert("Stok habis!");
      return;
    }
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert("Stok tidak mencukupi!");
          return prev;
        }
        return prev.map(item => 
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        if (newQty > item.product.stock) {
          alert("Stok tidak mencukupi!");
          return item;
        }
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };
 const subtotal = cart.reduce(
  (sum, item) => sum + (item.product.price * item.quantity),
  0
);

const total = subtotal - discount;

const cash = Number(cashReceived) || 0;
const change = cash - total;
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    try {
      const response = await api.createTransaction({
        user_id: user.id,
        customer_id: selectedCustomer?.id || null,
        total,
        discount,
        payment_method: paymentMethod,
        items: cart.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity,
          price: item.product.price
        }))
      });
      setLastTransactionId(response.id);
      setShowReceipt(true);
      // Refresh products to update stock
      const updatedProducts = await api.getProducts();
      setProducts(updatedProducts);
    } catch (err) {
      alert("Gagal memproses transaksi");
    }
  };

  const resetPOS = () => {
    setCart([]);
    setSelectedCustomer(null);
    setDiscount(0);
    setShowReceipt(false);
    setLastTransactionId(null);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 h-[calc(100vh-180px)]">
      {/* Product Selection */}
      <div className="xl:col-span-2 flex flex-col space-y-6 overflow-hidden">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Cari produk atau scan barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-6 py-3 rounded-2xl font-bold whitespace-nowrap transition-all ${
                selectedCategory === null ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              Semua
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-6 py-3 rounded-2xl font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat.id ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto pr-2 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filteredProducts.map(product => (
            <motion.div
              layout
              key={product.id}
              onClick={() => addToCart(product)}
              className={`bg-white p-4 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group relative ${product.stock <= 0 ? "opacity-60 grayscale" : ""}`}
            >
              <div className="aspect-square bg-slate-50 rounded-2xl mb-3 overflow-hidden flex items-center justify-center">
                {product.photo_url ? (
                  <img src={product.photo_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                ) : (
                  <Package size={32} className="text-slate-300" />
                )}
              </div>
              <h4 className="font-bold text-slate-800 text-sm line-clamp-2 mb-1">{product.name}</h4>
              <p className="text-indigo-600 font-bold text-sm">{formatCurrency(product.price)}</p>
              <div className="mt-2 flex items-center justify-between">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${product.stock < 10 ? "bg-rose-50 text-rose-600" : "bg-slate-50 text-slate-500"}`}>
                  Stok: {product.stock}
                </span>
              </div>
              {product.stock <= 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/50 rounded-3xl">
                  <span className="bg-rose-600 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">Habis</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Cart & Checkout */}
      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200 border border-slate-100 flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center">
            <ShoppingCart className="text-indigo-600 mr-2" size={24} />
            <h3 className="text-lg font-bold text-slate-800">Keranjang</h3>
          </div>
          <span className="bg-indigo-100 text-indigo-600 text-xs font-bold px-2.5 py-1 rounded-full">
            {cart.reduce((s, i) => s + i.quantity, 0)} Item
          </span>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <ShoppingCart size={48} className="mb-4 opacity-20" />
              <p className="font-medium">Keranjang masih kosong</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product.id} className="flex items-center justify-between group">
                <div className="flex-1 min-w-0 mr-4">
                  <h4 className="font-bold text-slate-800 text-sm truncate">{item.product.name}</h4>
                  <p className="text-xs text-slate-500">{formatCurrency(item.product.price)}</p>
                </div>
                <div className="flex items-center bg-slate-50 rounded-xl p-1">
                  <button 
                    onClick={() => updateQuantity(item.product.id, -1)}
                    className="p-1 hover:bg-white rounded-lg text-slate-600 transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-8 text-center text-sm font-bold text-slate-800">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.product.id, 1)}
                    className="p-1 hover:bg-white rounded-lg text-slate-600 transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <button 
                  onClick={() => removeFromCart(item.product.id)}
                  className="ml-2 p-2 text-rose-400 hover:text-rose-600 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 space-y-4">
          {/* Customer Selection */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200">
  <div className="flex items-center mb-2">
    <UserCircle className="text-slate-400 mr-2" size={20} />
    <span className="text-sm font-bold text-slate-700">
      Pelanggan
    </span>
  </div>

  <select
    value={selectedCustomer?.id || ""}
    onChange={(e) => {
      const cust = customers.find(c => c.id === Number(e.target.value));
      setSelectedCustomer(cust || null);
    }}
    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
  >
    <option value="">Umum / Tanpa Pelanggan</option>
    {customers.map(c => (
      <option key={c.id} value={c.id}>
        {c.name}
      </option>
    ))}
  </select>
</div>
            {/* Payment Methods */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: "cash", label: "Tunai", icon: Banknote },
              { id: "qris", label: "QRIS", icon: QrCode },
            ].map(method => (
              <button
                key={method.id}
                onClick={() => setPaymentMethod(method.id)}
                className={`flex flex-col items-center p-2 rounded-xl border transition-all ${
                  paymentMethod === method.id 
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-md" 
                    : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300"
                }`}
              >
                <method.icon size={18} className="mb-1" />
                <span className="text-[10px] font-bold uppercase">{method.label}</span>
              </button>
            ))}
          </div>
            {paymentMethod === "cash" && (
  <div className="mt-4 space-y-3">

    <div>
      <label className="block text-sm font-semibold mb-1">
        Uang Diterima
      </label>

      <input
        type="number"
        value={cashReceived}
        onChange={(e) => setCashReceived(e.target.value)}
        placeholder="Masukkan nominal"
        className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
    </div>

    <div className="bg-slate-100 rounded-xl p-4">

      <div className="flex justify-between">

        <span>Kembalian</span>

        <span className="font-bold text-lg">

          {change >= 0
            ? formatCurrency(change)
            : `Kurang ${formatCurrency(Math.abs(change))}`}

        </span>

      </div>

    </div>

  </div>
)}


          <button
            onClick={handleCheckout}
            disabled={
  cart.length === 0 ||
  (paymentMethod === "cash" && change < 0)
}
            className="w-full bg-indigo-600 text-white font-bold py-4 rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            Bayar Sekarang
          </button>
        </div>
      </div>

      {/* Receipt Modal */}
      <AnimatePresence>
        {showReceipt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-8 text-center bg-indigo-600 text-white">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-2xl font-bold">Pembayaran Berhasil!</h3>
                <p className="text-indigo-100 mt-1 font-medium">Transaksi #{lastTransactionId}</p>
              </div>

              <div className="p-8 flex-1 overflow-y-auto font-mono text-sm">
                <div className="text-center mb-6">
  <h4 className="font-bold text-lg uppercase tracking-wider">
    LUMPIA BEEF TWINS
  </h4>

  <p className="text-slate-500">
    Jl. Subur No. 53
  </p>

  <p className="text-slate-500">
    Pemecutan Klod, Kec. Denpasar Barat
  </p>

  <p className="text-slate-500">
    Kota Denpasar, Bali
  </p>
</div>

                <div className="border-t border-dashed border-slate-300 py-4 space-y-2">
                  <div className="flex justify-between">
                    <span>Tanggal:</span>
                    <span>{new Date().toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Kasir:</span>
                    <span>{user.name}</span>
                  </div>
                  {selectedCustomer && (
                    <div className="flex justify-between">
                      <span>Pelanggan:</span>
                      <span>{selectedCustomer.name}</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-dashed border-slate-300 py-4 space-y-3">
                  {cart.map(item => (
                    <div key={item.product.id}>
                      <div className="flex justify-between font-bold">
                        <span>{item.product.name}</span>
                        <span>{formatCurrency(item.product.price * item.quantity)}</span>
                      </div>
                      <div className="text-slate-500">
                        {item.quantity} x {formatCurrency(item.product.price)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-dashed border-slate-300 py-4 space-y-2">
  <div className="flex justify-between">
    <span>Subtotal:</span>
    <span>{formatCurrency(subtotal)}</span>
  </div>

  {discount > 0 && (
    <div className="flex justify-between text-rose-600">
      <span>Diskon:</span>
      <span>-{formatCurrency(discount)}</span>
    </div>
  )}

  <div className="flex justify-between font-bold text-lg pt-2">
    <span>TOTAL:</span>
    <span>{formatCurrency(total)}</span>
  </div>
</div>
{paymentMethod === "cash" && (
  <>
    <div className="flex justify-between">
      <span>Bayar:</span>
      <span>{formatCurrency(cash)}</span>
    </div>

    <div className="flex justify-between font-bold">
      <span>Kembalian:</span>
      <span>
        {change >= 0
          ? formatCurrency(change)
          : `Kurang ${formatCurrency(Math.abs(change))}`}
      </span>
    </div>
  </>
)}

                <div className="text-center mt-8 space-y-2">
                  <p className="font-bold uppercase">Terima Kasih</p>
                  <p className="text-slate-400">Silakan berkunjung kembali</p>
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-4">
                <button 
                  onClick={() => window.print()}
                  className="flex-1 bg-white border border-slate-200 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-100 flex items-center justify-center"
                >
                  <Receipt size={18} className="mr-2" /> Cetak
                </button>
                <button 
                  onClick={resetPOS}
                  className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-100"
                >
                  Selesai
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
