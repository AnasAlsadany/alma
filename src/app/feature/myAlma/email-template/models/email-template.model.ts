export interface EmailTemplate {
  id: number;
  no: number;
  title: string;
  subject: string;
  body: string;
}

export interface EmailTemplateFormValue {
  title: string;
  subject: string;
  body: string;
}

export interface EmailTemplateFilter {
  search: string;
  page: number;
  pageSize: number;
}

export interface EmailTemplatePageResult {
  items: EmailTemplate[];
  total: number;
  from: number;
  to: number;
  lastPage: number;
}
