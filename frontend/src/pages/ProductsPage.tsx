import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { api } from "../api/client";
import type { Product } from "../types/product";
import type { RootState } from "../store/store";
import { selectProduct, resetCheckout } from "../store/checkoutSlice";
import CheckoutModal from "../components/CheckoutModal";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  const dispatch = useDispatch();

  const selectedProduct = useSelector(
    (state: RootState) => state.checkout.selectedProduct,
  );

  useEffect(() => {
    api
      .get<Product[]>("/products")
      .then(({ data }) => setProducts(data))
      .catch(() => setError("Could not load products"))
      .finally(() => setLoading(false));
  }, [refresh]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    }).format(price / 100);
  };

  if (loading) return <p>Loading products...</p>;

  if (error) return <p>{error}</p>;

  return (
    <main className="container">
      <h1>Our products</h1>
      <p>Choose your next tech accessory.</p>

      <div className="products-grid">
        {products.map((product) => (
          <article className="product-card" key={product.id}>
            <div className="product-image">
              <img src={product.imageUrl} alt={product.name} loading="lazy" />
            </div>

            <h2>{product.name}</h2>
            <p>{product.description}</p>

            <strong>{formatPrice(product.priceInCents)}</strong>

            <p className="stock">{product.stock} units available</p>

            <button
              disabled={product.stock === 0}
              onClick={() => dispatch(selectProduct(product))}
            >
              {product.stock > 0 ? "Pay with credit card" : "Out of stock"}
            </button>
          </article>
        ))}
      </div>

      {selectedProduct && (
        <CheckoutModal
          product={selectedProduct}
          onClose={() => {
            dispatch(resetCheckout());
            setRefresh((previous) => previous + 1);
          }}
        />
      )}
    </main>
  );
}
