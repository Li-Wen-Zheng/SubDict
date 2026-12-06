<p align="center">
  <img src="assets/icon.png" alt="SubDict logo" width="96" height="96" />
</p>

<h1 align="center">SubDict · 逐词</h1>

<p align="center">
  SubJump 的逐词英汉词典数据与查询库。
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3b82f6.svg" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/entries-91%2C429-3b82f6.svg" alt="91,429 entries" />
  <img src="https://img.shields.io/badge/forms-218%2C283-3b82f6.svg" alt="218,283 forms" />
</p>

## 这是什么

- 91,429 个英文主词条（lemma）
- 218,283 个词形映射（running → run、went → go）
- 中文释义、词性、美式音标
- 紧凑 JSON 格式，查询库无运行时依赖

## 快速开始

需要 Node ≥ 22。

```powershell
npm install
npm run test
npm run dict:build
```

## 使用

```ts
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { lookupInDict } from './src/dict';

const data = JSON.parse(
  gunzipSync(readFileSync('dist/dict_v0.4.1.json.gz')).toString('utf8'),
);

const result = lookupInDict(data, 'went');
// result.entry?.lemma === 'go'
```

## 数据格式

`dist/dict_v0.4.1.json.gz` 解压后：

```json
{
  "v": "v0.4.1",
  "e": {
    "go": ["ɡoʊ", [["v", "去；走"]]]
  },
  "f": {
    "went": "go"
  }
}
```

- `v`：词库版本
- `e`：主词条 → `[美式音标, 义项数组]`
- `f`：词形 → 主词条

## 构建

```powershell
npm run dict:build
```

从 `data/dict_v0.4.1.db` 生成 `dist/dict_v0.4.1.json.gz`。

## 许可

MIT。第三方数据来源与署名见 [data/ATTRIBUTIONS.md](data/ATTRIBUTIONS.md)。
