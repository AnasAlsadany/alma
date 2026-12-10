export interface ActivityLogFilterOption {
  value: string;
  label: string;
}

export interface ActivityLogFiltersData {
  periods: ActivityLogFilterOption[];
  action_types: ActivityLogFilterOption[];
  modules: ActivityLogFilterOption[];
  per_page_options: number[];
}

export interface ActivityLogFiltersResponse {
  success: boolean;
  message: string;
  data: ActivityLogFiltersData;
}

export interface ActivityLogActionsDto {
  view: string;
}

export interface ActivityLogDto {
  id: number;
  log_id: number;
  timestamp: string;
  corporate_name: string;
  user_name: string;
  action_type: string;
  action_type_label: string;
  search_keyword: string;
  result_found: string;
  module_accessed: string;
  module_accessed_label: string;
  ip_address: string;
  remarks: string;
  actions: ActivityLogActionsDto;
}

export interface ActivityLogMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
}

export interface ActivityLogAppliedFilters {
  period: string;
  date_from: string | null;
  date_to: string | null;
  search: string | null;
  action_type: string | null;
  module_accessed: string | null;
  sort: string;
  direction: 'asc' | 'desc';
}

export interface ActivityLogsData {
  logs: ActivityLogDto[];
  meta: ActivityLogMeta;
  filters_applied: ActivityLogAppliedFilters;
}

export interface ActivityLogsResponse {
  success: boolean;
  message: string;
  data: ActivityLogsData;
}

export interface ActivityLogsQueryParams {
  period: string;
  date_from?: string;
  date_to?: string;
  per_page: number;
  page: number;
  search?: string;
  action_type?: string;
  module_accessed?: string;
  sort?: string;
  direction?: 'asc' | 'desc';
}

export interface ActivityLogsExportParams {
  period: string;
  search: string;
  per_page: number;
  date_from?: string;
  date_to?: string;
  action_type?: string;
  module_accessed?: string;
}

export interface ActivityLogRow {
  id: number;
  logId: number;
  timestamp: string;
  corporateName: string;
  userName: string;
  actionType: string;
  searchKeyword: string;
  resultFound: string;
  moduleAccessed: string;
  ipAddress: string;
  remarks: string;
  viewUrl: string;
}

export interface ActivityLogBreadcrumbDto {
  parent: string;
  current: string;
}

export interface ActivityLogDetailsFieldsDto {
  log_id: number;
  timestamp: string;
  corporate_name: string;
  user_name: string;
  action_type: string;
  search_keyword: string;
  result_found: string;
  module_accessed: string;
  ip_address: string;
  remarks: string;
}

export interface ActivityLogSessionPlaybackStepDto {
  step: string;
  description: string;
  time: string;
}

export interface ActivityLogScreenshotDto {
  available: boolean;
  url: string | null;
}

export interface ActivityLogChatDto {
  available: boolean;
  url: string | null;
}

export interface ActivityLogDetailsDto {
  id: number;
  breadcrumb: ActivityLogBreadcrumbDto;
  title: string;
  details: ActivityLogDetailsFieldsDto;
  session_playback: ActivityLogSessionPlaybackStepDto[];
  screenshot: ActivityLogScreenshotDto;
  chat: ActivityLogChatDto;
}

export interface ActivityLogDetailsResponse {
  success: boolean;
  message: string;
  data: ActivityLogDetailsDto;
}

export interface ActivityLogDetailsView {
  id: number;
  title: string;
  breadcrumbParent: string;
  breadcrumbCurrent: string;
  logId: number;
  timestamp: string;
  corporateName: string;
  userName: string;
  actionType: string;
  searchKeyword: string;
  resultFound: string;
  moduleAccessed: string;
  ipAddress: string;
  remarks: string;
  sessionPlayback: ActivityLogSessionPlaybackStepDto[];
  screenshotAvailable: boolean;
  screenshotUrl: string | null;
  chatAvailable: boolean;
  chatUrl: string | null;
}
