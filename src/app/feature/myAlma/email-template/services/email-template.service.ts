import { Injectable, computed, signal } from '@angular/core';

import {
  EmailTemplate,
  EmailTemplateFilter,
  EmailTemplateFormValue,
  EmailTemplatePageResult,
} from '../models/email-template.model';
import { MOCK_EMAIL_TEMPLATES } from '../data/email-template.mock';
import { DEFAULT_PAGE_SIZE } from '../config/email-template.config';

@Injectable({ providedIn: 'root' })
export class EmailTemplateService {
  private readonly _templates = signal<EmailTemplate[]>([
    ...MOCK_EMAIL_TEMPLATES,
  ]);
  private readonly _filter = signal<EmailTemplateFilter>({
    search: '',
    page: 1,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  private readonly _loading = signal(false);

  readonly loading = this._loading.asReadonly();
  readonly filter = this._filter.asReadonly();

  readonly page = computed<EmailTemplatePageResult>(() => {
    const { search, page, pageSize } = this._filter();
    const term = search.toLowerCase().trim();

    const filtered = term
      ? this._templates().filter(
          (t) =>
            t.title.toLowerCase().includes(term) ||
            t.subject.toLowerCase().includes(term),
        )
      : this._templates();

    const total = filtered.length;
    const lastPage = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, lastPage);
    const from = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
    const to = Math.min(safePage * pageSize, total);

    return {
      items: filtered.slice(from - 1, to),
      total,
      from,
      to,
      lastPage,
    };
  });

  setSearch(search: string): void {
    this._filter.update((f) => ({ ...f, search, page: 1 }));
  }

  setPage(page: number): void {
    this._filter.update((f) => ({ ...f, page }));
  }

  setPageSize(pageSize: number): void {
    this._filter.update((f) => ({ ...f, pageSize, page: 1 }));
  }

  getById(id: number): EmailTemplate | undefined {
    return this._templates().find((t) => t.id === id);
  }

  create(value: EmailTemplateFormValue): void {
    const list = this._templates();
    const newId = list.length > 0 ? Math.max(...list.map((t) => t.id)) + 1 : 1;
    const no = list.length + 1;
    this._templates.update((templates) => [
      ...templates,
      { id: newId, no, ...value },
    ]);
  }

  update(id: number, value: EmailTemplateFormValue): void {
    this._templates.update((templates) =>
      templates.map((t) => (t.id === id ? { ...t, ...value } : t)),
    );
  }

  delete(id: number): void {
    this._templates.update((templates) =>
      templates
        .filter((t) => t.id !== id)
        .map((t, i) => ({ ...t, no: i + 1 })),
    );
  }
}
