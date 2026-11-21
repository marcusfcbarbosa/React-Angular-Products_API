import { useEffect, useState } from "react";
import type { Product } from "../models/Product";
import { getProducts } from "../services/productService";

export function ProductsPage() {

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      try {
        setLoading(true);
        setError(null);
        const response = await getProducts();
        if (active) {
          setProducts(response);
        }
      } catch (error: any) {
        setError("Failed to load products.");
      } finally {
        setLoading(false);
      }
    }

    void loadProducts();//declare a funcao nao significa que ela sera executada, por isso o void, para executar a funcao loadProducts

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <section>
        <h2>Products</h2>
        <p>Loading products...</p>
      </section>
    );
  }
  if (error) {
    return (
      <section>
        <h2>Products</h2>
        <p role="alert">{error}</p>
      </section>
    );
  }

  return (
    <section>
      <h2>Products</h2>

      {products.length === 0 ? (
        <p>No products found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Price</th>
            </tr>
          </thead>

          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>{product.name}</td>
                <td>{product.price.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
