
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

import { ProductTable } from '../components/products/ProductTable';
import { ProductForm } from '../components/products/ProductForm';

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState('');

  const [formVersion, setFormVersion] = useState(0);
  const [initialValues, setInitialValues] = useState<CreateProductRequest>({
    name: '',
    price: 0
  });

  const [editingProductId, setEditingProductId] = useState<number | null>(
    null
  );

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
    
  }

  function handleEdit(product: Product) {
    setEditingProductId(product.id);

    setFormVersion((previous) => previous + 1);
    setInitialValues({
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

  async function handleSave(request: CreateProductRequest | UpdateProductRequest) {

    setError(null);
    setSuccess('');
    try {
      setSaving(true);

      if (editingProductId !== null) {
        await updateProduct(editingProductId, request);
      } else {
        await createProduct(request);
      }

      const updatedProducts = await getProducts();
      setProducts(updatedProducts);
      resetForm();
      setFormVersion((prev) => prev + 1);
      setSuccess(
        editingProductId !== null
          ? 'Product updated successfully!'
          : 'Product created successfully!'
      );

    } catch (error: any) {

      setError(error instanceof Error ? error.message : 'Failed to save product.');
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

      <ProductForm
        key={formVersion}
        initialValues={initialValues}
        isEditing={editingProductId !== null}
        saving={saving || deletingId !== null}
        onSave={handleSave}
        onCancel={handleCancelEdit}
      />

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
