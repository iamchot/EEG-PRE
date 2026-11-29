import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthService, TokenResponse } from '../../../core/services/auth.service';
import { LanguageService } from '../../../core/services/language.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let auth: jasmine.SpyObj<AuthService>;
  let router: Router;
  let language: LanguageService;

  beforeEach(async () => {
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['login', 'clearSession']);
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: auth },
      ],
    }).compileComponents();
    router = TestBed.inject(Router);
    language = TestBed.inject(LanguageService);
    language.currentLang.set('th');
    spyOn(router, 'navigate');
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders exactly one submit button without role-specific login text', () => {
    const element: HTMLElement = fixture.nativeElement;
    const buttons = element.querySelectorAll<HTMLButtonElement>('button[type="submit"]');
    expect(buttons.length).toBe(1);
    expect(buttons[0].textContent?.trim()).toBe('เข้าสู่ระบบ');
    expect(element.textContent).not.toContain('Login as User');
    expect(element.textContent).not.toContain('Login as Admin');
  });

  it('renders the shared decorative brain logo instead of the brain emoji', () => {
    const logo = fixture.nativeElement.querySelector('.auth-logo-wrap app-brain-logo');

    expect(logo).not.toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('🧠');
  });

  it('reacts to language changes across labels, placeholders, actions, and footer copy', () => {
    language.currentLang.set('en');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('label[for="login-email"]').textContent.trim()).toBe('Email Address');
    expect(fixture.nativeElement.querySelector('#login-email').placeholder).toBe('you@example.com');
    expect(fixture.nativeElement.querySelector('label[for="login-password"]').textContent.trim()).toBe('Password');
    expect(fixture.nativeElement.querySelector('#login-password').placeholder).toBe('Enter your password');
    expect(fixture.nativeElement.querySelector('button[type="submit"]').textContent.trim()).toBe('Sign in');
    expect(fixture.nativeElement.querySelector('.auth-footer').textContent).toContain("Don't have an account?");
    expect(fixture.nativeElement.querySelector('#link-register').textContent.trim()).toBe('Create account');

    component.loading.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button[type="submit"]').textContent.trim()).toBe('Signing in...');

    component.loading.set(false);
    language.currentLang.set('th');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('label[for="login-email"]').textContent.trim()).toBe('อีเมล');
    expect(fixture.nativeElement.querySelector('button[type="submit"]').textContent.trim()).toBe('เข้าสู่ระบบ');
  });

  it('shows the exact loading copy with the spinner while submitting', () => {
    component.loading.set(true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement | null;
    expect(button?.textContent?.trim()).toBe('กำลังเข้าสู่ระบบ...');
    expect(button?.querySelector('.spinner')).not.toBeNull();
  });

  for (const [role, destination] of [['user', '/dashboard'], ['admin', '/admin']] as const) {
    it(`routes a ${role} response to ${destination}`, () => {
      submitWith(role);
      expect(router.navigate).toHaveBeenCalledOnceWith([destination]);
    });
  }

  for (const role of ['guest', undefined]) {
    it(`clears a ${role ?? 'missing'} role session, avoids protected navigation, and shows the access error`, () => {
      submitWith(role);
      fixture.detectChanges();
      expect(auth.clearSession).toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
      expect(component.error()).toBe('บัญชีนี้ไม่มีสิทธิ์เข้าใช้งานระบบ');
      expect(fixture.nativeElement.textContent).toContain('บัญชีนี้ไม่มีสิทธิ์เข้าใช้งานระบบ');
      expect(component.loading()).toBeFalse();
    });
  }

  it('updates a visible local access error when the language changes', () => {
    submitWith('guest');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('บัญชีนี้ไม่มีสิทธิ์เข้าใช้งานระบบ');

    language.currentLang.set('en');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('This account does not have permission to access the system.');
  });

  it('re-renders known backend and local fallback errors when the language changes', () => {
    auth.login.and.returnValue(throwError(() => ({ error: { detail: 'Invalid email or password' } })));
    component.email = 'person@example.com';
    component.password = 'wrong';
    component.onSubmit();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    expect(fixture.nativeElement.querySelector('.alert-error')?.textContent).toContain('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    expect(fixture.nativeElement.querySelectorAll('.field-error')).toHaveSize(0);

    language.currentLang.set('en');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Invalid email or password. Please try again.');

    language.currentLang.set('th');
    auth.login.and.returnValue(throwError(() => null));
    component.onSubmit();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('เข้าสู่ระบบไม่สำเร็จ');

    language.currentLang.set('en');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Sign-in failed. Please check your email and password.');
  });

  it('does nothing with empty credentials', () => {
    component.onSubmit();
    expect(auth.login).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('shows validation under both empty login fields at the same time', () => {
    component.onSubmit();
    fixture.detectChanges();

    const errors = fixture.nativeElement.querySelectorAll('.field-error');
    expect(errors).toHaveSize(2);
    expect(errors[0].textContent).toContain('กรุณากรอกอีเมล');
    expect(errors[1].textContent).toContain('กรุณากรอกรหัสผ่าน');
  });

  it('does nothing while already loading', () => {
    component.email = 'person@example.com';
    component.password = 'secret';
    component.loading.set(true);
    component.onSubmit();
    expect(auth.login).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  function submitWith(role: string | undefined): void {
    const response = {
      access_token: 'access', refresh_token: 'refresh', token_type: 'bearer', role,
    } as TokenResponse;
    auth.login.and.returnValue(of(response));
    component.email = 'person@example.com';
    component.password = 'secret';
    component.onSubmit();
  }
});
