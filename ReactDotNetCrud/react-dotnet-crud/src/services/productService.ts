import type { Product } from "../models/Product";
import { apiClient } from "./apiClient";

export async function getProducts(): Promise<Product[]> {
    return apiClient<Product[]>('/api/products');
}