// Anonymous usage count for the beta: once a day the app says "opened" with only the kind of
// device (android / web on iphone, android or pc) and whether it is the first open ever.
// No name, no health data and no id leave the phone. The iPhone App Store build sends nothing.
import { Platform } from 'react-native';
import { getItem, setItem } from './storage';

const SITE = 'https://girlycare.vorqia.net';

function kind(): string {
  if (Platform.OS !== 'web') return Platform.OS;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const dev = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document) ? 'iphone' : /Android/i.test(ua) ? 'android' : 'pc';
  const home = (typeof matchMedia !== 'undefined' && matchMedia('(display-mode: standalone)').matches) || (navigator as { standalone?: boolean }).standalone === true;
  return (home ? 'home-' : 'web-') + dev;
}

export async function pingOpen(): Promise<void> {
  if (Platform.OS === 'ios') return;
  if (Platform.OS === 'web' && typeof location !== 'undefined' && location.hostname !== 'girlycare.vorqia.net') return;
  try {
    const today = new Date().toISOString().slice(0, 10);
    const last = await getItem('pingDay');
    if (last === today) return;
    const r = await fetch((Platform.OS === 'web' ? '' : SITE) + '/api/ev', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ e: 'open', first: last == null, p: kind() }),
    });
    if (r.ok) await setItem('pingDay', today);
  } catch {
    // no internet: try again next time
  }
}
