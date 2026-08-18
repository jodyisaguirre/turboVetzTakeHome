import {
  Component,
  OnInit,
  signal,
} from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';

import { AuthService } from './core/auth/auth.service';

type Theme = 'light' | 'dark';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  readonly theme = signal<Theme>('light');

  constructor(
    readonly authService: AuthService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.initializeTheme();
  }

  toggleTheme(): void {
    const nextTheme =
      this.theme() === 'light'
        ? 'dark'
        : 'light';

    this.setTheme(nextTheme);
  }

  logout(): void {
    this.authService.logout();

    void this.router.navigate(['/login']);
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