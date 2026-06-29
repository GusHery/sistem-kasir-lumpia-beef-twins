export interface User {
  id: number;
  username: string;
  role: 'admin' | 'cashier';
  name: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface Product {
  total_sold: number;
  id: number;
  name: string;
  category_id: number;
  category_name?: string;
  price: number;
  stock: number;
  photo_url: string;
  barcode: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  points: number;
}

export interface TransactionItem {
  id?: number;
  transaction_id?: number;
  product_id: number;
  product_name?: string;
  quantity: number;
  price: number;
}

export interface Transaction {
  id: number;
  user_id: number;
  user_name?: string;
  customer_id?: number;
  customer_name?: string;
  total: number;
  discount: number;
  tax: number;
  payment_method: string;
  created_at: string;
  items?: TransactionItem[];
}

export interface DashboardStats{
    todaySales:number;
    todayTransactions:number;
    newCustomers:number;
    lowStock:number;
    lowStockProducts: LowStockProduct[];

    salesChange:number;
    transactionChange:number;
    customerChange:number;

    bestSellers:Product[];
    recentTransactions:RecentTransaction[];
}

export interface RecentTransaction{
    id:number;
    kasir:string;
    total:number;
    created_at:string;
}

export interface LowStockProduct{
    id:number;
    name:string;
    stock:number;
}