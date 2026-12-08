import { Platform } from 'react-native';
import { DATA, useStored } from './store';

/**
 * Payments are not on the App Store yet: Apple asks digital subscriptions to go through In-App Purchase,
 * so on iPhone everything is open for now and no price or outside payment is shown.
 */
export const PAID = Platform.OS === 'web'; // phone apps (App Store, Google Play) are free; the yearly plan is only offered on the website

/** her subscription; on iPhone the app is free for now, so it always reads as open */
export function useSub(): { plan: string; since: string } | null {
  const [sub] = useStored<{ plan: string; since: string } | null>(DATA.sub, null);
  return PAID ? sub : { plan: 'free', since: '' };
}
