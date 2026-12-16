import { hasLocale } from 'next-intl';
import { handlers } from '@/auth';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { resolveAllowedAuthRedirect } from '@/lib/auth/cross-domain-auth';
import { stripLocalePrefix } from '@/lib/auth/protected-routes';

export const { POST } = handlers;

export async function GET(request: Request): Promise<Response> {
  const response = await handlers.GET(request);
  if (response.status < 400 || !request.headers.get('accept')?.includes('text/html')) return response;

  const url = new URL(request.url);
  if (url.pathname !== '/api/auth/signin/discord') return response;

  const requestedLocale = url.searchParams.get('locale');
  const locale = hasLocale(routing.locales, requestedLocale) ? requestedLocale : routing.defaultLocale;
  const signIn = new URL(getPathname({ locale, href: '/sign-in' }), url);
  const destination = new URL(resolveAllowedAuthRedirect(url.searchParams.get('redirectTo')), url);

  signIn.searchParams.set('error', 'provider_unavailable');
  signIn.searchParams.set('redirectTo', stripLocalePrefix(destination.pathname) + destination.search + destination.hash);
  return Response.redirect(signIn, 303);
}
