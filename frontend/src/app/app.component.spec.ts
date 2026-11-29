import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';

import { AppComponent } from './app.component';
import { AuthService } from './core/services/auth.service';
import { MuseDeviceService } from './core/services/muse-device.service';
import { MuseWebBluetoothService, MuseWebBtState } from './core/services/muse-web-bluetooth.service';
import { LanguageService } from './core/services/language.service';

describe('AppComponent Muse status', () => {
  let fixture: ComponentFixture<AppComponent>;
  let muse: {
    connectionStatus: ReturnType<typeof signal>;
    connectedDevice: ReturnType<typeof signal>;
    resetState: jasmine.Spy;
  };
  let museWebBt: {
    state: ReturnType<typeof signal<MuseWebBtState>>;
    deviceName: ReturnType<typeof signal<string | null>>;
    disconnect: jasmine.Spy;
  };
  let auth: {
    isLoggedIn: () => boolean;
    isAdmin: () => boolean;
    currentUser: ReturnType<typeof signal>;
    logout: jasmine.Spy;
  };
  let language: LanguageService;

  beforeEach(async () => {
    muse = {
      connectionStatus: signal({ owner: null, state: 'idle', detail: null }),
      connectedDevice: signal(null),
      resetState: jasmine.createSpy('resetState'),
    };
    museWebBt = {
      state: signal<MuseWebBtState>('idle'),
      deviceName: signal<string | null>(null),
      disconnect: jasmine.createSpy('disconnect').and.resolveTo(),
    };
    auth = {
      isLoggedIn: () => true,
      isAdmin: () => false,
      currentUser: signal({ id: 7, username: 'Mira', email: 'mira@example.test', role: 'user' }),
      logout: jasmine.createSpy('logout'),
    };
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: auth,
        },
        { provide: MuseDeviceService, useValue: muse },
        { provide: MuseWebBluetoothService, useValue: museWebBt },
      ],
    }).compileComponents();
    language = TestBed.inject(LanguageService);
    language.currentLang.set('th');
    fixture = TestBed.createComponent(AppComponent);
  });

  it('renders a neutral no-Muse status instead of a mock headset', () => {
    fixture.detectChanges();

    const status = fixture.nativeElement.querySelector('[data-testid="muse-status"]') as HTMLElement;
    expect(status.textContent).toContain('No Muse connected');
    expect(status.textContent).not.toContain('Mock EEG');
    expect(status.classList).not.toContain('connected');
  });

  it('renders the same shared brain logo in the desktop and mobile brand wrappers', () => {
    fixture.detectChanges();

    const logos = fixture.nativeElement.querySelectorAll('.brand-icon-wrap app-brain-logo');
    expect(logos).toHaveSize(2);
    logos.forEach((logo: Element) => {
      expect(logo.querySelector('svg.brain-logo')).not.toBeNull();
      expect(logo.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    });
  });

  it('shows only the actual connected device name and keeps failed status non-green', () => {
    muse.connectionStatus.set({ owner: { kind: 'user', sessionId: 7 }, state: 'connected', detail: null });
    muse.connectedDevice.set({ address: 'AA:BB:CC:DD', name: 'Studio Muse' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="muse-status"]').textContent).toContain('Studio Muse');

    muse.connectionStatus.set({ owner: { kind: 'user', sessionId: 7 }, state: 'failed', detail: 'bridge_failed' });
    fixture.detectChanges();
    const failed = fixture.nativeElement.querySelector('[data-testid="muse-status"]') as HTMLElement;
    expect(failed.textContent).toContain('Muse connection unavailable');
    expect(failed.classList).not.toContain('connected');
  });

  it('shows the current Muse stage while the connection is busy', () => {
    muse.connectionStatus.set({ owner: { kind: 'user', sessionId: 7 }, state: 'waiting_for_lsl', detail: null });
    fixture.detectChanges();

    const status = fixture.nativeElement.querySelector('[data-testid="muse-status"]') as HTMLElement;
    expect(status.textContent).toContain('Waiting for LSL');
    expect(status.classList).toContain('busy');
  });

  it('shows Web Bluetooth connected device and status tone', () => {
    museWebBt.state.set('streaming');
    museWebBt.deviceName.set('Muse-2-Live');
    fixture.detectChanges();

    const status = fixture.nativeElement.querySelector('[data-testid="muse-status"]') as HTMLElement;
    expect(status.textContent).toContain('Muse-2-Live');
    expect(status.classList).toContain('connected');
  });

  it('shows Web Bluetooth busy state while connecting', () => {
    museWebBt.state.set('connecting');
    fixture.detectChanges();

    const status = fixture.nativeElement.querySelector('[data-testid="muse-status"]') as HTMLElement;
    expect(status.textContent).toContain('Connecting Muse 2…');
    expect(status.classList).toContain('busy');
  });

  it('renders an accessible SVG logout icon instead of the arrow glyph', () => {
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('#btn-logout') as HTMLButtonElement;
    expect(button.querySelector('svg.logout-icon')).not.toBeNull();
    expect(button.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(button.textContent).not.toContain('→');
    expect(button.getAttribute('aria-label')).toBe('ออกจากระบบ');
    expect(button.title).toBe('ออกจากระบบ');
  });

  it('opens confirmation first and cancel or Escape closes it without logout side effects', () => {
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('#btn-logout') as HTMLButtonElement;
    const dialog = fixture.nativeElement.querySelector('#logout-confirm-dialog') as HTMLDialogElement;

    button.click();
    expect(dialog.open).toBeTrue();
    expect(muse.resetState).not.toHaveBeenCalled();
    expect(museWebBt.disconnect).not.toHaveBeenCalled();
    expect(auth.logout).not.toHaveBeenCalled();

    (dialog.querySelector('.logout-dialog-cancel') as HTMLButtonElement).click();
    expect(dialog.open).toBeFalse();
    expect(auth.logout).not.toHaveBeenCalled();

    button.click();
    const cancelEvent = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(cancelEvent);
    expect(cancelEvent.defaultPrevented).toBeTrue();
    expect(dialog.open).toBeFalse();
    expect(muse.resetState).not.toHaveBeenCalled();
    expect(museWebBt.disconnect).not.toHaveBeenCalled();
    expect(auth.logout).not.toHaveBeenCalled();
  });

  it('closes confirmation and runs the existing logout flow exactly once on confirm', () => {
    fixture.detectChanges();
    const dialog = fixture.nativeElement.querySelector('#logout-confirm-dialog') as HTMLDialogElement;

    (fixture.nativeElement.querySelector('#btn-logout') as HTMLButtonElement).click();
    (dialog.querySelector('.logout-dialog-confirm') as HTMLButtonElement).click();

    expect(dialog.open).toBeFalse();
    expect(muse.resetState).toHaveBeenCalledTimes(1);
    expect(museWebBt.disconnect).toHaveBeenCalledTimes(1);
    expect(auth.logout).toHaveBeenCalledTimes(1);
  });

  it('updates open logout confirmation copy and icon-button label with the language', () => {
    fixture.detectChanges();
    const dialog = fixture.nativeElement.querySelector('#logout-confirm-dialog') as HTMLDialogElement;
    (fixture.nativeElement.querySelector('#btn-logout') as HTMLButtonElement).click();
    expect(dialog.querySelector('h2')?.textContent).toContain('ยืนยันการออกจากระบบ');
    expect(dialog.querySelector('.logout-dialog-description')?.textContent).toContain('ต้องเข้าสู่ระบบอีกครั้ง');

    language.currentLang.set('en');
    fixture.detectChanges();
    expect(dialog.querySelector('h2')?.textContent).toContain('Sign out?');
    expect(dialog.querySelector('.logout-dialog-description')?.textContent).toContain('sign in again');
    expect(dialog.querySelector('.logout-dialog-cancel')?.textContent?.trim()).toBe('Cancel');
    expect(dialog.querySelector('.logout-dialog-confirm')?.textContent?.trim()).toBe('Sign out');
    expect(fixture.nativeElement.querySelector('#btn-logout').getAttribute('aria-label')).toBe('Logout');
  });
});

