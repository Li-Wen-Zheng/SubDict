# 词库数据来源与许可

`dict_v0.4.1.db` 是词库原始快照；`dict_v0.4.1.json.gz` 由 `scripts/build-dict.mjs` 从该 db 生成。

义项骨架与英文定义来自 Open English WordNet，中文释义由 AI 依据英文定义翻译而成，未使用任何商业词典内容。v0.4.1 起不再包含英式音标：en_UK 上游为 ipacards（GPL-3.0），商用分发前移除；同时移除了 wordfreq 的 `freq_rank` 字段，词库按 lemma 排序。

## 许可

词库数据（`dict_v0.4.1.db` 与 `dict_v0.4.1.json.gz`）采用 **MIT License** 发布，其中第三方数据的署名与原始许可证如下：

| 数据 | 用途 | 许可 | 出处 |
|---|---|---|---|
| Open English WordNet 2025 | 义项骨架、英文定义、同义词、词形变化表 | CC BY 4.0 | https://en-word.net/ |
| Princeton WordNet 3.1 | OEWN 的语义骨架来源 | WordNet License | https://wordnet.princeton.edu/ |
| ipa-dict | 美式音标（v0.4.1 起只用 en_US） | MIT / ISC | https://github.com/open-dict-data/ipa-dict |
| CMU Pronouncing Dictionary | 美式音标（ARPAbet 转 IPA） | BSD-2-Clause | https://github.com/cmusphinx/cmudict |

再分发时请保留上述署名与许可证声明。CC BY 4.0 全文：https://creativecommons.org/licenses/by/4.0/ ；WordNet License：https://wordnet.princeton.edu/license-and-commercial-use 。Unicode 音标字符由系统字体渲染，未嵌入任何字体文件。
