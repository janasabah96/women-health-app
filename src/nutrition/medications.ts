// Medication timing notes from the free text in «أدويتكِ الحالية».
// Only food-and-timing facts from the medicine's leaflet; never a dose, never "stop" or "change".

export type MedId = 'levothyroxine' | 'antithyroid' | 'iron' | 'calcium' | 'antacid' | 'insulin' | 'metformin' | 'nifedipine' | 'bpOther' | 'aspirin' | 'vitamins';

interface MedRule { id: MedId; match: RegExp; notes: string[] }

// order matters: antithyroid before the general "غدة" word
const MEDS: MedRule[] = [
  { id: 'antithyroid', match: /كاربيماز|carbimaz|ميثيماز|methimaz|بروبيل|propyl|\bptu\b/i,
    notes: ['دواء فرط الغدة: بلا مكمّلات يود أو أعشاب بحرية بدون الطبيبة، وتحاليل الغدة بموعدها.'] },
  { id: 'levothyroxine', match: /ليفو|levo|يوثيروكس|euthyrox|ثيروكس|thyrox|ثايرو|eltroxin|التروكسين|حب(ة|ه)? الغد(ة|ه)|دواء الغد(ة|ه)/i,
    notes: ['حبة الغدة على معدة فارغة ويا ماي، والفطور بعدها بـ30–60 دقيقة.'] },
  { id: 'iron', match: /حديد|iron|فيرو|ferro|فيروجلوبين|feroglobin|فيفول/i,
    notes: ['الحديد ويا شي بيه فيتامين C، وبعيد عن الشاي والقهوة والحليب بساعتين تقريباً.'] },
  { id: 'calcium', match: /كالسيوم|calcium|كالسي/i,
    notes: ['الكالسيوم بوقت غير وقت الحديد.'] },
  { id: 'antacid', match: /حموض(ة|ه)|غافيسكون|gaviscon|antacid|ريني|rennie|مالوكس|maalox/i,
    notes: ['دواء الحموضة بعيد عن الحديد بساعتين تقريباً.'] },
  { id: 'insulin', match: /انسولين|أنسولين|insulin|نوفورابيد|novorapid|لانتوس|lantus|ليفيمير|levemir/i,
    notes: ['الأنسولين ويا الوجبات بنفس الأوقات كل يوم، ولا تفوتين وجبة بعد الإبرة.', 'خلّي وياكِ سكر سريع للهبوط.', 'الجرعة تغيّرها الطبيبة فقط حسب القراءات.'] },
  { id: 'metformin', match: /ميتفورمين|metformin|جلوكوفاج|glucophage|غلوكوفاج/i,
    notes: ['الميتفورمين ويا الأكل أو بعده حتى يقل ألم المعدة.'] },
  { id: 'nifedipine', match: /نيفيديبين|nifedipine|أدالات|ادالات|adalat/i,
    notes: ['ويا النيفيديبين: بلا جريب فروت ولا عصيره.'] },
  { id: 'bpOther', match: /لابيتالول|labetalol|ميثيل ?دوبا|methyl ?dopa|ألدوميت|الدوميت|aldomet|دواء الضغط|حب(ة|ه)? الضغط/i,
    notes: ['دواء الضغط بنفس الوقت كل يوم، وقللي المالح والمصنّع.'] },
  { id: 'aspirin', match: /أسبرين|اسبرين|aspirin|أسبوسيد|aspocid/i,
    notes: ['الأسبرين بالوقت اللي حددته الطبيبة، وويا الأكل إذا يتعب معدتكِ.'] },
  { id: 'vitamins', match: /فوليك|folic|فيتامين|vitamin|pregnacare|بريجناكير|elevit|إليفيت|اليفيت|أوميغا|omega/i,
    notes: ['الفيتامينات بنفس الوقت كل يوم.'] },
];

// food-and-drug pairs that need a gap; added only when both are present
const PAIRS: { a: MedId; b: MedId[]; note: string }[] = [
  { a: 'levothyroxine', b: ['iron', 'calcium', 'antacid', 'vitamins'], note: 'حبة الغدة بعيدة 4 ساعات عن الحديد أو الكالسيوم أو الفيتامينات أو دواء الحموضة.' },
  { a: 'iron', b: ['calcium'], note: 'الحديد والكالسيوم مو سوية: واحد الصبح وواحد العصر مثلاً.' },
];

export interface MedAlerts {
  found: MedId[];
  unknown: string[]; // parts of the text we did not recognise
  notes: string[];
  followUp: string; // always shown
}

export function medicationAlerts(text = ''): MedAlerts {
  const parts = text.split(/[،,؛;\n+]+| و(?=\S)| و /).map(s => s.trim()).filter(Boolean);
  const found: MedId[] = [];
  const unknown: string[] = [];
  for (const part of parts) {
    const hits = MEDS.filter(m => m.match.test(part));
    // "حبة الغدة" + a known antithyroid name: keep the specific one only
    const ids = hits.some(h => h.id === 'antithyroid') ? hits.filter(h => h.id !== 'levothyroxine') : hits;
    if (!ids.length) unknown.push(part);
    for (const h of ids) if (!found.includes(h.id)) found.push(h.id);
  }
  const notes = MEDS.filter(m => found.includes(m.id)).flatMap(m => m.notes);
  for (const p of PAIRS) if (found.includes(p.a) && p.b.some(b => found.includes(b))) notes.push(p.note);
  if (unknown.length) notes.push('ما تعرّفنا على: ' + unknown.join('، ') + '. اسألي الصيدلانية إذا يتأثر بالأكل أو يحتاج وقت معيّن.');
  return {
    found, unknown, notes,
    followUp: 'ما نغيّر أي دواء أو جرعة أو وقت؛ أي تغيير بالأكل أو الدواء يكون ويا طبيبتكِ أو أخصائية التغذية.',
  };
}
