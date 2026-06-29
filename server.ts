import express from "express";
import cors from "cors";
import pool from "./db";

const app = express();

app.use(cors());
app.use(express.json());

/* ==========================
   LOGIN
========================== */

app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const [rows]: any = await pool.execute(
      "SELECT * FROM users WHERE username = ? AND password = ?",
      [username, password]
    );

    if (rows.length > 0) {
      const user = rows[0];

      res.json({
        success: true,
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          name: user.name,
        },
      });
    } else {
      res.status(401).json({
        success: false,
        message: "Username atau password salah",
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
});

/* ==========================
   USERS
========================== */

app.get("/api/users", async (req, res) => {
  try {
    const [users]: any = await pool.execute(
      "SELECT id, username, role, name FROM users"
    );

    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
});

app.post("/api/users", async (req, res) => {
  try {
    console.log("BODY:", req.body);

    const { username, password, role, name } = req.body;

    console.log("ROLE:", role);

    const [result]: any = await pool.execute(
      "INSERT INTO users (username,password,role,name) VALUES (?,?,?,?)",
      [username, password, role, name]
    );

    res.json({
      id: result.insertId,
    });
  } catch (error) {
    console.error(error);
    res.status(400).json({
      message: "Username sudah digunakan",
    });
  }
});

app.put("/api/users/:id", async (req, res) => {
  try {
    const { username, role, name } = req.body;

    await pool.execute(
      "UPDATE users SET username=?, role=?, name=? WHERE id=?",
      [username, role, name, req.params.id]
    );

    res.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
    });
  }
});

app.delete("/api/users/:id", async (req, res) => {
  try {
    await pool.execute(
      "DELETE FROM users WHERE id=?",
      [req.params.id]
    );

    res.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
    });
  }
});

/* ==========================
   CATEGORIES
========================== */

app.get("/api/categories", async (req, res) => {
  try {
    const [rows]: any = await pool.execute(
      "SELECT * FROM categories ORDER BY name"
    );

    res.json(rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});

app.post("/api/categories", async (req, res) => {
  try {
    const { name } = req.body;

    const [result]: any = await pool.execute(
      "INSERT INTO categories(name) VALUES(?)",
      [name]
    );

    res.json({
      id: result.insertId,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});

/* ==========================
   PRODUCTS
========================== */

app.get("/api/products", async (req, res) => {
  try {
    const [products]: any = await pool.execute(`
      SELECT
        p.*,
        c.name AS category_name
      FROM products p
      LEFT JOIN categories c
        ON p.category_id = c.id
      ORDER BY p.id DESC
    `);

    res.json(products);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});

app.post("/api/products", async (req, res) => {
  try {

    const {
      name,
      category_id,
      price,
      stock,
      photo_url,
      barcode
    } = req.body;

    const [result]: any = await pool.execute(
      `INSERT INTO products
      (name,category_id,price,stock,photo_url,barcode)
      VALUES(?,?,?,?,?,?)`,
      [
        name,
        category_id,
        price,
        stock,
        photo_url,
        barcode
      ]
    );

    res.json({
      id: result.insertId
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal menambah produk"
    });
  }
});

app.put("/api/products/:id", async (req, res) => {

  try {

    const {
      name,
      category_id,
      price,
      stock,
      photo_url,
      barcode
    } = req.body;

    await pool.execute(
      `UPDATE products
      SET
      name=?,
      category_id=?,
      price=?,
      stock=?,
      photo_url=?,
      barcode=?
      WHERE id=?`,
      [
        name,
        category_id,
        price,
        stock,
        photo_url,
        barcode,
        req.params.id
      ]
    );

    res.json({
      success: true
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false
    });

  }

});

app.delete("/api/products/:id", async (req, res) => {

  try {

    await pool.execute(
      "DELETE FROM products WHERE id=?",
      [req.params.id]
    );

    res.json({
      success: true
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false
    });

  }

});

/* ==========================
   SEARCH PRODUCT
========================== */

app.get("/api/products/search", async (req, res) => {

  try {

    const keyword = `%${req.query.keyword || ""}%`;

    const [rows]: any = await pool.execute(
      `
      SELECT
        p.*,
        c.name AS category_name
      FROM products p
      LEFT JOIN categories c
      ON p.category_id = c.id
      WHERE
        p.name LIKE ?
        OR p.barcode LIKE ?
      ORDER BY p.name ASC
      `,
      [keyword, keyword]
    );

    res.json(rows);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: "Server Error"
    });

  }

});

/* ==========================
   REPORT
========================== */

app.get("/api/report", async (req, res) => {

  try {

    // Tanggal hari ini
    const today = new Date().toISOString().split("T")[0];

    // Jika tidak ada parameter, gunakan hari ini
    const start = req.query.start || today;
    const end = req.query.end || today;

    const [rows]: any = await pool.execute({
      sql: `
        SELECT
          t.id,
          t.created_at,
          t.total,
          t.discount,
          t.tax,
          t.payment_method,
          u.name AS kasir,
          c.name AS customer
        FROM transactions t
        LEFT JOIN users u
          ON t.user_id = u.id
        LEFT JOIN customers c
          ON t.customer_id = c.id
        WHERE DATE(t.created_at) BETWEEN ? AND ?
        ORDER BY t.created_at DESC
      `,
      values: [start, end]
    });

    res.json(rows);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: "Server Error"
    });

  }

});

app.get("/api/report/summary", async (req, res) => {

  try {

    const { start, end } = req.query;

    const [summary]: any = await pool.execute({
      sql: `
      SELECT

      COUNT(*) AS total_transactions,

      SUM(total) AS total_sales,

      AVG(total) AS average_sales,

      MAX(total) AS highest_transaction,

      MIN(total) AS lowest_transaction

      FROM transactions

      WHERE DATE(created_at)

      BETWEEN ? AND ?
      `,
      values: [start, end]
    });

    res.json(summary[0]);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: "Server Error"
    });

  }

});

/* ==========================
   CUSTOMERS
========================== */

app.get("/api/customers", async (req, res) => {

  try {

    const [customers]: any = await pool.execute(
      "SELECT * FROM customers ORDER BY id DESC"
    );

    res.json(customers);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Server Error"
    });

  }

});

app.post("/api/customers", async (req, res) => {

  try {

    const { name, phone } = req.body;

    const [result]: any = await pool.execute(
      "INSERT INTO customers(name,phone) VALUES(?,?)",
      [name, phone]
    );

    res.json({
      id: result.insertId
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Gagal menambah customer"
    });

  }

});

app.put("/api/customers/:id", async (req, res) => {

  try {

    const { name, phone, points } = req.body;

    await pool.execute(
      "UPDATE customers SET name=?, phone=?, points=? WHERE id=?",
      [
        name,
        phone,
        points,
        req.params.id
      ]
    );

    res.json({
      success: true
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false
    });

  }

});

app.delete("/api/customers/:id", async (req, res) => {

  try {

    await pool.execute(
      "DELETE FROM customers WHERE id=?",
      [req.params.id]
    );

    res.json({
      success: true
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false
    });

  }

});

/* ==========================
   TRANSACTIONS
========================== */

app.post("/api/transactions", async (req, res) => {
  console.log("BODY =", JSON.stringify(req.body, null, 2));
  const connection = await pool.getConnection();

  try {

    await connection.beginTransaction();

    const {
      user_id,
      customer_id,
      total,
      discount,
      tax,
      payment_method,
      items
    } = req.body;

    const [result]: any = await connection.execute(
      `INSERT INTO transactions
      (user_id,customer_id,total,discount,tax,payment_method)
      VALUES (?,?,?,?,?,?)`,
      [
  user_id,
  customer_id ?? null,
  total,
  discount ?? 0,
  tax ?? 0,
  payment_method
      ]
    );

    const transactionId = result.insertId;

    for (const item of items) {

      await connection.execute(
        `INSERT INTO transaction_items
        (transaction_id,product_id,quantity,price)
        VALUES (?,?,?,?)`,
        [
          transactionId,
          item.product_id,
          item.quantity,
          item.price
        ]
      );

      await connection.execute(
        "UPDATE products SET stock=stock-? WHERE id=?",
        [
          item.quantity,
          item.product_id
        ]
      );

      await connection.execute(
        `INSERT INTO stock_history
        (product_id,change_amount,reason)
        VALUES (?,?,?)`,
        [
          item.product_id,
          -item.quantity,
          `Transaksi #${transactionId}`
        ]
      );

    }

    if (customer_id) {

      const points = Math.floor(total / 1000);

      await connection.execute(
        "UPDATE customers SET points=points+? WHERE id=?",
        [
          points,
          customer_id
        ]
      );

    }

    await connection.commit();

    res.json({
      success: true,
      id: transactionId
    });

  } catch (err) {

    await connection.rollback();

    console.error(err);

    res.status(500).json({
      success: false,
      message: "Transaksi gagal"
    });

  } finally {

    connection.release();

  }

});

app.get("/api/transactions", async (req, res) => {

  try {

    const [rows]: any = await pool.execute(`
      SELECT
      t.*,
      u.name AS user_name,
      c.name AS customer_name
      FROM transactions t
      LEFT JOIN users u ON t.user_id=u.id
      LEFT JOIN customers c ON t.customer_id=c.id
      ORDER BY t.created_at DESC
    `);

    res.json(rows);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: "Server Error"
    });

  }

});

app.get("/api/transactions/:id", async (req, res) => {

  try {

    const [transaction]: any = await pool.execute(`
      SELECT
      t.*,
      u.name AS user_name,
      c.name AS customer_name
      FROM transactions t
      LEFT JOIN users u ON t.user_id=u.id
      LEFT JOIN customers c ON t.customer_id=c.id
      WHERE t.id=?
    `,[req.params.id]);

    const [items]: any = await pool.execute(`
      SELECT
      ti.*,
      p.name AS product_name
      FROM transaction_items ti
      JOIN products p
      ON ti.product_id=p.id
      WHERE ti.transaction_id=?
    `,[req.params.id]);

    res.json({
      ...transaction[0],
      items
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message:"Server Error"
    });

  }

});

/* ==========================
   DASHBOARD
========================== */
app.get("/api/stats", async (req, res) => {
  try {

    const [sales]: any = await pool.execute(
  `SELECT SUM(total) as total 
   FROM transactions 
   WHERE created_at >= CURDATE()`
);

const [trx]: any = await pool.execute(
  `SELECT COUNT(*) as count 
   FROM transactions 
   WHERE created_at >= CURDATE()`
);

    const [products]: any = await pool.execute(
      "SELECT COUNT(*) AS total FROM products"
    );

    const [customers]: any = await pool.execute(
      "SELECT COUNT(*) AS total FROM customers"
    );

    const [users]: any = await pool.execute(
      "SELECT COUNT(*) AS total FROM users"
    );

    const [lowStock]: any = await pool.execute(`
    SELECT
        id,
        name,
        stock
    FROM products
    WHERE stock <= 5
    ORDER BY stock ASC
`);

    const [best]: any = await pool.execute(`
      SELECT products.name, SUM(quantity) as total_sold
      FROM transaction_items
      JOIN products ON products.id = transaction_items.product_id
      GROUP BY product_id
      ORDER BY total_sold DESC
      LIMIT 5
    `);
    const [customerToday]: any = await pool.execute(`
  SELECT COUNT(*) AS count
  FROM customers
  WHERE DATE(created_at) = CURDATE()
`);
const [recent]: any = await pool.execute(`
SELECT
t.id,
t.total,
t.created_at,
u.name AS kasir
FROM transactions t
LEFT JOIN users u
ON u.id=t.user_id
ORDER BY t.created_at DESC
LIMIT 5
`);

  res.json({
    todaySales: sales[0].total ?? 0,
    todayTransactions: trx[0].count ?? 0,
    newCustomers: customerToday[0].count ?? 0,

    lowStock: lowStock.length,
    lowStockProducts: lowStock,

    salesChange: 0,
    transactionChange: 0,
    customerChange: 0,

    bestSellers: best,
    recentTransactions: recent
});

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: "Server Error"
    });

  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
