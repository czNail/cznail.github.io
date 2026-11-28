import {parseNote} from '../lib/engineering-notes.mjs';
import * as thinking from './engineering-notes/thinking.md';
import * as learning from './engineering-notes/learning.md';
import * as design from './engineering-notes/design.md';
import * as engineering from './engineering-notes/engineering.md';
import * as validation from './engineering-notes/validation.md';

export const engineeringNotes = [
  {id:'thinking',en:'Thinking',module:thinking},
  {id:'learning',en:'Learning',module:learning},
  {id:'design',en:'Design',module:design},
  {id:'engineering',en:'Engineering',module:engineering},
  {id:'validation',en:'Validation',module:validation},
].map(note=>({...note,...parseNote(note.module.rawContent())}));
