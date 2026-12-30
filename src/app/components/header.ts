import { Component, inject } from '@angular/core';
import { LanguageService } from '../core/language.service';

@Component({
  selector: 'app-header',
  template: `
    <header>
      <b>{{ language.text().name }}</b>
      <nav>
        <a href="#about">{{ language.text().navAbout }}</a>
        <a href="#projects">{{ language.text().navProjects }}</a>
        <a href="#experience">{{ language.text().navExperience }}</a>
        <a href="#resume">{{ language.text().navResume }}</a>
        <a href="#contact">{{ language.text().navContact }}</a>
      </nav>
      <button type="button" class="btn outline" (click)="language.toggle()">{{ language.text().otherLanguage }}</button>
    </header>
  `,
  styles: `
    header {
      position: fixed; inset: 0 0 auto; z-index: 5; display: flex; align-items: center; gap: 22px;
      padding: 12px max(4vw, 16px); background: linear-gradient(#2b1016cc, #2b101600);
    }
    b { margin-inline-end: auto; font-size: 18px; }
    nav { display: flex; gap: 22px; }
    a { color: #fff; text-decoration: none; padding: 10px 0; }
    a:hover { text-decoration: underline; text-underline-offset: 6px; }
    @media (max-width: 760px) { nav { display: none; } }
  `,
})
export class Header {
  protected readonly language = inject(LanguageService);
}
