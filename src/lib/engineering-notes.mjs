export const noteIds = ['thinking', 'learning', 'design', 'engineering', 'validation'];

/** @param {string} markdown */
export function rewriteNoteLinks(markdown) {
  return markdown.replace(/\]\((thinking|learning|design|engineering|validation)\.md\)/g, '] (#read-$1)'.replace(' ', ''));
}

/** First prose paragraph only: cards are summaries from the original document.
 * @param {string[]} lines
 */
function paragraph(lines) {
  const result = [];
  for (const line of lines) {
    const text = line.trim();
    if (!text) { if (result.length) break; continue; }
    if (/^(?:#|\||[-*] |\d+\. |>|\x60\x60\x60|~~~)/.test(text)) {
      if (result.length) break;
      continue;
    }
    result.push(text);
  }
  return result.join(' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\x60([^\x60]+)\x60/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1');
}

/** Extract the H1, introductory paragraph and H2 sections. Ignore fenced code.
 * @param {string} markdown
 */
export function parseNote(markdown) {
  let title = '', current = '', fence = '';
  /** @type {string[]} */ const intro = [];
  /** @type {{title:string,lines:string[]}[]} */ const sections = [];
  for (const line of markdown.split(/\r?\n/)) {
    const marker = line.match(/^\s*(\x60{3,}|~{3,})/);
    if (marker) {
      if (!fence) fence = marker[1][0];
      else if (marker[1][0] === fence) fence = '';
      continue;
    }
    if (fence) continue;
    const h1 = line.match(/^#\s+(.+)$/);
    const h2 = line.match(/^##\s+(.+)$/);
    if (h1 && !title) { title = h1[1].trim(); continue; }
    if (h2) { current = h2[1].trim(); sections.push({title: current, lines: []}); continue; }
    (current ? sections[sections.length-1].lines : intro).push(line);
  }
  if (!title || !paragraph(intro) || !sections.length) throw Error('Invalid engineering note: title, introduction and H2 sections are required');
  return {title, summary: paragraph(intro), sections: sections.filter(s=>s.title !== '回顾').map(s=>({title:s.title,summary:paragraph(s.lines)})), reflection: paragraph(sections.find(s=>s.title === '回顾')?.lines ?? [])};
}
