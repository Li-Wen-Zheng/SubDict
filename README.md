<p align="center">
  <img src="assets/icon.png" alt="SubDict logo" width="96" height="96" />
</p>

<h1 align="center">SubDict · 逐词</h1>

<p align="center">
 一个完全由AI翻译，AI配音的MIT许可的英汉词典，目前会持续更新......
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

## 创作历程

SubDict 最初是我的一个本地阅读器的内置词库；做本地阅读器时，划词查询需要一份本地、离线、可随安装包分发的英汉词典；现成的开源词库要么许可证不合适，要么中文释义质量参差，于是决定基于 Open English WordNet 自己生成：

* **v0.2.0**：约 1 万词，先跑通查词、词形和音标链路
* **v0.3.0**：扩充词条与词形，验证更大的词库在阅读器里的性能
* **v0.4.0**：扩到 9.1 万词，加入 AI 依据英文定义翻译的中文释义
* **v0.4.1**：移除 en_UK 音标（上游 ipacards 为 GPL-3.0）和 wordfreq 词频字段（CC BY-SA 4.0），按 lemma 排序，使词库可以用 MIT 发布

后来这份词库被拆成独立的 SubDict 项目：数据、构建脚本、查询库和测试都在这里维护。

### 目前的不足

* **发音音频覆盖不足**：离线发音词包目前约 4.4 万词，覆盖率约 48%，大量低频词、短语和专名还没有音频；而且音频目前仍在本地阅读器项目的配套词包里，尚未并入 SubDict。
* **中文释义由 AI 翻译**：高频词基本可用，但部分义项可能不够自然，专业术语和熟语也可能不准确，需要人工校对。
* **覆盖范围有限**：词条以 Open English WordNet 为骨架，新词、网络用语、专名和部分短语覆盖不足。
* **没有词频排序**：为了保持 MIT 许可，v0.4.1 移除了 wordfreq 的 `freq_rank`，目前按字母序排列，没有“常用词优先”。
* **缺少例句与搭配**：目前只有词性、中文释义和音标，没有例句、搭配、词源等学习信息。

### 发音音频是怎么来的

发音音频不是真人录音，也不是从商业词典抓取的。当前词包由 **Chatterbox Turbo**（MIT）离线批量合成，统一使用默认音色；生成后裁切静音、统一响度，编码为 **24 kbps / 24 kHz 单声道 Opus**，再按词写入 SQLite，查词时直接读 BLOB。

词表与音标来自 Open English WordNet、ipa-dict 和 CMUdict。当前词包是按 v0.3.0 的 4.4 万词生成的，覆盖约 48%，短语和大量低频词还没有音频，运行时回退到 Edge TTS。音频目前仍在本地阅读器项目的配套词包里，尚未并入 SubDict；并入前会用 v0.4.1 词表重建，并去掉旧版词表里的 wordfreq 词频排序。

## 后续更新

SubDict 会继续更新，不会停在 v0.4.1。下一步计划（尽力而为）：

* 优先补全发音音频覆盖，并逐步把音频并入本仓库
* 继续扩充词条与词形，尤其是高频新词和常用短语
* 在许可证允许的前提下，评估加入例句、搭配或词频数据
* 继续保持 MIT 许可和第三方署名

欢迎通过 Issue 反馈查词问题、释义错误或缺失词条，也欢迎 PR。

## 许可

MIT。第三方数据来源与署名见 [data/ATTRIBUTIONS.md](data/ATTRIBUTIONS.md)。

## 


