import {
  Component,
  OnInit,
  ChangeDetectionStrategy
} from '@angular/core';

import {
  ProductStateService
} from '../../services/product-state';

import {
  ProductNotificationService
} from '../../services/product-notification';

import {
  ProductCard
} from '../../components/product-card/product-card';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [ProductCard],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductList implements OnInit {

  constructor(
    public readonly productState: ProductStateService,
    private readonly notificationService: ProductNotificationService
  ) {}

  ngOnInit(): void {
    void this.loadProducts();
  }

  async loadProducts(): Promise<void> {
    await this.productState.loadProducts();
  }

  async removeProduct(id: number): Promise<void> {

    if (
      this.productState.loading() ||
      this.productState.deleting()
    ) {
      return;
    }

    const product = this.productState.products()
      .find(product => product.id === id);

    if (!product) {
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmed) {
      return;
    }

    await this.productState.deleteProduct(id);

    if (this.productState.error()) {
      return;
    }

    this.notificationService.notify(
      `${product.name} deleted successfully!`
    );

    this.notificationService.incrementOperations();
  }
}