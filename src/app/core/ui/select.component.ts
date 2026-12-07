import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  ElementRef,
  HostListener,
  PLATFORM_ID,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideIconComponent } from '../lucide-icon.component';

export interface SelectOption<T = unknown> {
  readonly value: T;
  readonly label: string;
  readonly description?: string;
  readonly badge?: string;
  readonly icon?: string;
  readonly keywords?: string;
  readonly disabled?: boolean;
}

function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

@Component({
  selector: 'app-select',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectComponent),
      multi: true,
    },
  ],
  template: `
    <div class="relative w-full" [class.opacity-60]="isDisabled()">
      @if (label()) {
        <label
          [attr.for]="id() || null"
          class="mb-1.5 block text-xs font-semibold"
          [class.text-secondary]="variant() !== 'dark'"
          [class.text-navy-muted]="variant() === 'dark'"
        >
          {{ label() }}
        </label>
      }

      <!-- Trigger Button -->
      <button
        #triggerBtn
        type="button"
        [id]="id() || null"
        [disabled]="isDisabled()"
        role="combobox"
        [attr.aria-expanded]="isOpen()"
        aria-haspopup="listbox"
        (click)="toggleDropdown()"
        (keydown)="onTriggerKeydown($event)"
        class="flex w-full items-center justify-between gap-2 text-left transition-all focus:outline-none disabled:cursor-not-allowed"
        [class]="triggerClasses()"
      >
        <span class="flex min-w-0 flex-1 items-center gap-2">
          @if (prefixIcon()) {
            <lucide-icon
              [name]="prefixIcon()"
              size="14"
              class="shrink-0"
              [class.text-secondary]="variant() !== 'dark'"
              [class.text-navy-muted]="variant() === 'dark'"
            />
          }

          @if (selectedOption(); as opt) {
            <span class="flex min-w-0 items-center gap-2">
              @if (opt.badge) {
                <span
                  class="shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold"
                  [class.bg-primary/10]="variant() !== 'dark'"
                  [class.text-primary]="variant() !== 'dark'"
                  [class.bg-brand-teal/15]="variant() === 'dark'"
                  [class.text-brand-teal]="variant() === 'dark'"
                >
                  {{ opt.badge }}
                </span>
              }
              <span class="truncate font-medium">{{ opt.label }}</span>
            </span>
          } @else {
            <span
              class="truncate"
              [class.text-slate-400]="variant() !== 'dark'"
              [class.text-navy-muted]="variant() === 'dark'"
            >
              {{ placeholder() }}
            </span>
          }
        </span>

        <span class="flex shrink-0 items-center gap-1">
          @if (clearable() && selectedOption() && !isDisabled()) {
            <span
              role="button"
              tabindex="-1"
              aria-label="Effacer la sélection"
              title="Effacer"
              (click)="clearSelection($event)"
              class="flex h-5 w-5 items-center justify-center rounded-md transition-colors"
              [class.text-slate-400]="variant() !== 'dark'"
              [class.hover:bg-slate-100]="variant() !== 'dark'"
              [class.hover:text-slate-700]="variant() !== 'dark'"
              [class.text-navy-muted]="variant() === 'dark'"
              [class.hover:bg-navy-line]="variant() === 'dark'"
              [class.hover:text-white]="variant() === 'dark'"
            >
              <lucide-icon name="x" size="13" />
            </span>
          }

          <lucide-icon
            name="chevron-down"
            size="15"
            class="transition-transform duration-200"
            [class.rotate-180]="isOpen()"
            [class.text-secondary]="variant() !== 'dark'"
            [class.text-navy-muted]="variant() === 'dark'"
          />
        </span>
      </button>

      <!-- Dropdown Panel -->
      @if (isOpen()) {
        <div
          role="listbox"
          class="absolute z-50 w-full min-w-[220px] overflow-hidden rounded-xl border shadow-2xl"
          [class.top-full]="!openUpward()"
          [class.mt-1.5]="!openUpward()"
          [class.bottom-full]="openUpward()"
          [class.mb-1.5]="openUpward()"
          [class.left-0]="dropdownAlign() === 'left'"
          [class.right-0]="dropdownAlign() === 'right'"
          [class.border-slate-200]="variant() !== 'dark'"
          [class.bg-white]="variant() !== 'dark'"
          [class.text-on-surface]="variant() !== 'dark'"
          [class.border-navy-line]="variant() === 'dark'"
          [class.bg-navy]="variant() === 'dark'"
          [class.text-white]="variant() === 'dark'"
        >
          @if (searchable()) {
            <div
              class="border-b p-2"
              [class.border-slate-100]="variant() !== 'dark'"
              [class.bg-slate-50/70]="variant() !== 'dark'"
              [class.border-navy-line]="variant() === 'dark'"
              [class.bg-navy-raised/60]="variant() === 'dark'"
            >
              <div class="relative flex items-center">
                <lucide-icon
                  name="search"
                  size="14"
                  class="pointer-events-none absolute left-2.5"
                  [class.text-slate-400]="variant() !== 'dark'"
                  [class.text-navy-muted]="variant() === 'dark'"
                />
                <input
                  #searchInput
                  type="text"
                  [ngModel]="searchTerm()"
                  (ngModelChange)="onSearchChange($event)"
                  (keydown)="onSearchKeydown($event)"
                  [placeholder]="searchPlaceholder()"
                  autocomplete="off"
                  class="h-8 w-full rounded-lg border pl-8 pr-7 text-xs focus:outline-none focus:ring-2"
                  [class.border-slate-200]="variant() !== 'dark'"
                  [class.bg-white]="variant() !== 'dark'"
                  [class.text-on-surface]="variant() !== 'dark'"
                  [class.placeholder:text-slate-400]="variant() !== 'dark'"
                  [class.focus:border-primary]="variant() !== 'dark'"
                  [class.focus:ring-primary/15]="variant() !== 'dark'"
                  [class.border-navy-line]="variant() === 'dark'"
                  [class.bg-navy]="variant() === 'dark'"
                  [class.text-white]="variant() === 'dark'"
                  [class.placeholder:text-navy-muted]="variant() === 'dark'"
                  [class.focus:border-brand-teal]="variant() === 'dark'"
                  [class.focus:ring-brand-teal/20]="variant() === 'dark'"
                />
                @if (searchTerm()) {
                  <button
                    type="button"
                    (click)="clearSearch($event)"
                    aria-label="Effacer la recherche"
                    class="absolute right-2 rounded p-0.5 transition-colors cursor-pointer"
                    [class.text-slate-400]="variant() !== 'dark'"
                    [class.hover:text-slate-700]="variant() !== 'dark'"
                    [class.text-navy-muted]="variant() === 'dark'"
                    [class.hover:text-white]="variant() === 'dark'"
                  >
                    <lucide-icon name="x" size="12" />
                  </button>
                }
              </div>
            </div>
          }

          <div class="max-h-60 overflow-y-auto p-1">
            @for (opt of filteredOptions(); track trackOption(opt, $index); let idx = $index) {
              @let selected = isOptionSelected(opt);
              @let highlighted = highlightedIndex() === idx;

              <button
                type="button"
                role="option"
                [attr.aria-selected]="selected"
                [disabled]="opt.disabled"
                (mouseenter)="highlightedIndex.set(idx)"
                (click)="selectOption(opt)"
                class="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                [class.bg-primary/10]="selected && variant() !== 'dark'"
                [class.text-primary]="selected && variant() !== 'dark'"
                [class.font-semibold]="selected"
                [class.bg-slate-100]="!selected && highlighted && variant() !== 'dark'"
                [class.text-on-surface]="!selected && variant() !== 'dark'"
                [class.bg-brand-teal/15]="selected && variant() === 'dark'"
                [class.text-brand-teal]="selected && variant() === 'dark'"
                [class.bg-navy-raised]="!selected && highlighted && variant() === 'dark'"
                [class.text-slate-200]="!selected && variant() === 'dark'"
              >
                <div class="flex min-w-0 flex-1 items-center gap-2">
                  @if (opt.icon) {
                    <lucide-icon [name]="opt.icon" size="14" class="shrink-0 opacity-75" />
                  }
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-1.5">
                      @if (opt.badge) {
                        <span
                          class="shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold"
                          [class.bg-slate-100]="!selected && variant() !== 'dark'"
                          [class.text-slate-700]="!selected && variant() !== 'dark'"
                          [class.bg-primary/15]="selected && variant() !== 'dark'"
                          [class.text-primary]="selected && variant() !== 'dark'"
                          [class.bg-navy-line]="variant() === 'dark'"
                          [class.text-brand-teal]="variant() === 'dark'"
                        >
                          {{ opt.badge }}
                        </span>
                      }
                      <span class="truncate">{{ opt.label }}</span>
                    </div>
                    @if (opt.description) {
                      <p
                        class="mt-0.5 truncate text-[11px] font-normal"
                        [class.text-secondary]="variant() !== 'dark'"
                        [class.text-navy-muted]="variant() === 'dark'"
                      >
                        {{ opt.description }}
                      </p>
                    }
                  </div>
                </div>

                @if (selected) {
                  <lucide-icon
                    name="check"
                    size="14"
                    class="shrink-0"
                    [class.text-primary]="variant() !== 'dark'"
                    [class.text-brand-teal]="variant() === 'dark'"
                  />
                }
              </button>
            } @empty {
              <div
                class="px-3 py-5 text-center text-xs"
                [class.text-secondary]="variant() !== 'dark'"
                [class.text-navy-muted]="variant() === 'dark'"
              >
                {{ emptyMessage() }}
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class SelectComponent<T = unknown> implements ControlValueAccessor {
  private readonly elementRef = inject(ElementRef);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly triggerBtn = viewChild<ElementRef<HTMLButtonElement>>('triggerBtn');
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  readonly options = input.required<readonly SelectOption<T>[]>();
  readonly value = model<T | null | undefined>(null);
  readonly placeholder = input<string>('Sélectionner...');
  readonly searchPlaceholder = input<string>('Rechercher...');
  readonly emptyMessage = input<string>('Aucun résultat trouvé');
  readonly searchable = input<boolean>(true);
  readonly clearable = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly label = input<string>('');
  readonly id = input<string>('');
  readonly prefixIcon = input<string>('');
  readonly size = input<'sm' | 'md'>('md');
  readonly variant = input<'default' | 'subtle' | 'dark'>('default');
  readonly dropdownAlign = input<'left' | 'right'>('left');

  readonly isOpen = signal(false);
  readonly openUpward = signal(false);
  readonly searchTerm = signal('');
  readonly highlightedIndex = signal(0);
  private readonly cvaDisabled = signal(false);

  private onChange: (val: T | null | undefined) => void = () => {};
  private onTouched: () => void = () => {};

  readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());

  readonly selectedOption = computed<SelectOption<T> | null>(() => {
    const current = this.value();
    return this.options().find((opt) => this.valuesEqual(opt.value, current)) ?? null;
  });

  readonly filteredOptions = computed<readonly SelectOption<T>[]>(() => {
    const list = this.options();
    const rawQuery = this.searchTerm();
    if (!this.searchable() || !rawQuery.trim()) {
      return list;
    }
    const query = normalizeSearchText(rawQuery);
    return list.filter((opt) => {
      const hay = normalizeSearchText(
        [opt.label, opt.description, opt.badge, opt.keywords].filter(Boolean).join(' '),
      );
      return hay.includes(query);
    });
  });

  readonly triggerClasses = computed(() => {
    const sizeCls =
      this.size() === 'sm' ? 'h-8.5 px-2.5 text-xs rounded-lg' : 'h-10 px-3 text-sm rounded-xl';
    const openRing = this.isOpen()
      ? this.variant() === 'dark'
        ? 'border-brand-teal ring-2 ring-brand-teal/25'
        : 'border-primary ring-2 ring-primary/15'
      : '';

    switch (this.variant()) {
      case 'dark':
        return `${sizeCls} border border-navy-line bg-navy-raised text-white hover:border-slate-500 ${openRing}`;
      case 'subtle':
        return `${sizeCls} border border-transparent bg-surface-container-lowest text-on-surface shadow-sm hover:border-slate-200 ${openRing}`;
      default:
        return `${sizeCls} border border-slate-200 bg-white text-on-surface hover:border-slate-300 ${openRing}`;
    }
  });

  constructor() {
    effect(() => {
      const len = this.filteredOptions().length;
      if (this.highlightedIndex() >= len) {
        this.highlightedIndex.set(Math.max(0, len - 1));
      }
    });
  }

  // ControlValueAccessor
  writeValue(val: T | null | undefined): void {
    this.value.set(val);
  }

  registerOnChange(fn: (val: T | null | undefined) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  toggleDropdown(): void {
    if (this.isDisabled()) return;
    if (this.isOpen()) {
      this.closeDropdown();
    } else {
      this.openDropdown();
    }
  }

  openDropdown(): void {
    if (this.isDisabled()) return;
    this.computeDropdownDirection();
    this.searchTerm.set('');
    const selectedIdx = this.options().findIndex((opt) =>
      this.valuesEqual(opt.value, this.value()),
    );
    this.highlightedIndex.set(selectedIdx >= 0 ? selectedIdx : 0);
    this.isOpen.set(true);

    if (this.searchable() && isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        this.searchInput()?.nativeElement.focus();
      }, 0);
    }
  }

  closeDropdown(restoreFocus = false): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.searchTerm.set('');
    this.onTouched();
    if (restoreFocus) {
      this.triggerBtn()?.nativeElement.focus();
    }
  }

  selectOption(opt: SelectOption<T>): void {
    if (opt.disabled) return;
    this.value.set(opt.value);
    this.onChange(opt.value);
    this.closeDropdown(true);
  }

  clearSelection(event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    this.value.set(null);
    this.onChange(null);
    this.onTouched();
  }

  onSearchChange(term: string): void {
    this.searchTerm.set(term);
    this.highlightedIndex.set(0);
  }

  clearSearch(event: Event): void {
    event.stopPropagation();
    this.searchTerm.set('');
    this.highlightedIndex.set(0);
    this.searchInput()?.nativeElement.focus();
  }

  onTriggerKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.isOpen()) {
        this.openDropdown();
      } else {
        this.moveHighlight(event.key === 'ArrowDown' ? 1 : -1);
      }
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (!this.isOpen()) {
        event.preventDefault();
        this.openDropdown();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        const opt = this.filteredOptions()[this.highlightedIndex()];
        if (opt) this.selectOption(opt);
      }
    } else if (event.key === 'Escape') {
      if (this.isOpen()) {
        event.preventDefault();
        this.closeDropdown(true);
      }
    }
  }

  onSearchKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.moveHighlight(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.moveHighlight(-1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const opt = this.filteredOptions()[this.highlightedIndex()];
      if (opt) this.selectOption(opt);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.closeDropdown(true);
    } else if (event.key === 'Tab') {
      this.closeDropdown(false);
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen()) return;
    const target = event.target as Node | null;
    if (target && !this.elementRef.nativeElement.contains(target)) {
      this.closeDropdown(false);
    }
  }

  trackOption(opt: SelectOption<T>, idx: number): string {
    return `${String(opt.value)}-${idx}`;
  }

  isOptionSelected(opt: SelectOption<T>): boolean {
    return this.valuesEqual(opt.value, this.value());
  }

  private valuesEqual(a: unknown, b: unknown): boolean {
    if (a === b) return true;
    if ((a === null || a === undefined) && (b === null || b === undefined)) return true;
    return false;
  }

  private moveHighlight(delta: number): void {
    const list = this.filteredOptions();
    if (list.length === 0) return;
    let next = this.highlightedIndex();
    for (let i = 0; i < list.length; i++) {
      next = (next + delta + list.length) % list.length;
      if (!list[next].disabled) {
        this.highlightedIndex.set(next);
        return;
      }
    }
  }

  private computeDropdownDirection(): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.openUpward.set(false);
      return;
    }
    const btn = this.triggerBtn()?.nativeElement;
    if (!btn) {
      this.openUpward.set(false);
      return;
    }
    const rect = btn.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    this.openUpward.set(spaceBelow < 280 && spaceAbove > spaceBelow);
  }
}
