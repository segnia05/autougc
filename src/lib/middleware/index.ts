/**
 * Middleware Exports
 * 
 * Central export point for all authorization middleware
 */

export {
  requireLibraryAccess,
  requireAssetAccess,
  requireWeeklyAllowance,
  isLibraryAccessContext,
  type LibraryAccessContext,
} from './requireLibraryAccess';

export {
  requireTenant,
  isTenantContext,
  hasRole,
  unauthorizedResponse,
  forbiddenResponse,
} from '@/lib/auth/requireTenant';

export {
  getAuthContext,
  type AuthContext,
  TenantAccessError,
} from '@/lib/auth/getAuthContext';
