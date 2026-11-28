import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderPageShell} from '../packages/site-ui/build.mjs';
test('standalone static shell renders locally without runtime dependency',async()=>{
  const saved=process.env.SITE_UI_SYNC_TOOLS;
  delete process.env.SITE_UI_SYNC_TOOLS;
  try{
    const html=await renderPageShell('<!-- SITE_UI_HEADER --><main>app</main><!-- SITE_UI_FOOTER -->','totp');
    assert.match(html,/class="site-ui-header"/);
    assert.match(html,/data-tools-static/);
    assert.match(html,/totp[^>]*aria-current="page"/);
    assert.match(html,/class="site-ui-footer"/);
    assert.doesNotMatch(html,/SITE_UI_HEADER|SITE_UI_FOOTER|api\.github\.com|<script/);
    await assert.rejects(()=>renderPageShell('<main>app</main>','totp'));
  }finally{if(saved===undefined)delete process.env.SITE_UI_SYNC_TOOLS;else process.env.SITE_UI_SYNC_TOOLS=saved;}
});
