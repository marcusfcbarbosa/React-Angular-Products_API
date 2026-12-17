import {
  Injectable,
  signal,
  computed
} from '@angular/core';


import { Product } from '../models/product.model';
import { ProductService } from './product-service';

@Injectable({
  providedIn: 'root'
})
export class ProductStateService {

  private readonly productsState = signal<Product[]>([]);
  private readonly loadingState = signal(false);
  private readonly deletingState = signal(false);
  private readonly errorState = signal<string | null>(null);

  readonly products = this.productsState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  readonly deleting = this.deletingState.asReadonly();
  readonly error = this.errorState.asReadonly();

  readonly totalProducts = computed(() =>
    this.products().length
  );

  readonly totalStock = computed(() =>
    this.products().reduce(
      (total, product) => total + product.quantity,
      0
    )
  );

  readonly inventoryValue = computed(() =>
    this.products().reduce(
      (total, product) =>
        total + product.price * product.quantity,
      0
    )
  );

  constructor(
    private readonly productService: ProductService
  ) {}

  async loadProducts(): Promise<void> {
    if (this.loading() || this.deleting()) {
      return;
    }

    this.loadingState.set(true);
    this.errorState.set(null);

    try {
      const products = await this.productService.getAll();

      this.productsState.set(products);

    } catch (error) {
      console.error(error);

      this.errorState.set(
        'Unable to load products. Please try again.'
      );

    } finally {
      this.loadingState.set(false);
    }
  }

  async deleteProduct(id: number): Promise<void> {
    if (this.loading() || this.deleting()) {
      return;
    }

    this.deletingState.set(true);
    this.errorState.set(null);

    try {
      await this.productService.delete(id);

      this.productsState.update(products =>
        products.filter(product => product.id !== id)
      );

    } catch (error) {
      console.error(error);

      this.errorState.set(
        'Unable to delete the product. Please try again.'
      );

    } finally {
      this.deletingState.set(false);
    }
  }
}