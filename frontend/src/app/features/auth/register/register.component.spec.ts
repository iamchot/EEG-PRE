import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { throwError } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { LanguageService } from '../../../core/services/language.service';
import { RegisterComponent } from './register.component';

describe('RegisterComponent presentation', () => {
  let fixture: ComponentFixture<RegisterComponent>;
  let component: RegisterComponent;
  let language: LanguageService;
  let auth: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['register']);

    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    }).compileComponents();

    language = TestBed.inject(LanguageService);
    language.currentLang.set('th');
    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('uses the shared brain logo and login-aligned visual classes without inline styles', () => {
    const element: HTMLElement = fixture.nativeElement;
    const button = element.querySelector<HTMLButtonElement>('#btn-register');

    expect(element.querySelector('.auth-logo-wrap app-brain-logo')).not.toBeNull();
    expect(element.textContent).not.toContain('EEG');
    expect(element.querySelectorAll('.input-wrap .form-input')).toHaveSize(3);
    expect(button?.classList).toContain('btn-register');
    expect(button?.getAttribute('style')).toBeNull();
  });

  it('preserves the three required, labelled registration fields and form semantics', () => {
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    const expectedFields = [
      { id: 'reg-username', type: 'text', autocomplete: 'username' },
      { id: 'reg-email', type: 'email', autocomplete: 'email' },
      { id: 'reg-password', type: 'password', autocomplete: 'new-password' },
    ];

    expect(form).not.toBeNull();
    expect(form.querySelectorAll('input')).toHaveSize(3);
    expectedFields.forEach(({ id, type, autocomplete }) => {
      const input = form.querySelector<HTMLInputElement>(`#${id}`);
      expect(form.querySelector(`label[for="${id}"]`)).not.toBeNull();
      expect(input?.type).toBe(type);
      expect(input?.required).toBeTrue();
      expect(input?.getAttribute('autocomplete')).toBe(autocomplete);
    });
    expect(form.querySelector<HTMLButtonElement>('button[type="submit"]')?.id).toBe('btn-register');
  });

  it('allows vertical scrolling without leaking decorative content horizontally', () => {
    const page = fixture.nativeElement.querySelector('.auth-page') as HTMLElement;
    const styles = getComputedStyle(page);

    expect(styles.overflowX).toBe('hidden');
    expect(styles.overflowY).toBe('auto');
  });

  it('reacts to language changes across heading, fields, actions, and footer copy', () => {
    language.currentLang.set('en');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1').textContent.trim()).toBe('Create your account');
    expect(fixture.nativeElement.querySelector('.auth-header p').textContent.trim()).toBe('Start creating comics from your brainwaves');
    expect(fixture.nativeElement.querySelector('label[for="reg-username"]').textContent.trim()).toBe('Username');
    expect(fixture.nativeElement.querySelector('#reg-username').placeholder).toBe('Choose a username (at least 3 characters)');
    expect(fixture.nativeElement.querySelector('#reg-password').placeholder).toBe('At least 8 characters');
    expect(fixture.nativeElement.querySelector('#btn-register').textContent.trim()).toBe('Create account');
    expect(fixture.nativeElement.querySelector('.auth-footer').textContent).toContain('Already have an account?');
    expect(fixture.nativeElement.querySelector('#link-login').textContent.trim()).toBe('Sign in');

    fixture.componentInstance.loading.set(true);
    fixture.componentInstance.success.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#btn-register').textContent.trim()).toBe('Creating account...');
    expect(fixture.nativeElement.querySelector('.alert-success').textContent).toContain('Account created! Redirecting you to sign in...');

    fixture.componentInstance.loading.set(false);
    fixture.componentInstance.success.set(false);
    language.currentLang.set('th');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1').textContent.trim()).toBe('สร้างบัญชีใหม่');
    expect(fixture.nativeElement.querySelector('#btn-register').textContent.trim()).toBe('สมัครสมาชิก');
  });

  it('re-renders known backend and local fallback errors when the language changes', () => {
    auth.register.and.returnValue(throwError(() => ({ error: { detail: 'Email already registered' } })));
    component.username = 'reader';
    component.email = 'reader@example.com';
    component.password = 'password';
    component.onSubmit();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('อีเมลนี้ถูกลงทะเบียนในระบบแล้ว');

    language.currentLang.set('en');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('This email is already registered. Please use another email.');

    language.currentLang.set('th');
    auth.register.and.returnValue(throwError(() => null));
    component.onSubmit();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('สมัครสมาชิกไม่สำเร็จ');

    language.currentLang.set('en');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Could not create your account.');
  });

  it('shows inline validation before sending invalid registration data', () => {
    component.username = '12';
    component.email = 'reader@example.com';
    component.password = '123456';
    component.onSubmit();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร');
    expect(auth.register).not.toHaveBeenCalled();

    component.username = 'reader';
    component.onSubmit();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
  });

  it('shows validation under every empty registration field at the same time', () => {
    component.onSubmit();
    fixture.detectChanges();

    const errors = fixture.nativeElement.querySelectorAll('.field-error');
    expect(errors).toHaveSize(3);
    expect(errors[0].textContent).toContain('กรุณากรอกชื่อผู้ใช้');
    expect(errors[1].textContent).toContain('กรุณากรอกอีเมล');
    expect(errors[2].textContent).toContain('กรุณากรอกรหัสผ่าน');
  });

  it('renders FastAPI validation details instead of a server connection error', () => {
    auth.register.and.returnValue(
      throwError(() => ({ error: { detail: [{ msg: 'Value error, Password must be at least 8 characters' }] } })),
    );
    component.username = 'reader';
    component.email = 'reader@example.com';
    component.password = 'password';
    component.onSubmit();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).not.toContain('เซิร์ฟเวอร์');
  });
});
