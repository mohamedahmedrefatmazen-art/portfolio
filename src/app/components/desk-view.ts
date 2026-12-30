import { afterNextRender, Component, DestroyRef, effect, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { Project, SiteContent } from '../core/content.model';
import { LanguageService } from '../core/language.service';
import type { DeskScene } from '../scene/desk-scene';

/** Hosts the canvas and connects Angular signals to the Three.js scene. */
@Component({
  selector: 'app-desk-view',
  template: `<canvas #canvas aria-hidden="true" [class.ready]="scene()"></canvas>`,
  styles: `
    canvas {
      position: fixed; inset: 0; width: 100%; height: 100lvh; display: block;
      opacity: 0; transition: opacity 0.9s; filter: contrast(1.14) saturate(1.16);
    }
    .ready { opacity: 1; }
  `,
})
export class DeskView {
  readonly content = input.required<SiteContent>();
  readonly project = input<Project>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly language = inject(LanguageService);
  protected readonly scene = signal<DeskScene | undefined>(undefined);

  constructor() {
    let destroyed = false;
    inject(DestroyRef).onDestroy(() => {
      destroyed = true;
      this.scene()?.destroy();
    });

    afterNextRender(async () => {
      try {
        // Three.js is large, so it loads after the text is already on screen.
        const { DeskScene } = await import('../scene/desk-scene');
        if (!destroyed) this.scene.set(new DeskScene(this.canvas().nativeElement, this.content().experience));
      } catch (error) {
        console.error('The 3D desk could not start. The page still works without it.', error);
      }
    });

    effect(() => this.scene()?.showContent(this.content(), this.language.lang()));
    effect(() => {
      const project = this.project();
      if (project) this.scene()?.showProject(project);
    });
  }
}
