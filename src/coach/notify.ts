// Daily local reminders from «مدربي» (breakfast, water, workout, evening check-in). No server needed.
// They are scheduled again every time the coach opens, so each day's line changes.
import * as Notifications from 'expo-notifications';
import { say } from '../lib/gender';
import { Platform } from 'react-native';
import { pickOne, REMINDERS } from './talk';

let handlerSet = false;

export async function scheduleReminders(lang: 'ar' | 'en'): Promise<'on' | 'denied' | 'unsupported'> {
  if (Platform.OS === 'web') return 'unsupported';
  try {
    if (!handlerSet) {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
      });
      handlerSet = true;
    }
    let perm = await Notifications.getPermissionsAsync();
    if (!perm.granted) perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) return 'denied';
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('coach', { name: lang === 'ar' ? 'مدربي' : 'My coach', importance: Notifications.AndroidImportance.DEFAULT });
    }
    await Notifications.cancelAllScheduledNotificationsAsync();
    const seed = Math.floor(Date.now() / 864e5);
    for (const [i, r] of REMINDERS.entries()) {
      await Notifications.scheduleNotificationAsync({
        content: { title: say(r.title, lang), body: say(pickOne(r.lines, seed + i), lang) },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: r.hour, minute: r.minute, channelId: 'coach' },
      });
    }
    return 'on';
  } catch {
    return 'unsupported';
  }
}

export async function stopReminders() {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // nothing scheduled
  }
}

/** a notification right now (a friend passed 5,000 steps, the standings); on the web the screen shows a banner instead */
export async function notifyNow(title: string, body: string) {
  if (Platform.OS === 'web') return;
  try {
    const perm = await Notifications.getPermissionsAsync();
    if (!perm.granted) return;
    await Notifications.scheduleNotificationAsync({ content: { title, body }, trigger: null });
  } catch {
    // notifications are a nice-to-have
  }
}
