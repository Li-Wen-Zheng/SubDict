import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import {
  extractWordToken,
  groupDictSenses,
  lookupInDict,
  normalizeDictQuery,
  tokenizeSubtitleText,
  type CompactDictData,
  type CompactDictEntryTuple,
} from '../src/dict';

const SAMPLE_DICT: CompactDictData = {
  v: 'v0.4.1',
  e: {
    run: ['ˈrʌn', [['v', '跑；运行'], ['n', '奔跑']]],
    stare: ['ˈstɛr', [['v', '凝视；盯着看']]],
    star: ['ˈstɑr', [['n', '星星']]],
    will: ['ˈwɪl', [['aux', '将要；会']]],
    happy: ['ˈhæpi', [['a', '快乐的；幸福的']]],
    'ice cream': ['ˈaɪs ˈkrim', [['n', '冰淇淋']]],
    ['constructor']: ['', [['n', '构造器']]] as CompactDictEntryTuple,
  },
  f: {
    running: 'run',
    ran: 'run',
    stared: 'star',
  },
};

describe('dict', () => {
  it('normalizes curly apostrophes, hyphens, and punctuation', () => {
    expect(normalizeDictQuery('  “Don’t!” ')).toBe("don't");
    expect(normalizeDictQuery('well\u2013known.')).toBe('well-known');
    expect(normalizeDictQuery('...')).toBe('');
  });

  it('looks up direct entries, inflected forms, and -e disambiguation', () => {
    const direct = lookupInDict(SAMPLE_DICT, 'Run!');
    expect(direct.found).toBe(true);
    expect(direct.entry?.lemma).toBe('run');
    expect(direct.entry?.phoneticUs).toBe('ˈrʌn');

    const inflected = lookupInDict(SAMPLE_DICT, 'running');
    expect(inflected.found).toBe(true);
    expect(inflected.entry?.lemma).toBe('run');

    // stared -> dict_form points to star (noun only), should disambiguate to stare (verb)
    const stared = lookupInDict(SAMPLE_DICT, 'stared');
    expect(stared.found).toBe(true);
    expect(stared.entry?.lemma).toBe('stare');
  });

  it('falls back to rules for contractions, adverbs, and hyphenated words', () => {
    expect(lookupInDict(SAMPLE_DICT, "won't").entry?.lemma).toBe('will');
    expect(lookupInDict(SAMPLE_DICT, 'happily').entry?.lemma).toBe('happy');
    expect(lookupInDict(SAMPLE_DICT, 'ice-cream').entry?.lemma).toBe('ice cream');
  });

  it('handles prototype-key words safely and reports missing words', () => {
    expect(lookupInDict(SAMPLE_DICT, 'constructor').entry?.lemma).toBe('constructor');
    expect(lookupInDict(SAMPLE_DICT, 'toString').found).toBe(false);
    expect(lookupInDict(SAMPLE_DICT, '中文').message).toBe('没有要查的词');
    expect(lookupInDict(SAMPLE_DICT, 'a中文b').message).toBe('只收英文词条');
  });

  it('groups senses by POS label', () => {
    const groups = groupDictSenses([
      { pos: 'n', cn: '书' },
      { pos: 'v', cn: '预订' },
      { pos: 'n', cn: '账簿' },
    ]);
    expect(groups).toEqual([
      { label: '名', senses: [{ pos: 'n', cn: '书' }, { pos: 'n', cn: '账簿' }] },
      { label: '动', senses: [{ pos: 'v', cn: '预订' }] },
    ]);
  });

  it('tokenizes subtitle text and CueWord tokens cleanly', () => {
    expect(tokenizeSubtitleText("Wait, don't look back!")).toEqual([
      { text: 'Wait', word: 'Wait' },
      { text: ', ' },
      { text: "don't", word: "don't" },
      { text: ' ' },
      { text: 'look', word: 'look' },
      { text: ' ' },
      { text: 'back', word: 'back' },
      { text: '!' },
    ]);
    expect(extractWordToken('"hello,"')).toEqual({
      prefix: '"',
      word: 'hello',
      suffix: ',"',
    });
    expect(extractWordToken('---')).toBeNull();
  });

  it('loads and queries the bundled SubDict dict_v0.4.1.json.gz asset', () => {
    const assetPath = resolve(process.cwd(), 'dist/dict_v0.4.1.json.gz');
    expect(existsSync(assetPath)).toBe(true);
    const data = JSON.parse(gunzipSync(readFileSync(assetPath)).toString('utf8')) as CompactDictData;
    expect(data.v).toBe('v0.4.1');
    expect(Object.keys(data.e).length).toBeGreaterThan(90000);

    const res1 = lookupInDict(data, 'serendipity');
    expect(res1.found).toBe(true);
    expect(res1.entry?.senses.length).toBeGreaterThan(0);

    const res2 = lookupInDict(data, 'mitigating');
    expect(res2.found).toBe(true);
    expect(res2.entry?.lemma).toBe('mitigate');

    const res3 = lookupInDict(data, 'went');
    expect(res3.found).toBe(true);
    expect(res3.entry?.lemma).toBe('go');

    const res4 = lookupInDict(data, 'stared');
    expect(res4.found).toBe(true);
    expect(res4.entry?.lemma).toBe('stare');

    const res5 = lookupInDict(data, "won't");
    expect(res5.found).toBe(true);
    expect(res5.entry?.lemma).toBe('will');
  });
});
