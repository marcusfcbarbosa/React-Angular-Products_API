import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductNotification } from './product-notification';

describe('ProductNotification', () => {
  let component: ProductNotification;
  let fixture: ComponentFixture<ProductNotification>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductNotification],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductNotification);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
