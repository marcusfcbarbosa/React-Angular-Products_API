import {
  Component,
  OnInit,
  DestroyRef,
  ChangeDetectionStrategy,
  signal
} from '@angular/core';

import { AsyncPipe } from '@angular/common';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  ProductNotificationService
} from '../../services/product-notification';

@Component({
  selector: 'app-product-notification',
  standalone: true,
  imports: [AsyncPipe],
  templateUrl: './product-notification.html',
  styleUrl: './product-notification.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductNotification implements OnInit {

  readonly message = signal<string | null>(null);

  constructor(
    public readonly notificationService: ProductNotificationService,
    private readonly destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.notificationService.notification$
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(message => {
        this.message.set(message);
      });
  }

  clearNotification(): void {
    this.message.set(null);
  }

  resetOperations(): void {
    this.notificationService.resetOperations();
  }
}