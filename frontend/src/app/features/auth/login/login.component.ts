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

  onSubmit(): void {
    if (!this.email || !this.password || this.loading()) return;
    this.loading.set(true);
    this.errorSource.set(null);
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
          this.loading.set(false);
        }
      },
      error: (err: unknown) => {
        this.errorSource.set({ kind: 'backend', error: err });
        this.loading.set(false);
      },
    });
  }
}
