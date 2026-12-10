import { CanActivateFn } from '@angular/router';

export const langGuard: CanActivateFn = (route, state) => {
  return true;
};
