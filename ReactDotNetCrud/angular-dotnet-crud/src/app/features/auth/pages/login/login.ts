import {
  Component,
  ChangeDetectionStrategy,
  signal
} from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../../core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Login {

  readonly loginForm: FormGroup;

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly showPassword = signal(false);

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router
  ) {

    this.loginForm = this.formBuilder.nonNullable.group({

      email: [
        '',
        [
          Validators.required,
          Validators.email
        ]
      ],

      password: [
        '',
        [
          Validators.required
        ]
      ]

    });
  }

  togglePassword(): void {
    this.showPassword.update(value => !value);
  }

  async onSubmit(): Promise<void> {

    if (this.loading()) {
      return;
    }

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {

      const { email, password } =
        this.loginForm.getRawValue();

      await this.authService.login({
        email,
        password
      });

      await this.router.navigate(
        ['/products'],
        { replaceUrl: true }
      );

    } catch (error) {

      if (
        error instanceof HttpErrorResponse &&
        error.status === 401
      ) {
        this.error.set('Invalid email or password.');
      } else {
        this.error.set(
          'Unable to sign in. Please try again.'
        );
      }

    } finally {
      this.loading.set(false);
    }
  }
}