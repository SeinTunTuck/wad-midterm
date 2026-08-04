import { useMemo, useState } from "react";
import {
  Cable,
  Headphones,
  Laptop,
  Mouse,
  Settings,
  Smartphone,
} from "lucide-react";
import { categories, products as initialProducts } from "./assets/data";
import "./App.css";

const iconMap = {
  mouse: Mouse,
  laptop: Laptop,
  "tablet-smartphone": Smartphone,
  headphones: Headphones,
  cable: Cable,
};

function CategoryIcon({ category }) {
  const Icon = iconMap[category?.icon] || Settings;

  return (
    <span className="category-icon" title={category?.title}>
      <Icon size={17} strokeWidth={2} aria-hidden="true" />
      <span className="sr-only">{category?.title}</span>
    </span>
  );
}

function discountedPrice(product) {
  return product.sellPrice * (1 - product.discount / 100);
}

function displayNumber(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [amount, setAmount] = useState("0");
  const [catalog, setCatalog] = useState(initialProducts);
  const [purchaseList, setPurchaseList] = useState([]);
  const [error, setError] = useState("");

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "all") return catalog;

    return catalog.filter(
      (product) => product.category === Number(selectedCategory),
    );
  }, [catalog, selectedCategory]);

  const selectedProduct = catalog.find(
    (product) => product.id === Number(selectedProductId),
  );

  const grandTotal = purchaseList.reduce(
    (sum, item) => sum + discountedPrice(item) * item.amount,
    0,
  );

  function resetSelection() {
    setSelectedProductId("");
    setAmount("0");
    setError("");
  }

  function handleCategoryChange(event) {
    setSelectedCategory(event.target.value);
    resetSelection();
  }

  function handleProductChange(event) {
    setSelectedProductId(event.target.value);
    setAmount("0");
    setError("");
  }

  function handleAddItem() {
    const purchaseAmount = Number(amount);

    if (!selectedProduct) {
      setError("Please select an item");
      return;
    }

    if (!Number.isInteger(purchaseAmount) || purchaseAmount <= 0) {
      setError("Amount must be a whole number greater than zero");
      return;
    }

    if (purchaseAmount > selectedProduct.inventory) {
      setError(
        `Not enough item, only ${selectedProduct.inventory} left`,
      );
      return;
    }

    setPurchaseList((currentList) => {
      const exists = currentList.some(
        (item) => item.id === selectedProduct.id,
      );

      if (exists) {
        return currentList.map((item) =>
          item.id === selectedProduct.id
            ? { ...item, amount: item.amount + purchaseAmount }
            : item,
        );
      }

      return [...currentList, { ...selectedProduct, amount: purchaseAmount }];
    });

    setCatalog((currentCatalog) =>
      currentCatalog.map((product) =>
        product.id === selectedProduct.id
          ? { ...product, inventory: product.inventory - purchaseAmount }
          : product,
      ),
    );
    setError("");
  }

  const addDisabled =
    !selectedProduct || amount === "" || Number(amount) <= 0;

  return (
    <main className="page">
      <section className="purchase-card" aria-label="Purchase list">
        <div className="purchase-form">
          <label htmlFor="category">Select Category:</label>
          <select
            id="category"
            value={selectedCategory}
            onChange={handleCategoryChange}
          >
            <option value="all">All</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.title}
              </option>
            ))}
          </select>

          <label htmlFor="product">Select Product:</label>
          <select
            id="product"
            value={selectedProductId}
            onChange={handleProductChange}
          >
            <option value="">Please Select An Item</option>
            {filteredProducts.map((product) => (
              <option key={product.id} value={product.id}>
                {product.title}
              </option>
            ))}
          </select>

          <label htmlFor="amount">Amount:</label>
          <input
            id="amount"
            type="number"
            min="0"
            step="1"
            value={amount}
            disabled={!selectedProduct}
            onChange={(event) => {
              setAmount(event.target.value);
              setError("");
            }}
          />

          <button
            type="button"
            disabled={addDisabled}
            onClick={handleAddItem}
          >
            Add Item
          </button>

          <p className="error-message" role="alert" aria-live="polite">
            {error}
          </p>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">ID</th>
                <th scope="col">Item</th>
                <th scope="col">Category</th>
                <th scope="col">Price</th>
                <th scope="col">Discount</th>
                <th scope="col">Amount</th>
                <th scope="col">Total</th>
              </tr>
            </thead>
            <tbody>
              {purchaseList.map((item, index) => {
                const category = categories.find(
                  (entry) => entry.id === item.category,
                );
                const subtotal = discountedPrice(item) * item.amount;

                return (
                  <tr key={item.id}>
                    <td>{index}</td>
                    <td>{item.id}</td>
                    <td>{item.title}</td>
                    <td>
                      <CategoryIcon category={category} />
                    </td>
                    <td>{displayNumber(item.sellPrice)}</td>
                    <td>{item.discount}%</td>
                    <td>{item.amount}</td>
                    <td>{displayNumber(subtotal)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="grand-total">Total: {displayNumber(grandTotal)}</p>
      </section>
    </main>
  );
}
