import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {noteIds,parseNote,rewriteNoteLinks} from '../src/lib/engineering-notes.mjs';
import {createCatalog,isHomepageHostedTool} from '../src/lib/catalog.mjs';
test('note headings and summaries are derived from Markdown, not a second set of content',()=>{
  const md = '# 主题\n\n介绍文字。\n\n## 观点\n\n这是一个 [链接](learning.md)。\n\n~~~text\n## 伪标题\n~~~\n\n## 回顾\n\n反思问题？';
  const result=parseNote(md);
  assert.deepEqual(result,{title:'主题',summary:'介绍文字。',sections:[{title:'观点',summary:'这是一个 链接。'}],reflection:'反思问题？'});
  assert.equal(rewriteNoteLinks('[学习](learning.md)'),'[学习](#read-learning)');
  assert.throws(()=>parseNote('# 空文档'));
});
test('all bundled notes have usable summaries and unique topic titles',async()=>{
  const notes = await Promise.all(noteIds.map(async id=>parseNote(await readFile(new URL('../src/data/engineering-notes/'+id+'.md',import.meta.url),'utf8'))));
  assert.equal(new Set(notes.map(note=>note.title)).size,5);
  for(const note of notes) {
    assert.ok(note.reflection);
    assert.ok(note.sections.length>=4);
    assert.ok(note.sections.every(section=>section.summary));
  }
});
test('only the registered local engineering notes route bypasses source repo Pages checks',()=>{
  const repo={name:'engineering-notes',url:'https://github.com/czNail/engineering-notes',description:'notes',hasPages:false,pageAvailable:false,presentation:{name:'工程笔记',tool:{url:'https://cznail.github.io/engineering-notes/',status:'available'}}};
  assert.ok(isHomepageHostedTool(repo.name,repo.presentation.tool.url));
  assert.equal(createCatalog([repo]).tools.length,1);
  assert.equal(createCatalog([{...repo,name:'other'}]).tools.length,0);
  assert.equal(createCatalog([{...repo,presentation:{tool:{url:'https://cznail.github.io/other/',status:'available'}}}]).tools.length,0);
  assert.equal(createCatalog([{...repo,presentation:{tool:{url:repo.presentation.tool.url,status:'development'}}}]).tools.length,0);
});
