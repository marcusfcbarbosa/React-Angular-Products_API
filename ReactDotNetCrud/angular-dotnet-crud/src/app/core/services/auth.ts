import {
  Injectable,
  signal,
  computed
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  LoginRequest,
  LoginResponse
} from '../../features/auth/models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private readonly tokenState = signal<string | null>(null);
  readonly token = this.tokenState.asReadonly();
  readonly isAuthenticated = computed(
    () => !!this.tokenState()
  );

  constructor(
    private readonly http: HttpClient
  ) {}

  async login(request: LoginRequest): Promise<void> {

    const response = await firstValueFrom(
      this.http.post<LoginResponse>(
        `${this.apiUrl}/login`,
        request
      )
    );

    if (!response.token) {
      throw new Error('Invalid authentication response.');
    }

    this.tokenState.set(response.token);
  }

  logout(): void {
    this.tokenState.set(null);
  }

  getToken(): string | null {
    return this.tokenState();
  }
}