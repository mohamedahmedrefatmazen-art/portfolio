import { Component, computed, inject, input } from '@angular/core';
import { SiteContent } from '../core/content.model';
import { LanguageService } from '../core/language.service';

@Component({
  selector: 'app-contact',
  template: `
    <section id="contact">
      <div class="panel">
        <h2>{{ text().contactTitle }}</h2>
        <p>{{ text().contactText }}</p>
        <div class="links">
          @for (link of links(); track link.label) {
            <a [href]="link.url">{{ link.label }}</a>
          } @empty {
            <span class="small">{{ text().noLinks }}</span>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    .links { display: grid; justify-items: start; }
    a { padding: 8px 0; color: var(--ink); font-size: 19px; font-weight: 600; text-underline-offset: 5px; overflow-wrap: anywhere; }
  `,
})
export class Contact {
  readonly content = input.required<SiteContent>();
  protected readonly text = inject(LanguageService).text;

  protected readonly links = computed(() => {
    const { email, github, linkedin } = this.content();
    return [
      { label: email, url: email && `mailto:${email}` },
      { label: 'GitHub', url: github },
      { label: 'LinkedIn', url: linkedin },
    ].filter((link) => link.url);
  });
}
