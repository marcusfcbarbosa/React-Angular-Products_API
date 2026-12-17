
import type { Product } from '../models/Product';

export type ProductsState = {
    products: Product[];
    loading: boolean;
    saving: boolean;
    deletingId: number | null;
    error: string | null;
    success: string;
};

export type ProductsAction =
    | { type: 'LOAD_START' }
    | { type: 'LOAD_SUCCESS'; payload: Product[] }
    | { type: 'LOAD_ERROR'; payload: string }
    | { type: 'SAVE_START' }
    | { type: 'SAVE_SUCCESS'; payload: Product[]; message: string }
    | { type: 'SAVE_ERROR'; payload: string }
    | { type: 'DELETE_START'; payload: number }
    | { type: 'DELETE_SUCCESS'; payload: number }
    | { type: 'DELETE_ERROR'; payload: string }
    | { type: 'CLEAR_MESSAGES' };

export const initialProductsState: ProductsState = {
    products: [],
    loading: true,
    saving: false,
    deletingId: null,
    error: null,
    success: ''
};

export function productsReducer(
    state: ProductsState,
    action: ProductsAction
): ProductsState {
    switch (action.type) {
        case 'LOAD_START':
            return {
                ...state,
                loading: true,
                error: null
            };

        case 'LOAD_SUCCESS':
            return {
                ...state,
                products: action.payload,
                loading: false
            };

        case 'LOAD_ERROR':
            return {
                ...state,
                loading: false,
                error: action.payload
            };

        case 'SAVE_START':
            return {
                ...state,
                saving: true,
                error: null,
                success: ''
            };

        case 'SAVE_SUCCESS':
            return {
                ...state,
                saving: false,
                products: action.payload,
                success: action.message
            };

        case 'SAVE_ERROR':
            return {
                ...state,
                saving: false,
                error: action.payload
            };

        case 'DELETE_START':
            return {
                ...state,
                deletingId: action.payload,
                error: null,
                success: ''
            };

        case 'DELETE_SUCCESS':
            return {
                ...state,
                deletingId: null,
                products: state.products.filter(
                    product => product.id !== action.payload
                ),
                success: 'Product deleted successfully!'
            };

        case 'DELETE_ERROR':
            return {
                ...state,
                deletingId: null,
                error: action.payload
            };

        case 'CLEAR_MESSAGES':
            return {
                ...state,
                error: null,
                success: ''
            };

        default:
            return state;
    }
}
