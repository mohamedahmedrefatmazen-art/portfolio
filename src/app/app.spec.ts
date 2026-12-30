import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import content from '../../public/content.json';
import { About } from './components/about';
import { Projects } from './components/projects';
import { ContentService } from './core/content.service';
import { LanguageService } from './core/language.service';
import { SiteContent } from './core/content.model';

const site = content as SiteContent;

describe('Portfolio', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  });

  it('loads the site content', async () => {
    const service = TestBed.inject(ContentService);
    TestBed.tick();
    TestBed.inject(HttpTestingController).expectOne('content.json').flush(site);
    await Promise.resolve();
    TestBed.tick();
    expect(service.content()?.projects.length).toBe(site.projects.length);
  });

  it('switches the text and the page direction to Arabic', async () => {
    const fixture = TestBed.createComponent(About);
    fixture.componentRef.setInput('about', site.about);
    TestBed.inject(LanguageService).toggle();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain(site.about.ar);
    expect(document.documentElement.dir).toBe('rtl');
  });

  it('shows the project that was clicked', async () => {
    const fixture = TestBed.createComponent(Projects);
    fixture.componentRef.setInput('projects', site.projects);
    await fixture.whenStable();
    fixture.nativeElement.querySelectorAll('.tabs button')[1].click();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('h3').textContent).toContain(site.projects[1].name);
  });
});
