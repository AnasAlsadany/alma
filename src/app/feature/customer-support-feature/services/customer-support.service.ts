import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import {
  CustomerSupportEscalationInfo,
  CustomerSupportGeneralInfo,
  CustomerSupportTmcApiResponse,
  CustomerSupportTmcDto,
  mapCustomerSupportTmc,
} from './models/customer-support.model';

@Injectable({
  providedIn: 'root',
})
export class CustomerSupportService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.API_URL}/api/auth/customer-support/tmc`;

  getTmcSupport(): Observable<{
    generalInformation: CustomerSupportGeneralInfo;
    escalation: CustomerSupportEscalationInfo;
  }> {
    return this.http.get<CustomerSupportTmcApiResponse | CustomerSupportTmcDto>(this.apiUrl).pipe(
      map((response) => {
        const dto = this.unwrapResponse(response);
        return mapCustomerSupportTmc(dto);
      }),
    );
  }

  private unwrapResponse(
    response: CustomerSupportTmcApiResponse | CustomerSupportTmcDto | null | undefined,
  ): CustomerSupportTmcDto {
    if (!response || typeof response !== 'object') {
      return {};
    }
    if ('data' in response && response.data && typeof response.data === 'object') {
      return response.data;
    }
    return response as CustomerSupportTmcDto;
  }
}
