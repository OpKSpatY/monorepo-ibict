import { InjectionToken } from '@angular/core';
import { environment } from '../../../environments/environment';

export const URL_BASE_DA_API = new InjectionToken<string>('URL_BASE_DA_API', {
  providedIn: 'root',
  factory: () => environment.urlBaseDaApi,
});
