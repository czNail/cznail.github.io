// Curate forks with verifiable contributions; a fork alone is not a work.
/** @type {Record<string,{upstream:string,evidence:string,summary:string}>} */
export const contributedForks = {
  'miuread-koreader': {
    upstream: 'https://github.com/miumiupy98-art/miuread-koreader',
    evidence: 'https://github.com/czNail/miuread-koreader/commit/ce400b57b82a648d06e71fab1cba4a65d63cb377',
    summary: '贡献微信读书翻译模式与内部链接修复（#120）。',
  },
};
/** @param {string} name */
export function contributionFor(name) {
  return contributedForks[name.toLowerCase()] || undefined;
}
