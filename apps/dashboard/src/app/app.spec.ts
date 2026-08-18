import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { App } from './app';
import { AuthService } from './core/auth/auth.service';

describe('App', () => {
  let authService: {
    isAuthenticated: ReturnType<AuthService['isAuthenticated']>;
    currentUser: ReturnType<AuthService['currentUser']>;
    canViewAudit: ReturnType<AuthService['canViewAudit']>;
    logout: ReturnType<AuthService['logout']>;
  };

  beforeEach(async () => {
    authService = {
      isAuthenticated: () => false,
      currentUser: () => null,
      canViewAudit: () => false,
      logout: jest.fn(),
    } as unknown as typeof authService;

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: authService,
        },
      ],
    }).compileComponents();
  });

  it('should create the application', () => {
    const fixture = TestBed.createComponent(App);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the application without the authenticated navigation when signed out', async () => {
    const fixture = TestBed.createComponent(App);

    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('header')).toBeNull();
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
  });

  it('should initialize with light theme when no theme is stored and the system prefers light mode', async () => {
    localStorage.removeItem('turboVetsTheme');

    const fixture = TestBed.createComponent(App);

    await fixture.whenStable();

    expect(fixture.componentInstance.theme()).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('should toggle between light and dark themes', () => {
    const fixture = TestBed.createComponent(App);

    expect(fixture.componentInstance.theme()).toBe('light');

    fixture.componentInstance.toggleTheme();

    expect(fixture.componentInstance.theme()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    fixture.componentInstance.toggleTheme();

    expect(fixture.componentInstance.theme()).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});