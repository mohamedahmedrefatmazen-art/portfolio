import { Component, inject, input } from '@angular/core';
import { ExperienceItem } from '../core/content.model';
import { LanguageService } from '../core/language.service';

@Component({
  selector: 'app-experience',
  template: `
    <section id="experience">
      <div class="panel">
        <h2>{{ language.text().experienceTitle }}</h2>
        <ul>
          @for (item of items(); track item.spine) {
            <li>
              <span class="mark" [style.background]="item.color"></span>
              <div>
                <h3>{{ language.pick(item.title) }}</h3>
                <p>{{ language.pick(item.description) }}</p>
              </div>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    ul { display: grid; gap: 14px; }
    li { display: grid; grid-template-columns: 12px minmax(0, 1fr); gap: 14px; }
    .mark { border-radius: 3px; }
    h3 { font-size: 18px; line-height: 1.35; }
  `,
})
export class Experience {
  readonly items = input.required<ExperienceItem[]>();
  protected readonly language = inject(LanguageService);
}
