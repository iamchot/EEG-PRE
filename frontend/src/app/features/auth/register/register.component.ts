import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LanguageService, toThaiError } from '../../../core/services/language.service';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';
import { BrainLogoComponent } from '../../../shared/components/brain-logo/brain-logo.component';

type RegisterErrorSource = { kind: 'backend'; error: unknown } | null;
type RegisterErrorField = 'username' | 'email' | 'password' | 'global' | null;
type RegisterFieldErrors = Partial<Record<'username' | 'email' | 'password', string>>;

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink, BrainLogoComponent, TranslatePipe],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  username = '';
  email = '';
  password = '';
  loading = signal(false);
  private readonly fieldErrorMessages = signal<RegisterFieldErrors>({});
  private readonly errorField = signal<RegisterErrorField>(null);
  private readonly errorSource = signal<RegisterErrorSource>(null);
  readonly error = computed(() => {
    const source = this.errorSource();
    if (!source) return '';
    return (
      toThaiError(source.error, this.lang.currentLang()) ||
      this.lang.t('auth.register.fallback_error')
    );
  });
  success = signal(false);

  constructor(
    private authService: AuthService,
    private router: Router,
    private lang: LanguageService,
  ) {}

  getFieldError(field: 'username' | 'email' | 'password'): string {
    const localMessage = this.fieldErrorMessages()[field];
    if (localMessage) {
      return toThaiError({ error: { detail: localMessage } }, this.lang.currentLang());
    }
    return this.errorField() === field ? this.error() : '';
  }

  hasGlobalError(): boolean {
    return this.errorField() === 'global' && Boolean(this.error());
  }

  onSubmit() {
    this.errorSource.set(null);
    this.errorField.set(null);
    this.fieldErrorMessages.set({});
    const username = this.username.trim();
    const email = this.email.trim();
    const fieldErrors: RegisterFieldErrors = {};

    if (!username) {
      fieldErrors.username = 'Username is required';
    } else if (username.length < 3) {
      fieldErrors.username = 'Username must be at least 3 characters';
    }
    if (!email) {
      fieldErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fieldErrors.email = 'Invalid email format';
    }
    if (!this.password) {
      fieldErrors.password = 'Password is required';
    } else if (this.password.length < 8) {
      fieldErrors.password = 'Password must be at least 8 characters';
    }
    if (Object.keys(fieldErrors).length > 0) {
      this.fieldErrorMessages.set(fieldErrors);
      return;
    }

    this.username = username;
    this.email = email;
    this.loading.set(true);
    this.authService.register({ username: this.username, email: this.email, password: this.password }).subscribe({
      next: () => {
        this.success.set(true);
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err: unknown) => {
        this.errorSource.set({ kind: 'backend', error: err });
        this.errorField.set(this.fieldForError(err));
        this.loading.set(false);
      },
    });
  }

  private fieldForError(err: unknown): Exclude<RegisterErrorField, null> {
    const message = toThaiError(err, 'en').toLowerCase();
    if (message.includes('username')) return 'username';
    if (message.includes('email')) return 'email';
    if (message.includes('password')) return 'password';
    return 'global';
  }
}
