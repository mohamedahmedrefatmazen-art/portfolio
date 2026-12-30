import { Component, computed, inject, input, model } from '@angular/core';
import { Project } from '../core/content.model';
import { LanguageService } from '../core/language.service';

@Component({
  selector: 'app-projects',
  template: `
    <section id="projects">
      <div class="panel">
        <h2>{{ language.text().projectsTitle }}</h2>
        <div class="tabs" role="group" [attr.aria-label]="language.text().projectsTitle">
          @for (project of projects(); track $index) {
            <button type="button" [attr.aria-pressed]="$index === selected()" (click)="selected.set($index)">
              {{ project.name }}
            </button>
          }
        </div>
        @if (current(); as project) {
          <div class="details" aria-live="polite">
            <h3>{{ project.name }}</h3>
            <p>{{ language.pick(project.description) }}</p>
            @if (!project.image) {
              <span class="small">{{ language.text().illustration }}</span>
            }
          </div>
          @if (project.link) {
            <div class="row">
              <a class="btn" [href]="project.link" target="_blank" rel="noopener">{{ language.text().openProject }}</a>
            </div>
          }
        }
      </div>
    </section>
  `,
  styles: `
    .tabs { display: flex; flex-wrap: wrap; gap: 6px; }
    .tabs button {
      min-height: 44px; padding: 6px 13px; border: 0; border-radius: 7px;
      background: #f5e9eb; color: var(--ink); font-size: 14px; cursor: pointer;
    }
    .tabs [aria-pressed='true'] { background: var(--ink); color: #fff; }
    .details { display: grid; gap: 8px; }
    h3 { font-size: 24px; line-height: 1.3; }
  `,
})
export class Projects {
  readonly projects = input.required<Project[]>();
  readonly selected = model(0);

  protected readonly language = inject(LanguageService);
  protected readonly current = computed(() => this.projects()[this.selected()]);
}
