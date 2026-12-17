import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Product, CreateProductRequest,UpdateProductRequest} from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private readonly apiUrl = `${environment.apiUrl}/products`;

  constructor(private readonly http: HttpClient) {}

  getAll(): Promise<Product[]> {
    return firstValueFrom(
      this.http.get<Product[]>(this.apiUrl)
    );
  }

  getById(id: number): Promise<Product> {
    return firstValueFrom(
      this.http.get<Product>(`${this.apiUrl}/${id}`)
    );
  }

  create(product: CreateProductRequest): Promise<Product> {
    return firstValueFrom(
      this.http.post<Product>(this.apiUrl, product)
    );
  }

  update(
    id: number,
    product: UpdateProductRequest
  ): Promise<void> {
    return firstValueFrom(
      this.http.put<void>(`${this.apiUrl}/${id}`, product)
    );
  }

  delete(id: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(`${this.apiUrl}/${id}`)
    );
  }
}