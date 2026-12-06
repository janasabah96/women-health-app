export type Lang = { code: string; name: string; greeting: string; cta: string; rtl: boolean };

export const LANGS: Lang[] = [
  { code: 'ar', name: 'العربية', greeting: 'أهلاً بكِ.. رحلتكِ تبدأ هنا', cta: 'متابعة', rtl: true },
  { code: 'en', name: 'English', greeting: 'Welcome.. your journey starts here', cta: 'Continue', rtl: false },
  { code: 'fr', name: 'Français', greeting: 'Bienvenue.. ton voyage commence ici', cta: 'Continuer', rtl: false },
  { code: 'tr', name: 'Türkçe', greeting: 'Hoş geldin.. yolculuğun burada başlıyor', cta: 'Devam', rtl: false },
  { code: 'de', name: 'Deutsch', greeting: 'Willkommen.. deine Reise beginnt hier', cta: 'Weiter', rtl: false },
  { code: 'sv', name: 'Svenska', greeting: 'Välkommen.. din resa börjar här', cta: 'Fortsätt', rtl: false },
  { code: 'hi', name: 'हिन्दी', greeting: 'स्वागत है.. आपकी यात्रा यहीं से शुरू होती है', cta: 'जारी रखें', rtl: false },
  { code: 'es', name: 'Español', greeting: 'Bienvenida.. tu viaje empieza aquí', cta: 'Continuar', rtl: false },
  { code: 'pt', name: 'Português', greeting: 'Bem-vinda.. a sua jornada começa aqui', cta: 'Continuar', rtl: false },
  { code: 'ru', name: 'Русский', greeting: 'Добро пожаловать.. твой путь начинается здесь', cta: 'Продолжить', rtl: false },
  { code: 'zh', name: '中文', greeting: '欢迎你……你的旅程从这里开始', cta: '继续', rtl: false },
  { code: 'ja', name: '日本語', greeting: 'ようこそ…あなたの旅はここから', cta: '続ける', rtl: false },
  { code: 'ko', name: '한국어', greeting: '환영해요.. 당신의 여정이 여기서 시작돼요', cta: '계속', rtl: false },
  { code: 'it', name: 'Italiano', greeting: 'Benvenuta.. il tuo viaggio inizia qui', cta: 'Continua', rtl: false },
  { code: 'fa', name: 'فارسی', greeting: 'خوش آمدی.. سفرت از اینجا شروع می‌شود', cta: 'ادامه', rtl: true },
  { code: 'ur', name: 'اردو', greeting: 'خوش آمدید.. آپ کا سفر یہاں سے شروع ہوتا ہے', cta: 'جاری رکھیں', rtl: true },
  { code: 'ku', name: 'کوردی', greeting: 'بەخێربێیت.. گەشتەکەت لێرەوە دەست پێدەکات', cta: 'بەردەوامبوون', rtl: true },
  { code: 'id', name: 'Bahasa Indonesia', greeting: 'Selamat datang.. perjalananmu dimulai di sini', cta: 'Lanjut', rtl: false },
  { code: 'bn', name: 'বাংলা', greeting: 'স্বাগতম.. তোমার যাত্রা এখানেই শুরু', cta: 'চালিয়ে যান', rtl: false },
  { code: 'nl', name: 'Nederlands', greeting: 'Welkom.. je reis begint hier', cta: 'Doorgaan', rtl: false },
];

export const DOTS = ['#F7C6D0', '#FFD9C2', '#DCD2F1', '#F3E6D8'];

export const findLang = (code: string | null) => LANGS.find(l => l.code === code) ?? LANGS[0];
