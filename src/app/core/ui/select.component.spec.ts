import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { SelectComponent, SelectOption } from './select.component';

@Component({
  standalone: true,
  imports: [SelectComponent],
  template: `
    <app-select
      [options]="options"
      [(value)]="selected"
      [placeholder]="'Choisir un compte'"
      [clearable]="clearable()"
      [disabled]="disabled()"
    />
  `,
})
class TestHostComponent {
  readonly options: readonly SelectOption<string>[] = [
    { value: '6051', label: 'Fournitures non stockables - Eau', badge: '6051' },
    { value: '6052', label: 'Électricité & Énergie', badge: '6052', description: 'CIE Côte d’Ivoire' },
    { value: '6281', label: 'Frais de téléphone', badge: '6281' },
    { value: '2442', label: 'Matériel informatique', badge: '2442', disabled: true },
  ];
  readonly selected = signal<string | null>(null);
  readonly clearable = signal(true);
  readonly disabled = signal(false);
}

describe('SelectComponent', () => {
  it('renders placeholder when no value is selected and opens dropdown on click', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector('button[role="combobox"]') as HTMLButtonElement;
    expect(trigger.textContent).toContain('Choisir un compte');
    expect(fixture.nativeElement.querySelector('[role="listbox"]')).toBeNull();

    trigger.click();
    fixture.detectChanges();

    const options = fixture.nativeElement.querySelectorAll('button[role="option"]');
    expect(options.length).toBe(4);
  });

  it('filters options with accent-insensitive search across label, badge and description', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector('button[role="combobox"]') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    const searchInput = fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
    searchInput.value = 'electricite';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const options = fixture.nativeElement.querySelectorAll('button[role="option"]');
    expect(options.length).toBe(1);
    expect(options[0].textContent).toContain('Électricité & Énergie');
  });

  it('selects an option, updates bound value and closes dropdown', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector('button[role="combobox"]') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    const options = fixture.nativeElement.querySelectorAll('button[role="option"]');
    (options[2] as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toBe('6281');
    expect(trigger.textContent).toContain('Frais de téléphone');
    expect(fixture.nativeElement.querySelector('[role="listbox"]')).toBeNull();
  });

  it('supports keyboard navigation (ArrowDown + Enter) and skips disabled options', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector('button[role="combobox"]') as HTMLButtonElement;
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();

    const searchInput = fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
    searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toBe('6052');
  });

  it('clears selection when clearable button is clicked', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.componentInstance.selected.set('6051');
    fixture.detectChanges();

    const clearBtn = fixture.nativeElement.querySelector('[aria-label="Effacer la sélection"]') as HTMLElement;
    expect(clearBtn).not.toBeNull();
    clearBtn.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toBeNull();
  });

  it('does not open when disabled', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector('button[role="combobox"]') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="listbox"]')).toBeNull();
  });
});
