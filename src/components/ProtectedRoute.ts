import type { AppRoute } from '../types'

interface ProtectedRouteParams {
  route: AppRoute
  isAuthenticated: boolean
  protectedRoutes: AppRoute[]
  redirectTo?: AppRoute
}

// Wrapper helper for protected-route resolution in this non-framework router.
export function ProtectedRoute({
  route,
  isAuthenticated,
  protectedRoutes,
  redirectTo = '/login',
}: ProtectedRouteParams): AppRoute {
  if (protectedRoutes.includes(route) && !isAuthenticated) {
    return redirectTo
  }

  return route
}
