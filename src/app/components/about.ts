import { Component, inject, input } from '@angular/core';
import { Localized } from '../core/content.model';
import { LanguageService } from '../core/language.service';

@Component({
  selector: 'app-about',
  template: `
    <section id="about">
      <div class="panel">
        <h2>{{ language.text().aboutTitle }}</h2>
        <p>{{ language.pick(about()) }}</p>
      </div>
    </section>
  `,
})
export class About {
  readonly about = input.required<Localized>();
  protected readonly language = inject(LanguageService);
}
