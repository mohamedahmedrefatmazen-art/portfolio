import { Component, inject, input } from '@angular/core';
import { LanguageService } from '../core/language.service';

@Component({
  selector: 'app-resume',
  template: `
    <section id="resume">
      <div class="panel">
        <h2>{{ text().resumeTitle }}</h2>
        <p>{{ text().resumeText }}</p>
        @if (file()) {
          <div class="row">
            <a class="btn" [href]="file()" download="Mohamed-Refaat-CV.pdf">{{ text().downloadResume }}</a>
          </div>
        }
      </div>
    </section>
  `,
})
export class Resume {
  readonly file = input.required<string>();
  protected readonly text = inject(LanguageService).text;
}
