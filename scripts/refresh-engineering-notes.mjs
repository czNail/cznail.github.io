import { readFile, writeFile } from 'node:fs/promises';
import { Buffer } from 'node:buffer';
import { noteIds, parseNote, rewriteNoteLinks } from '../src/lib/engineering-notes.mjs';

const directory = new URL('../src/data/engineering-notes/', import.meta.url);
const endpoint = 'https://api.github.com/repos/czNail/engineering-notes';
const headers = {Accept:'application/vnd.github+json','User-Agent':'cznail-homepage','X-GitHub-Api-Version':'2022-11-28'};
if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
async function request(path) {
  const response = await fetch(endpoint + path, {headers, signal:AbortSignal.timeout(15000)});
  if (!response.ok) throw Error('GitHub API HTTP ' + response.status);
  return response.json();
}
async function refresh() {
  let revision, date, entries;
  try {
    const commit = await request('/commits/main');
    revision = commit.sha;
    date = commit.commit?.committer?.date;
    if (!/^[a-f0-9]{40}$/.test(revision) || !Number.isFinite(Date.parse(date))) throw Error('Invalid revision');
    entries = await Promise.all(noteIds.map(async id => {
      const file = await request('/contents/' + id + '.md?ref=' + revision);
      if (file.type !== 'file' || file.encoding !== 'base64' || typeof file.content !== 'string' || file.size > 100000) throw Error('Invalid note ' + id);
      const raw = Buffer.from(file.content, 'base64').toString('utf8');
      parseNote(raw);
      return [id, rewriteNoteLinks(raw)];
    }));
  } catch (error) {
    // Never replace a complete snapshot with partially downloaded content.
    const old = JSON.parse(await readFile(new URL('revision.json', directory), 'utf8'));
    for (const id of noteIds) parseNote(await readFile(new URL(id+'.md', directory), 'utf8'));
    console.warn('Engineering notes sync failed; using verified snapshot ' + old.revision + ': ' + error.message);
    return;
  }
  for (const [id, markdown] of entries) await writeFile(new URL(id+'.md', directory), markdown);
  await writeFile(new URL('revision.json', directory), JSON.stringify({revision,date},null,2)+'\n');
  console.log('Engineering notes synced at ' + revision);
}
await refresh();
