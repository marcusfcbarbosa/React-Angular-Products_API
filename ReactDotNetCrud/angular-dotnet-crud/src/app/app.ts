import { Component, signal } from '@angular/core';

import {
  ProductList
} from './features/products/pages/product-list/product-list';

import {
  ProductSummary
} from './features/products/components/product-summary/product-summary';

import {
  ProductNotification
} from './features/products/components/product-notification/product-notification';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    ProductList,
    ProductSummary,
    ProductNotification
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {

  readonly showNotifications = signal(true);

  toggleNotifications(): void {
    this.showNotifications.update(value => !value);
  }
}