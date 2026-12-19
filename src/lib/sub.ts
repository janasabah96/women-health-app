import { Platform } from 'react-native';
import { DATA, useStored } from './store';

/**
 * Payments are only on the website (WAYL): Apple and Google ask digital subscriptions to go through their own stores,
 * so the phone apps stay free and show no price or outside payment.
 */
export const PAID = Platform.OS === 'web';

export type Sub = { plan: string; since: string; ref?: string };
const YEAR = 365 * 864e5;

/** a paid year counts from the day WAYL marked it complete */
export const subActive = (s: Sub | null) => !!s && (s.plan === 'free' || (!!s.since && Date.now() - Date.parse(s.since) < YEAR));

/** her subscription while it is still valid; on the phone apps everything is open, so it always reads as open */
export function useSub(): Sub | null {
  const [sub] = useStored<Sub | null>(DATA.sub, null);
  if (!PAID) return { plan: 'free', since: '' };
  return subActive(sub) ? sub : null;
}
