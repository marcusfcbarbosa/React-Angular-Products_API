import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  signal,
  computed
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';

import { Product } from '../../models/product.model';
import { ProductCard } from '../../components/product-card/product-card';
import { ProductService } from '../../services/product-service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CurrencyPipe,
    ProductCard
  ],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductList implements OnInit {

  readonly products = signal<Product[]>([]);
  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly error = signal<string | null>(null);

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

  ngOnInit(): void {
    void this.loadProducts();
  }

  async loadProducts(): Promise<void> {
    if (this.loading() || this.deleting()) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      const products = await this.productService.getAll();

      this.products.set(products);

    } catch (error) {
      console.error(error);

      this.error.set(
        'Unable to load products. Please try again.'
      );

    } finally {
      this.loading.set(false);
    }
  }

  async removeProduct(id: number): Promise<void> {
    if (this.deleting() || this.loading()) {
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmed) {
      return;
    }

    this.deleting.set(true);
    this.error.set(null);

    try {
      await this.productService.delete(id);

      this.products.update(products =>
        products.filter(product => product.id !== id)
      );

    } catch (error) {
      console.error(error);

      this.error.set(
        'Unable to delete the product. Please try again.'
      );

    } finally {
      this.deleting.set(false);
    }
  }
}