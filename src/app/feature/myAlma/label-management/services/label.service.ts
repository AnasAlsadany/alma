import { Injectable, computed, signal } from '@angular/core';

import {
  Label,
  LabelFilter,
  LabelFormValue,
  LabelPageResult,
} from '../models/label.model';
import { MOCK_LABELS } from '../data/label.mock';
import { DEFAULT_PAGE_SIZE } from '../config/label.config';

@Injectable({ providedIn: 'root' })
export class LabelService {
  private readonly _labels = signal<Label[]>([...MOCK_LABELS]);
  private readonly _filter = signal<LabelFilter>({
    search: '',
    page: 1,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  private readonly _loading = signal(false);

  readonly loading = this._loading.asReadonly();
  readonly filter = this._filter.asReadonly();

  readonly page = computed<LabelPageResult>(() => {
    const { search, page, pageSize } = this._filter();
    const term = search.toLowerCase().trim();

    const filtered = term
      ? this._labels().filter(
          (l) =>
            l.labelKey.toLowerCase().includes(term) ||
            l.labelValue.toLowerCase().includes(term) ||
            l.labelType.toLowerCase().includes(term),
        )
      : this._labels();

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

  getById(id: number): Label | undefined {
    return this._labels().find((l) => l.id === id);
  }

  create(value: LabelFormValue): void {
    const next = this._labels();
    const newId = next.length > 0 ? Math.max(...next.map((l) => l.id)) + 1 : 1;
    this._labels.update((labels) => [
      ...labels,
      { id: newId, ...value } as Label,
    ]);
  }

  update(id: number, value: LabelFormValue): void {
    this._labels.update((labels) =>
      labels.map((l) => (l.id === id ? { ...l, ...value } : l)),
    );
  }

  delete(id: number): void {
    this._labels.update((labels) => labels.filter((l) => l.id !== id));
  }
}
