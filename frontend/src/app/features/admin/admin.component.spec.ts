import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminComponent } from './admin.component';

describe('AdminComponent statistics icons', () => {
  let fixture: ComponentFixture<AdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminComponent);
    fixture.componentInstance.stats.set({
      total_users: 2,
      total_comics: 4,
      emotion_distribution: {},
      average_rating: 4.5,
      active_users: 2,
      eeg_samples: 5,
    });
    fixture.detectChanges();
  });

  it('renders consistent decorative SVG icons instead of emoji in all statistic cards', () => {
    const cards = [
      ...fixture.nativeElement.querySelectorAll('.stat-card'),
    ] as HTMLElement[];
    const expectedIconClasses = ['comics', 'rating', 'users', 'eeg'];

    expect(cards).toHaveSize(4);
    cards.forEach((card, index) => {
      const iconWrap = card.querySelector('.stat-icon-wrap');
      const icon = iconWrap?.querySelector('svg.stat-icon');

      expect(iconWrap?.classList.contains(`stat-icon-wrap--${expectedIconClasses[index]}`)).toBeTrue();
      expect(icon).not.toBeNull();
      expect(icon?.getAttribute('aria-hidden')).toBe('true');
    });
    expect(fixture.nativeElement.textContent).not.toMatch(/[🎨🌟👦📊]/u);
  });
});
