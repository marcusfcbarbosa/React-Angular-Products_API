
import type { Product } from '../../models/Product';

type ProductTableProps = {
    products: Product[];
    loading: boolean;
    saving: boolean;
    deletingId: number | null;
    onEdit: (product: Product) => void;
    onDelete: (productId: number) => Promise<void>;
};

export function ProductTable({
    products,
    loading,
    saving,
    deletingId,
    onEdit,
    onDelete
}: ProductTableProps) {

    if (loading) {
        return <p>Loading products...</p>;
    }

    if (products.length === 0) {
        return <p>No products found.</p>;
    }

    return (
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Actions</th>
                </tr>
            </thead>

            <tbody>
                {products.map((product) => (
                    <tr key={product.id}>
                        <td>{product.id}</td>
                        <td>{product.name}</td>
                        <td>{product.price.toFixed(2)}</td>

                        <td>
                            <button
                                type="button"
                                onClick={() => onEdit(product)}
                                disabled={saving || deletingId !== null}
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                onClick={() => void onDelete(product.id)}
                                disabled={saving || deletingId !== null}
                            >
                                {deletingId === product.id
                                    ? 'Deleting...'
                                    : 'Delete'}
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
