import { Component, inject } from '@angular/core';
import { LanguageService } from '../core/language.service';

@Component({
  selector: 'app-hero',
  template: `
    <section id="home">
      <div class="hero">
        <h1>{{ text().name }}</h1>
        <p>{{ text().intro }}</p>
        <div class="row">
          <a class="btn" href="#projects">{{ text().seeProjects }}</a>
          <a class="btn outline" href="#contact">{{ text().contactMe }}</a>
        </div>
      </div>
    </section>
  `,
  styles: `
    section::before {
      content: ''; position: absolute; inset: 0; z-index: -1;
      background: linear-gradient(90deg, #3a111be6 8%, #3a111b00 58%);
    }
    :host-context([dir='rtl']) section::before { transform: scaleX(-1); }
    .hero { pointer-events: auto; width: min(560px, 46vw); display: grid; gap: 18px; text-shadow: 0 2px 22px #2b1016; }
    h1 { font-size: clamp(38px, 5.6vw, 76px); line-height: 1.05; font-weight: 700; letter-spacing: -0.02em; }
    :host-context([lang='ar']) h1 { line-height: 1.35; letter-spacing: 0; }
    p { font-size: 18px; max-width: 390px; }
    .btn { text-shadow: none; }
    @media (max-width: 760px) {
      .hero { width: 100%; }
      p { font-size: 16px; }
      section::before { background: linear-gradient(0deg, #3a111bf2 32%, #3a111b00 62%); }
    }
  `,
})
export class Hero {
  protected readonly text = inject(LanguageService).text;
}
