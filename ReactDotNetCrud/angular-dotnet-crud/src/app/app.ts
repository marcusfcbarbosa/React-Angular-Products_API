import { Component } from '@angular/core';

import {
  ProductList
} from './features/products/pages/product-list/product-list';

import {
  ProductSummary
} from './features/products/components/product-summary/product-summary';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    ProductList,
    ProductSummary
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}