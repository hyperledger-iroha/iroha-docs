// Use VitePress locale keys. File names, HTTP status codes and durations are
// protocol details and remain the same in every locale.
const messages: Record<string, [string, string, string]> = {
  root: ['Unable to load', 'Unsupported format', 'Request timed out'],
  es: ['No se pudo cargar', 'Formato no admitido', 'Se agotó el tiempo de espera'],
  pt: ['Não foi possível carregar', 'Formato não suportado', 'Tempo de espera esgotado'],
  fr: ['Échec du chargement', 'Format non pris en charge', 'Délai d’attente dépassé'],
  ru: ['Не удалось загрузить', 'Неподдерживаемый формат', 'Время ожидания истекло'],
  ar: ['تعذر التحميل', 'تنسيق غير مدعوم', 'انتهت مهلة الطلب'],
  ur: ['لوڈ نہیں ہو سکا', 'غیر معاون فارمیٹ', 'درخواست کا وقت ختم ہو گیا'],
  ja: ['読み込みに失敗しました', '未対応の形式です', 'リクエストがタイムアウトしました'],
  he: ['הטעינה נכשלה', 'התבנית אינה נתמכת', 'תם הזמן המוקצב לבקשה'],
  my: ['ရယူ၍ မရပါ', 'ဖိုင်ပုံစံကို မပံ့ပိုးပါ', 'တောင်းဆိုမှု အချိန်ကုန်သွားသည်'],
  ka: ['ჩატვირთვა ვერ მოხერხდა', 'მიუღებელი ფორმატი', 'მოთხოვნის დრო ამოიწურა'],
  hy: ['Չհաջողվեց բեռնել', 'Չաջակցվող ձևաչափ', 'Հարցման սպասման ժամանակը սպառվեց'],
  az: ['Yükləmək mümkün olmadı', 'Dəstəklənməyən format', 'Sorğunun vaxtı bitdi'],
  kk: ['Жүктеу мүмкін болмады', 'Қолдау көрсетілмейтін пішім', 'Сұраудың күту уақыты аяқталды'],
  ba: ['Йөкләп булманы', 'Хупланмаған формат', 'Һорауҙы көтөү ваҡыты үтте'],
  am: ['መጫን አልተቻለም', 'የማይደገፍ ቅርጸት', 'የጥያቄው የጥበቃ ጊዜ አልቋል'],
  dz: ['མངོན་གསལ་འབད་མ་ཚུགས།', 'རྒྱབ་སྐྱོར་མེད་པའི་རྣམ་གཞག།', 'ཞུ་བའི་དུས་ཚོད་རྫོགས་སོང་།'],
  uz: ['Yuklab bo‘lmadi', 'Qo‘llab-quvvatlanmaydigan format', 'So‘rovni kutish vaqti tugadi'],
  mn: ['Ачаалж чадсангүй', 'Дэмжигдээгүй формат', 'Хүсэлтийн хугацаа дууслаа'],
  'zh-hant': ['載入失敗', '不支援的格式', '請求逾時'],
  'zh-hans': ['加载失败', '不支持的格式', '请求超时'],
}

type Failure = { status: number } | { timeoutMs: number } | 'format'

export class RequestFailure extends Error {
  constructor(readonly detail: Failure) {
    super('Documentation request failed')
  }
}

export function requestError(locale: string, resource: string, cause: unknown): string {
  const [failed, format, timeout] = Object.hasOwn(messages, locale) ? messages[locale] : messages.root
  const detail = cause instanceof RequestFailure ? cause.detail : undefined
  // Isolate technical values so the order survives in right-to-left text.
  const name = '\u2066' + resource + '\u2069'
  if (detail === 'format' || cause instanceof SyntaxError) return format + ' · ' + name
  if (detail && 'timeoutMs' in detail) {
    return timeout + ' · ' + name + ' · \u2066' + detail.timeoutMs / 1000 + ' s\u2069'
  }
  return failed + ' · ' + name + (detail ? ' · \u2066HTTP ' + detail.status + '\u2069' : '')
}
