import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  OnInit,
  signal,
} from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';

type Theme = 'light' | 'dark';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  readonly isSubmitting = signal(false);
  readonly errorMessage =
    signal<string | null>(null);

  readonly theme =
    signal<Theme>('light');

  readonly loginForm;

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {
    this.loginForm =
      this.formBuilder.nonNullable.group({
        email: [
          '',
          [
            Validators.required,
            Validators.email,
            Validators.maxLength(254),
          ],
        ],
        password: [
          '',
          [
            Validators.required,
            Validators.maxLength(128),
          ],
        ],
      });
  }

  ngOnInit(): void {
    this.initializeTheme();

    if (this.authService.isAuthenticated()) {
      void this.router.navigate(['/tasks']);
    }
  }

  toggleTheme(): void {
    const nextTheme =
      this.theme() === 'light'
        ? 'dark'
        : 'light';

    this.setTheme(nextTheme);
  }

  get emailControl() {
    return this.loginForm.controls.email;
  }

  get passwordControl() {
    return this.loginForm.controls.password;
  }

  submit(): void {
    this.errorMessage.set(null);

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    if (this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);

    const { email, password } =
      this.loginForm.getRawValue();

    this.authService
      .login(email, password)
      .subscribe({
        next: () => {
          this.isSubmitting.set(false);

          void this.router.navigate([
            '/tasks',
          ]);
        },

        error: (
          error: HttpErrorResponse,
        ) => {
          this.isSubmitting.set(false);

          if (error.status === 401) {
            this.errorMessage.set(
              'The email or password you entered is incorrect.',
            );
            return;
          }

          if (error.status === 0) {
            this.errorMessage.set(
              'Unable to connect to TurboVets. Please make sure the API is running.',
            );
            return;
          }

          this.errorMessage.set(
            'Something went wrong while signing in. Please try again.',
          );
        },
      });
  }

  private initializeTheme(): void {
    const storedTheme =
      localStorage.getItem(
        'turboVetsTheme',
      ) as Theme | null;

    if (
      storedTheme === 'light' ||
      storedTheme === 'dark'
    ) {
      this.setTheme(storedTheme);
      return;
    }

    const prefersDark =
      window.matchMedia(
        '(prefers-color-scheme: dark)',
      ).matches;

    this.setTheme(
      prefersDark ? 'dark' : 'light',
    );
  }

  private setTheme(theme: Theme): void {
    this.theme.set(theme);

    document.documentElement.classList.toggle(
      'dark',
      theme === 'dark',
    );

    localStorage.setItem(
      'turboVetsTheme',
      theme,
    );
  }
}