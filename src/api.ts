import { User, Category, Product, Customer, Transaction, DashboardStats } from "./types";

const API_BASE = "/api";
const BASE_URL = "http://localhost:3000/api";

const request = async <T>(url: string, options: any = {}): Promise<T> => {
  const res = await fetch(BASE_URL + url, {
    headers: {
      "Content-Type": "application/json", // 🔥 WAJIB
    },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("API ERROR:", text);
    throw new Error("Request failed");
  }

  return res.json();
};

export const api = {
  login: (credentials: any) => request<any>("/login", { method: "POST", body: JSON.stringify(credentials) }),
  
  // Users
  getUsers: () => request<User[]>("/users"),
  createUser: (user: any) => request<any>("/users", { method: "POST", body: JSON.stringify(user) }),
  updateUser: (id: number, user: any) => request<any>(`/users/${id}`, { method: "PUT", body: JSON.stringify(user) }),
  deleteUser: (id: number) => request<any>(`/users/${id}`, { method: "DELETE" }),

  // Categories
  getCategories: () => request<Category[]>("/categories"),
  createCategory: (category: any) => request<any>("/categories", { method: "POST", body: JSON.stringify(category) }),

  // Products
  getProducts: () => request<Product[]>("/products"),
  createProduct: (product: any) => request<any>("/products", { method: "POST", body: JSON.stringify(product) }),
  updateProduct: (id: number, product: any) => request<any>(`/products/${id}`, { method: "PUT", body: JSON.stringify(product) }),
  deleteProduct: (id: number) => request<any>(`/products/${id}`, { method: "DELETE" }),

  // Transactions
  createTransaction: (data: any) => request<any>("/transactions", { method: "POST", body: JSON.stringify(data) }),
  getTransactions: () => request<Transaction[]>("/transactions"),
  getTransaction: (id: number) => request<Transaction>(`/transactions/${id}`),

  // Customers
  getCustomers: () => request<Customer[]>("/customers"),
  createCustomer: (customer: any) => request<any>("/customers", { method: "POST", body: JSON.stringify(customer) }),

  // Stats
  getStats: () => request<DashboardStats>("/stats"),
};
