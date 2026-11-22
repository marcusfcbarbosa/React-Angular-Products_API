import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import type { CreateProductRequest } from "../../models/Product";


//esse é como se fosse output do angular, ou seja, o pai vai passar para o filho, e o filho vai disparar um evento para o pai, passando o produto como argumento
type ProductFormProps = {
    initialValues: CreateProductRequest;
    isEditing: boolean;
    saving: boolean;
    onSave: (product: CreateProductRequest) => Promise<void>; //calllback function dispara o evento do filho para o pai, passando o produto como argumento
    onCancel: () => void;
};

export function ProductForm({ initialValues,
    isEditing,
    saving,
    onSave,
    onCancel
}: ProductFormProps) {
    //const [form, setForm] = useState<CreateProductRequest>(initialValues);
    const [form, setForm] = useState<CreateProductRequest>({
        name: initialValues.name,
        price: initialValues.price
    });

    const [validationError, setvalidationError] = useState('');

    const nameInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        nameInputRef.current?.focus();
    }, []);

    function handleNameChange(value: string) {

        setForm((previousForm) => ({
            ...previousForm,
            name: value
        }));
    }

    function handlePriceChange(value: number) {
        setForm((previousForm) => ({
            ...previousForm,
            price: value
        }));
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        setvalidationError('');

        const name = form.name.trim();
        const price = form.price;

        if (!name || !Number.isFinite(price) || price <= 0) {

            setvalidationError('Please enter a valid name and price.');
            nameInputRef.current?.focus();
            return;
        }

        const request: CreateProductRequest = {
            name,
            price
        };

        await onSave(request);
    }


    return (
        <form onSubmit={event => void handleSubmit(event)}>
            <h3>{isEditing ? 'Edit product' : 'Add new product'}</h3>

            <div className="form-group">
                <label htmlFor="product-name">
                    Product name
                </label>

                <input
                    ref={nameInputRef}
                    id="product-name"
                    type="text"
                    value={form.name}
                    onChange={event => handleNameChange(event.target.value)}
                    placeholder="Product name"
                    disabled={saving}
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
                    onChange={event =>
                        handlePriceChange(parseFloat(event.target.value) || 0)
                    }
                    placeholder="0.00"
                    disabled={saving}
                    required
                />
            </div>

            {validationError && (
                <p role="alert">{validationError}</p>
            )}

            <button type="submit" disabled={saving}>
                {saving
                    ? 'Saving...'
                    : isEditing
                        ? 'Update Product'
                        : 'Add Product'}
            </button>

            {isEditing && (
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={saving}
                >
                    Cancel
                </button>
            )}
        </form>
    );
}




