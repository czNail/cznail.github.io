const shortCopy = new Map([
  ['pg-playground','在线 SQL 与执行计划'],
  ['pg-internals-explorer','PostgreSQL 内核交互演示'],
  ['pg-handbook','数据库工程工作台'],
  ['totp','本地动态验证码'],
]);
const nonUtilities = new Set(['engineering-notes','my-blog','cznail.github.io']);
/** @param {import('./catalog.mjs').Tool[]} tools @param {Set<string>} gameRepositories */
export function menuTools(tools, gameRepositories = new Set()) {
  return tools.filter(tool=>!nonUtilities.has(tool.repository.toLowerCase()) && !gameRepositories.has(tool.repository.toLowerCase())).map(tool=>{
    const subtitle=tool.subtitle?.trim() || '';
    const features=tool.features.slice(0,2).join(' · ');
    const description=shortCopy.get(tool.repository.toLowerCase()) || (subtitle && subtitle.length<=34 ? subtitle : features && features.length<=34 ? features : '在线使用');
    return {...tool,description};
  });
}
