import {test} from 'node:test';
import assert from 'node:assert/strict';
import {menuTools} from '../src/lib/tool-menu.mjs';
test('notes and site projects are excluded from utility menu; short copy is independent of project description',()=>{
 const make=repository=>({repository,id:repository,name:repository,description:'长'.repeat(200),subtitle:'',features:['功能一','功能二'],status:'available',url:'https://example.com'});
 const result=menuTools(['engineering-notes','my-blog','cznail.github.io','totp','pg-playground','new-tool','game'].map(make),new Set(['game']));
 assert.deepEqual(result.map(t=>t.repository),['totp','pg-playground','new-tool']);
 assert.equal(result[0].description,'本地动态验证码');
 assert.ok(result.every(t=>t.description.length<=34));
});
