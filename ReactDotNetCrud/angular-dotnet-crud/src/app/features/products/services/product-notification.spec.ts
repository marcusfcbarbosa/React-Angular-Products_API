import { TestBed } from '@angular/core/testing';

import { ProductNotification } from './product-notification';

describe('ProductNotification', () => {
  let service: ProductNotification;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProductNotification);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
