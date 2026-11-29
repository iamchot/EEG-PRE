import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LanguageService, toThaiError } from '../../../core/services/language.service';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';
import { BrainLogoComponent } from '../../../shared/components/brain-logo/brain-logo.component';

type RegisterErrorSource = { kind: 'backend'; error: unknown } | null;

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

  onSubmit() {
    if (!this.username || !this.email || !this.password) return;
    this.loading.set(true);
    this.errorSource.set(null);
    this.authService.register({ username: this.username, email: this.email, password: this.password }).subscribe({
      next: () => {
        this.success.set(true);
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err: unknown) => {
        this.errorSource.set({ kind: 'backend', error: err });
        this.loading.set(false);
      },
    });
  }
}
