import type { CreateProductRequest, Product } from "../models/Product";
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