import { useState } from "react";
import type { CreateProductRequest } from "../../models/Product";


type ProductFormProps = {
    initialValues: CreateProductRequest;
    isEditing: boolean;
};

export function ProductForm({ initialValues, isEditing }: ProductFormProps) {
    //const [form, setForm] = useState<CreateProductRequest>(initialValues);
    const [form, setForm] = useState<CreateProductRequest>({
        name: initialValues.name,
        price: initialValues.price
    });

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


    return (
        <form>
            <h3>
                {isEditing ? 'Edit product' : 'Add new product'}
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
                        handleNameChange(event.target.value)
                    }
                    placeholder="Product name"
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
                    onChange={(event) => handlePriceChange(parseFloat(event.target.value) || 0)}
                    placeholder="0.00"
                />
            </div>

            <button type="button">
                {isEditing ? 'Update Product' : 'Add Product'}
            </button>
        </form>
    );
}


