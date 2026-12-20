import { Redirect } from 'expo-router';
import { useRef, useState } from 'react';
import { Notice } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { useStored } from '../../lib/store';
import { Chat } from '../../coach/Chat';
import { buddyReply, type Buddy, type ChatMsg } from '../../coach/social';
import { CK } from '../../coach/store';
import { CoachPage } from '../../coach/ui';

/** Chat with her buddy: share meals (photos) and cheer each other on. */
export default function BuddyChat() {
  const { t, lang } = useI18n();
  const [buddy, , loaded] = useStored<Buddy | null>(CK.buddy, null);
  const [msgs, setMsgs] = useStored<ChatMsg[]>(CK.buddyChat, []);
  const [typing, setTyping] = useState(false);
  const replies = useRef(0);
  if (!loaded) return null;
  if (!buddy) return <Redirect href="/coach/buddy" />;

  const add = (m: Omit<ChatMsg, 'id' | 't'>) => {
    setMsgs(old => [...old, { ...m, id: String(Date.now()) + Math.random(), t: Date.now() }].slice(-200));
    // demo buddy answers after a moment
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs(old => [...old, { id: String(Date.now()) + 'b', from: 'buddy' as const, text: buddyReply(old.length + replies.current++, lang), t: Date.now() }].slice(-200));
    }, 1400);
  };

  return (
    <CoachPage title={buddy.name} back="/coach/buddy" scroll={false}>
      <Chat
        avatar="👭"
        typing={typing}
        header={<Notice tone="note" title={t('محادثة تجريبية', 'Demo chat')} body={t('ردود رفيقتج هنا تجريبية لحد ما نربط التطبيق بسيرفر.', 'Your buddy’s replies here are simulated until the app is connected to a server.')} />}
        bubbles={msgs.map(m => ({ id: m.id, me: m.from === 'me', text: m.text, photo: m.photo }))}
        onSend={text => add({ from: 'me', text })}
        onPhoto={({ uri: photo }) => add({ from: 'me', photo, text: t('هاي وجبتي 😋', 'Here’s my meal 😋') })}
        quick={[
          [t('خلصت تماريني 💪', 'Workout done 💪'), () => add({ from: 'me', text: t('خلصت تماريني اليوم 💪', 'Finished my workout today 💪') })],
          [t('يلا نمشي! 👟', 'Let’s walk! 👟'), () => add({ from: 'me', text: t('يلا نتحدى بالخطوات اليوم! 👟', 'Step challenge today! 👟') })],
          [t('شربتي مي؟ 💧', 'Had water? 💧'), () => add({ from: 'me', text: t('شربتي مي؟ 💧', 'Had your water? 💧') })],
        ]}
      />
    </CoachPage>
  );
}
