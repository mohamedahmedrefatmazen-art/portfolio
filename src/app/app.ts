import { Component, inject, signal } from '@angular/core';
import { About } from './components/about';
import { Contact } from './components/contact';
import { DeskView } from './components/desk-view';
import { Experience } from './components/experience';
import { Header } from './components/header';
import { Hero } from './components/hero';
import { Projects } from './components/projects';
import { Resume } from './components/resume';
import { ContentService } from './core/content.service';
import { LanguageService } from './core/language.service';

@Component({
  selector: 'app-root',
  imports: [Header, Hero, About, Projects, Experience, Resume, Contact, DeskView],
  template: `
    <app-header />
    @if (content(); as site) {
      <app-desk-view [content]="site" [project]="site.projects[selectedProject()]" />
      <main>
        <app-hero />
        <app-about [about]="site.about" />
        <app-projects [projects]="site.projects" [(selected)]="selectedProject" />
        <app-experience [items]="site.experience" />
        <app-resume [file]="site.resume" />
        <app-contact [content]="site" />
      </main>
    } @else if (failed()) {
      <p class="failed" role="alert">{{ text().loadFailed }}</p>
    }
  `,
  styles: `.failed { padding: 120px max(5vw, 16px); }`,
})
export class App {
  private readonly contentService = inject(ContentService);

  protected readonly content = this.contentService.content;
  protected readonly failed = this.contentService.failed;
  protected readonly text = inject(LanguageService).text;
  protected readonly selectedProject = signal(0);
}
