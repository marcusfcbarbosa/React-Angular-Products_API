import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductNotificationService {

  private readonly notificationSubject = new Subject<string>();
  private readonly operationCountSubject = new BehaviorSubject<number>(0);
  readonly notification$ = this.notificationSubject.asObservable();
  readonly operationCount$ = this.operationCountSubject.asObservable();

  notify(message: string): void {
    this.notificationSubject.next(message);
  }

  incrementOperations(): void {
    const currentCount = this.operationCountSubject.getValue();
    this.operationCountSubject.next(currentCount + 1);
  }

  resetOperations(): void {
    this.operationCountSubject.next(0);
  }
}