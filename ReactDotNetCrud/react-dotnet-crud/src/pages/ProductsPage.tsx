
import { useEffect, useState } from 'react';
import type {
  Product,
  CreateProductRequest,
  UpdateProductRequest
} from '../models/Product';

import {
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct
} from '../services/productService';

import {ProductTable} from '../components/products/ProductTable';
//import { ProductForm } from '../components/products/ProductForm';

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState('');

  const [editingProductId, setEditingProductId] = useState<number | null>(
    null
  );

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
        if (active) {
          setError('Failed to load products.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      active = false;
    };
  }, []);

  function resetForm() {
    setEditingProductId(null);
    setForm({
      name: '',
      price: 0
    });
  }

  function handleEdit(product: Product) {
    setEditingProductId(product.id);

    setForm({
      name: product.name,
      price: product.price
    });

    setError(null);
    setSuccess('');
  }

  function handleCancelEdit() {
    resetForm();
    setError(null);
    setSuccess('');
  }

  async function handleSubmit(
    event: React.SubmitEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError(null);
    setSuccess('');

    const name = form.name.trim();
    const price = form.price;

    if (!name || !Number.isFinite(price) || price <= 0) {
      setError('Please fill in all fields with valid values.');
      return;
    }

    const request: CreateProductRequest | UpdateProductRequest = {
      name,
      price
    };

    try {
      setSaving(true);

      if (editingProductId !== null) {
        await updateProduct(editingProductId, request);
      } else {
        await createProduct(request);
      }

      const updatedProducts = await getProducts();

      setProducts(updatedProducts);

      setSuccess(
        editingProductId !== null
          ? 'Product updated successfully!'
          : 'Product created successfully!'
      );

      resetForm();
    } catch (error: any) {
      setError(
        error instanceof Error
          ? error.message
          : 'Failed to save product.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(productId: number) {
    const product = products.find((p) => p.id === productId);

    if (!product) {
      setError('Product not found.');
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(product.id);
      setError(null);
      setSuccess('');

      await deleteProduct(product.id);

      setProducts((previous) =>
        previous.filter((item) => item.id !== product.id)
      );

      if (editingProductId === product.id) {
        resetForm();
      }

      setSuccess('Product deleted successfully!');
    } catch (error: any) {
      setError(
        error instanceof Error
          ? error.message
          : 'Failed to delete product.'
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
        <section className="products-page">
            <h2>Products</h2>

            <form onSubmit={handleSubmit}>
                <h3>
                    {editingProductId !== null
                        ? 'Edit product'
                        : 'Add new product'}
                </h3>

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
                        disabled={saving || deletingId !== null}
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
                        onChange={(event) =>
                            setForm((previous) => ({
                                ...previous,
                                price: parseFloat(event.target.value) || 0
                            }))
                        }
                        placeholder="0.00"
                        disabled={saving || deletingId !== null}
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={saving || deletingId !== null}
                >
                    {saving
                        ? 'Saving...'
                        : editingProductId !== null
                            ? 'Update Product'
                            : 'Add Product'}
                </button>

                {editingProductId !== null && (
                    <button
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={saving || deletingId !== null}
                    >
                        Cancel
                    </button>
                )}
            </form>

            {error && (
                <p role="alert">{error}</p>
            )}

            {success && (
                <p role="status">{success}</p>
            )}

            <h3>Product list</h3>
            <ProductTable
                products={products}
                loading={loading}
                saving={saving}
                deletingId={deletingId}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />
        </section>
    );
}
