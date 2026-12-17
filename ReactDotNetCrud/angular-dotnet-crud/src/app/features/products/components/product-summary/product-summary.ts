import {
  Component,
  ChangeDetectionStrategy
} from '@angular/core';

import { CurrencyPipe } from '@angular/common';

import {
  ProductStateService
} from '../../services/product-state';

@Component({
  selector: 'app-product-summary',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './product-summary.html',
  styleUrl: './product-summary.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductSummary {

  constructor(
    public readonly productState: ProductStateService
  ) {}
}