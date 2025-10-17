const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const PRODUCTS_FILE = path.join(__dirname, "product.json"); 

app.use(express.json());

// Log requests
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

const readProducts = () => {
  try {
    if (!fs.existsSync(PRODUCTS_FILE)) {
      fs.writeFileSync(PRODUCTS_FILE, "[]");
    }
    const data = fs.readFileSync(PRODUCTS_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading products.json:", err);
    return [];
  }
};

const writeProducts = (products) => {
  try {
    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2));
  } catch (err) {
    console.error("Error writing products.json:", err);
  }
};

app.get("/", (req, res) => {
  res.redirect("/products");
});

app.get("/products", (req, res) => {
  const products = readProducts();
  res.json(products);
});

app.get("/products/instock", (req, res) => {
  const products = readProducts();
  const inStockProducts = products.filter(p => p.inStock === true);
  res.json(inStockProducts);
});

app.post("/products", (req, res) => {
  const { name, price, inStock } = req.body;

  if (!name || price === undefined || inStock === undefined) {
    return res.status(400).json({ error: "Missing required fields: name, price, inStock" });
  }

  const products = readProducts();
  const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;

  const newProduct = { id: newId, name, price, inStock };
  products.push(newProduct);
  writeProducts(products);

  res.status(201).json(newProduct);
});

app.put("/products/:id", (req, res) => {
  const productId = parseInt(req.params.id);
  const { name, price, inStock } = req.body;

  const products = readProducts();
  const productIndex = products.findIndex(p => p.id === productId);

  if (productIndex === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  if (name !== undefined) products[productIndex].name = name;
  if (price !== undefined) products[productIndex].price = price;
  if (inStock !== undefined) products[productIndex].inStock = inStock;

  writeProducts(products);
  res.json(products[productIndex]);
});

app.delete("/products/:id", (req, res) => {
  const productId = parseInt(req.params.id);
  let products = readProducts();

  const productIndex = products.findIndex(p => p.id === productId);
  if (productIndex === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  products = products.filter(p => p.id !== productId);
  writeProducts(products);

  res.json({ message: `Product with id ${productId} deleted successfully` });
});

app.listen(PORT, () => {
  console.log(`✅ Product API running at http://localhost:${PORT}`);
});
