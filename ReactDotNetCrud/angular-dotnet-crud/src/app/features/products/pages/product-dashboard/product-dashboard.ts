import {
  Component,
  ChangeDetectionStrategy,
  signal
} from '@angular/core';

import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import {
  ProductList
} from '../product-list/product-list';
import {
  ProductSummary
} from '../../components/product-summary/product-summary';
import {
  ProductNotification
} from '../../components/product-notification/product-notification';

@Component({
  selector: 'app-product-dashboard',
  standalone: true,
  imports: [
    ProductList,
    ProductSummary,
    ProductNotification
  ],
  templateUrl: './product-dashboard.html',
  styleUrl: './product-dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductDashboard {

  readonly showNotifications = signal(true);

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router
  ) {}

  toggleNotifications(): void {

    this.showNotifications.update(
      value => !value
    );
  }

  async logout(): Promise<void> {

    this.authService.logout();

    await this.router.navigate(
      ['/login'],
      { replaceUrl: true }
    );
  }
}