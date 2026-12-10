import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, UrlTree } from '@angular/router';

import { AddTravelPolicyStateService } from '../add-travel-policy-state.service';

function hasEditPolicyRouteParam(snapshot: ActivatedRouteSnapshot): boolean {
  let r: ActivatedRouteSnapshot | null = snapshot;
  while (r) {
    if (r.paramMap.has('id')) {
      return true;
    }
    r = r.parent;
  }

  return false;
}

export const flightFirstWizardSectionGuard: CanActivateFn = (routeSnapshot, stateSnapshot) => {
  const wizard = inject(AddTravelPolicyStateService);
  const router = inject(Router);

  const section = routeSnapshot.routeConfig?.path ?? '';
  if (section === '' || section === 'flights') {
    return true;
  }

  if (hasEditPolicyRouteParam(routeSnapshot)) {
    return true;
  }

  if (wizard.policyId() !== null) {
    return true;
  }

  return buildRedirectToWizardFlights(router, stateSnapshot.url);
};

function buildRedirectToWizardFlights(router: Router, fullUrl: string): UrlTree {
  const pathOnlyRaw = fullUrl.replace(/[#?].*$/, '');

  const matcher = /^(.+\/(?:create-travel-policy|create-lta-policy))(?:\/([^/]+))?$/.exec(
    pathOnlyRaw,
  );

  if (!matcher) {
    return router.parseUrl('/corporate/travel-policy');
  }

  const base = matcher[1];
  const redirectTree = router.parseUrl(`${base}/flights`);
  const original = router.parseUrl(fullUrl);
  redirectTree.queryParams = original.queryParams;
  redirectTree.fragment = original.fragment;
  return redirectTree;
}
