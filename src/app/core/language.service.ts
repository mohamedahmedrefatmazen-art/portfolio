import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { Lang, Localized } from './content.model';
import { UI_TEXT } from './ui-text';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly root = inject(DOCUMENT).documentElement;

  readonly lang = signal<Lang>('en');
  readonly text = computed(() => UI_TEXT[this.lang()]);

  constructor() {
    effect(() => {
      this.root.lang = this.lang();
      this.root.dir = this.lang() === 'ar' ? 'rtl' : 'ltr';
    });
  }

  toggle(): void {
    this.lang.update((lang) => (lang === 'en' ? 'ar' : 'en'));
  }

  /** Picks the current language, falling back to the other one when a text is missing. */
  pick(value: Localized): string {
    return value[this.lang()] || value.en || value.ar;
  }
}
