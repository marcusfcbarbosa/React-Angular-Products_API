import type { CreateProductRequest, Product, UpdateProductRequest } from "../models/Product";
import { apiClient } from "./apiClient";

export async function getProducts(): Promise<Product[]> {
    return apiClient<Product[]>('/api/products');
}

export async function createProduct(product: CreateProductRequest): Promise<Product> {
    return apiClient<Product>('/api/products', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(product),
    });
}

export async function updateProduct(id: number, product: UpdateProductRequest): Promise<Product> {
    return apiClient<Product>(`/api/products/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(product),
    });
}


export async function deleteProduct(id: number): Promise<void> {
    return apiClient<void>(`/api/products/${id}`, {
        method: 'DELETE',
    });
}
