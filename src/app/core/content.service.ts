import { httpResource } from '@angular/common/http';
import { computed, Injectable } from '@angular/core';
import { SiteContent } from './content.model';

/** Loads everything personal from public/content.json, so editing the site needs no code. */
@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly resource = httpResource<SiteContent>(() => 'content.json');

  readonly content = computed(() => (this.resource.hasValue() ? this.resource.value() : undefined));
  readonly failed = computed(() => this.resource.status() === 'error');
}
