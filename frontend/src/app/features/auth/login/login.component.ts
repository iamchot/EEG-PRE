import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LanguageService, toThaiError } from '../../../core/services/language.service';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';
import { BrainLogoComponent } from '../../../shared/components/brain-logo/brain-logo.component';

type LoginErrorSource =
  | { kind: 'translation'; key: string }
  | { kind: 'backend'; error: unknown }
  | null;
type LoginErrorField = 'email' | 'password' | 'global' | null;
type LoginFieldErrors = Partial<Record<'email' | 'password', string>>;

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, BrainLogoComponent, TranslatePipe],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  email = '';
  password = '';
  loading = signal(false);
  private readonly fieldErrorMessages = signal<LoginFieldErrors>({});
  private readonly errorField = signal<LoginErrorField>(null);
  private readonly errorSource = signal<LoginErrorSource>(null);
  readonly error = computed(() => {
    const source = this.errorSource();
    if (!source) return '';
    if (source.kind === 'translation') return this.lang.t(source.key);
    return (
      toThaiError(source.error, this.lang.currentLang()) ||
      this.lang.t('auth.login.fallback_error')
    );
  });

  constructor(
    private authService: AuthService,
    private router: Router,
    private lang: LanguageService,
  ) {}

  getFieldError(field: 'email' | 'password'): string {
    const localMessage = this.fieldErrorMessages()[field];
    if (localMessage) {
      return toThaiError({ error: { detail: localMessage } }, this.lang.currentLang());
    }
    return this.errorField() === field ? this.error() : '';
  }

  hasGlobalError(): boolean {
    return this.errorField() === 'global' && Boolean(this.error());
  }

  onSubmit(): void {
    if (this.loading()) return;
    this.errorSource.set(null);
    this.errorField.set(null);
    this.fieldErrorMessages.set({});

    const email = this.email.trim();
    const fieldErrors: LoginFieldErrors = {};
    if (!email) {
      fieldErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fieldErrors.email = 'Invalid email format';
    }
    if (!this.password) {
      fieldErrors.password = 'Password is required';
    }
    if (Object.keys(fieldErrors).length > 0) {
      this.fieldErrorMessages.set(fieldErrors);
      return;
    }

    this.email = email;
    this.loading.set(true);
    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: (response) => {
        if (response.role === 'user') {
          this.router.navigate(['/dashboard']);
        } else if (response.role === 'admin') {
          this.router.navigate(['/admin']);
        } else {
          this.authService.clearSession();
          this.errorSource.set({
            kind: 'translation',
            key: 'auth.login.invalid_role',
          });
          this.errorField.set('global');
          this.loading.set(false);
        }
      },
      error: (err: unknown) => {
        this.errorSource.set({ kind: 'backend', error: err });
        this.errorField.set(this.fieldForError(err));
        this.loading.set(false);
      },
    });
  }

  private fieldForError(err: unknown): Exclude<LoginErrorField, null> {
    const message = toThaiError(err, 'en').toLowerCase();
    if (message.includes('invalid email or password') || message.includes('sign-in failed')) {
      return 'global';
    }
    if (message.includes('email')) return 'email';
    if (message.includes('password')) return 'password';
    return 'global';
  }
}
