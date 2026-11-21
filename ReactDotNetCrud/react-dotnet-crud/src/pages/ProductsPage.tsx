import { useEffect, useState } from "react";
import type { Product, CreateProductRequest } from "../models/Product";
import { createProduct, getProducts } from "../services/productService";

export function ProductsPage() {

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    name: '',
    price: 0
  });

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


  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess('');

    const name = form.name.trim();
    const price = form.price;

    if (name === '' || price <= 0) {
      setError('Please fill in all fields with valid values.');
      return;
    }

    const request: CreateProductRequest = {
      name,
      price
    };

    try {
      setSaving(true);
      await createProduct(request);
      const updatedProducts = await getProducts();
      setProducts(updatedProducts);
      setForm({ name: '', price: 0 });
      setSuccess('Product created successfully.');

    } catch (error: any) {
      setError('Failed to create product.');
    } finally {
      setSaving(false);
    }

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
  }
  return (
    <section className="products-page">
      <h2>Products</h2>

      <form onSubmit={handleSubmit}>
        <h3>Add new product</h3>

        <div className="form-group">
          <label htmlFor="product-name">
            Product name
          </label>

          <input
            id="product-name"
            type="text"
            value={form.name}
            onChange={(event) =>
              setForm((previous) => ({
                ...previous,
                name: event.target.value
              }))
            }
            placeholder="Product name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="product-price">
            Price
          </label>

          <input
            id="product-price"
            type="number"
            min="0.01"
            step="0.01"
            value={form.price}
            onChange={(event) => setForm((previous) => ({
              ...previous,
              price: parseFloat(event.target.value) || 0
            }))
            }
            placeholder="0.00"
            required
          />
        </div>

        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Add Product'}
        </button>
      </form>

      {error && (
        <p role="alert">{error}</p>
      )}

      {success && (
        <p role="status">{success}</p>
      )}

      <h3>Product list</h3>

      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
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