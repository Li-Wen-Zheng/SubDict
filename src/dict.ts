export interface DictSense {
  pos: string;
  cn: string;
}

export interface DictEntry {
  lemma: string;
  phoneticUs: string | null;
  senses: DictSense[];
  dictVersion: string;
}

export interface DictLookupResult {
  available: boolean;
  found: boolean;
  query: string;
  entry?: DictEntry;
  message?: string;
}

export interface DictSenseGroup {
  label: string;
  senses: DictSense[];
}

/** 词库紧凑格式：[phonetic_us, [[pos, cn], ...]] */
export type CompactDictEntryTuple = [string, Array<[string, string]>];

export interface CompactDictData {
  v: string;
  e: Record<string, CompactDictEntryTuple>;
  f: Record<string, string>;
}

export interface SubtitleWordSegment {
  text: string;
  word?: string;
}

const POS_LABEL: Record<string, string> = {
  n: '名',
  v: '动',
  a: '形',
  adj: '形',
  r: '副',
  adv: '副',
  art: '冠',
  prep: '介',
  pron: '代',
  conj: '连',
  det: '限',
  aux: '助',
  num: '数',
};

const IRREGULAR_FALLBACK: Record<string, string> = {
  women: 'woman',
  cannot: 'can',
  "won't": 'will',
  "shan't": 'shall',
  "can't": 'can',
  "don't": 'do',
  "doesn't": 'do',
  "didn't": 'do',
  "isn't": 'be',
  "aren't": 'be',
  "wasn't": 'be',
  "weren't": 'be',
  "haven't": 'have',
  "hasn't": 'have',
  "hadn't": 'have',
  "wouldn't": 'would',
  "couldn't": 'could',
  "shouldn't": 'should',
  "mustn't": 'must',
  "mightn't": 'might',
  "needn't": 'need',
  "let's": 'let',
};

const SHORT_CVC_STEM = /^[bcdfghjklmnpqrstvwxyz]+[aeiou][bdgklmnprt]$/;

function hasOwn<T extends object>(obj: T, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function stripControlChars(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code <= 0x1f || (code >= 0x7f && code <= 0x9f)) {
      out += ' ';
    } else {
      out += input[i];
    }
  }
  return out;
}

/** 查询前清理：统一弯撇号/连字符、小写、去掉首尾非英文数字标点。 */
export function normalizeDictQuery(raw: string): string {
  return stripControlChars(raw ?? '')
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .replace(/[\u2010-\u2013]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
}

/** 规则变形回退：词形表未覆盖的常见屈折、所有格、连字符、-ly 副词。 */
export function ruleDictCandidates(word: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const push = (candidate: string): void => {
    if (candidate.length > 0 && candidate !== word && !seen.has(candidate)) {
      seen.add(candidate);
      out.push(candidate);
    }
  };

  const irregular = hasOwn(IRREGULAR_FALLBACK, word) ? IRREGULAR_FALLBACK[word] : undefined;
  if (irregular) push(irregular);

  if (word.endsWith("'s")) push(word.slice(0, -2));
  const contraction = word.match(/^(.+)'(?:m|re|ve|ll|d)$/);
  if (contraction?.[1]) push(contraction[1]);

  if (word.includes('-')) {
    push(word.replace(/-/g, ' '));
    push(word.replace(/-/g, ''));
  }

  const dbl = word.match(/^(.*?)([bdgklmnprt])\2(ed|ing|er|est)$/);
  if (dbl && dbl[1] && dbl[2] && dbl[1].length + 1 > 1) {
    push(dbl[1] + dbl[2]);
  }

  if (word.endsWith('ies') && word.length > 4) push(`${word.slice(0, -3)}y`);
  if (word.endsWith('ves') && word.length > 4) {
    push(`${word.slice(0, -3)}f`);
    push(`${word.slice(0, -3)}fe`);
  }
  if (word.endsWith('es') && word.length > 3) {
    const stem = word.slice(0, -2);
    if (/(?:s|x|z|ch|sh|o)$/.test(stem)) {
      push(stem);
      push(word.slice(0, -1));
    } else {
      push(word.slice(0, -1));
      push(stem);
    }
  }
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 2) push(word.slice(0, -1));
  if (word.endsWith('ied') && word.length > 4) push(`${word.slice(0, -3)}y`);
  if (word.endsWith('cked') && word.length > 5) push(word.slice(0, -3));
  if (word.endsWith('cking') && word.length > 6) push(word.slice(0, -4));
  if (word.endsWith('ed') && word.length > 3) {
    const stem = word.slice(0, -2);
    if (SHORT_CVC_STEM.test(stem)) {
      push(word.slice(0, -1));
      push(stem);
    } else {
      push(stem);
      push(word.slice(0, -1));
    }
  }
  if (word.endsWith('ing') && word.length > 4) {
    const stem = word.slice(0, -3);
    if (SHORT_CVC_STEM.test(stem)) {
      push(`${stem}e`);
      push(stem);
    } else {
      push(stem);
      push(`${stem}e`);
    }
  }
  if (word.endsWith('er') && word.length > 3) {
    const stem = word.slice(0, -2);
    if (SHORT_CVC_STEM.test(stem)) {
      push(word.slice(0, -1));
      push(stem);
    } else {
      push(stem);
      push(word.slice(0, -1));
    }
  }
  if (word.endsWith('est') && word.length > 4) {
    const stem = word.slice(0, -3);
    if (SHORT_CVC_STEM.test(stem)) {
      push(word.slice(0, -2));
      push(stem);
    } else {
      push(stem);
      push(word.slice(0, -2));
    }
  }

  if (word.endsWith('ily') && word.length > 4) push(`${word.slice(0, -3)}y`);
  if (word.endsWith('bly') && word.length > 4) push(`${word.slice(0, -2)}e`);
  if (word.endsWith('ly') && word.length > 4) {
    push(word.slice(0, -2));
    push(`${word.slice(0, -2)}e`);
  }
  if (word.endsWith('ically') && word.length > 7) push(word.slice(0, -4));

  return out;
}

function tupleToEntry(
  lemma: string,
  tuple: CompactDictEntryTuple,
  version: string,
): DictEntry {
  return {
    lemma,
    phoneticUs: tuple[0] || null,
    senses: tuple[1].map(([pos, cn]) => ({ pos, cn })),
    dictVersion: version,
  };
}

function getEntry(data: CompactDictData, lemma: string): DictEntry | undefined {
  if (!hasOwn(data.e, lemma)) return undefined;
  const tuple = data.e[lemma];
  return tuple ? tupleToEntry(lemma, tuple, data.v) : undefined;
}

function getFormLemma(data: CompactDictData, form: string): string | undefined {
  if (!hasOwn(data.f, form)) return undefined;
  return data.f[form];
}

function hasVerbSense(entry: DictEntry): boolean {
  return entry.senses.some((s) => s.pos === 'v');
}

function resolveFormEntry(
  data: CompactDictData,
  query: string,
  fromForm: string,
): DictEntry | undefined {
  const entry = getEntry(data, fromForm);
  if (!entry) return undefined;
  const eCandidate = query.endsWith('ed')
    ? query.slice(0, -1)
    : query.endsWith('ing')
      ? `${query.slice(0, -3)}e`
      : null;
  if (eCandidate && eCandidate === `${fromForm}e`) {
    const eEntry = getEntry(data, eCandidate);
    if (eEntry && (!hasVerbSense(entry) || (SHORT_CVC_STEM.test(fromForm) && hasVerbSense(eEntry)))) {
      return eEntry;
    }
  }
  return entry;
}

export function lookupInDict(data: CompactDictData, raw: string): DictLookupResult {
  const query = normalizeDictQuery(raw);
  if (!query) {
    return { available: true, found: false, query, message: '没有要查的词' };
  }

  const direct = getEntry(data, query);
  if (direct) return { available: true, found: true, query, entry: direct };

  const fromForm = getFormLemma(data, query);
  if (fromForm) {
    const resolved = resolveFormEntry(data, query, fromForm);
    if (resolved) return { available: true, found: true, query, entry: resolved };
  }

  for (const candidate of ruleDictCandidates(query)) {
    const entry = getEntry(data, candidate);
    if (entry) return { available: true, found: true, query, entry };
    const lemma = getFormLemma(data, candidate);
    if (lemma) {
      const viaForm = resolveFormEntry(data, candidate, lemma);
      if (viaForm) return { available: true, found: true, query, entry: viaForm };
    }
  }

  return {
    available: true,
    found: false,
    query,
    message: /[^a-z0-9'\- ]/.test(query) ? '只收英文词条' : '词库未收录',
  };
}

/** 按词性合并义项组，保留第一次出现的词性顺序。 */
export function groupDictSenses(senses: readonly DictSense[]): DictSenseGroup[] {
  const groups: DictSenseGroup[] = [];
  const byLabel = new Map<string, DictSenseGroup>();
  for (const sense of senses) {
    const rawPos = sense.pos.trim();
    const label = POS_LABEL[rawPos] ?? (rawPos || '释');
    let group = byLabel.get(label);
    if (!group) {
      group = { label, senses: [] };
      byLabel.set(label, group);
      groups.push(group);
    }
    group.senses.push(sense);
  }
  return groups;
}

const SUBTITLE_WORD_RE = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g;

/** 把字幕文本拆成普通片段与可悬停查词的英文单词片段，保留所有空格与标点。 */
export function tokenizeSubtitleText(text: string): SubtitleWordSegment[] {
  if (!text) return [];
  const segments: SubtitleWordSegment[] = [];
  let cursor = 0;
  SUBTITLE_WORD_RE.lastIndex = 0;
  let match: RegExpExecArray | null = SUBTITLE_WORD_RE.exec(text);
  while (match !== null) {
    const index = match.index;
    const token = match[0];
    if (index > cursor) {
      segments.push({ text: text.slice(cursor, index) });
    }
    segments.push({ text: token, word: token });
    cursor = index + token.length;
    match = SUBTITLE_WORD_RE.exec(text);
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }
  return segments;
}

const WORD_TOKEN_CAPTURE_RE = /^([^A-Za-z]*)([A-Za-z]+(?:['’-][A-Za-z]+)*)([^A-Za-z]*)$/;

/** 从 CueWord 文本中拆出前缀标点、英文词与后缀标点。 */
export function extractWordToken(
  wordText: string,
): { prefix: string; word: string; suffix: string } | null {
  const match = WORD_TOKEN_CAPTURE_RE.exec(wordText);
  if (!match || !match[2]) return null;
  return {
    prefix: match[1] ?? '',
    word: match[2],
    suffix: match[3] ?? '',
  };
}
