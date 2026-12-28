import { test, expect } from '@playwright/test';

test.beforeEach(async ({page})=>{await page.addInitScript(()=>{if(!localStorage.getItem('settings'))localStorage.setItem('settings',JSON.stringify({onboarded:true}));});});

test('homepage loads and shows HeartCalm sections', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1').first()).toBeVisible();
});

 test('breathing click starts a finite countdown and Finish stops it', async ({page})=>{
 await page.goto('/'); await page.locator('[data-dur="60"]').click(); await page.locator('#startBreathe').click();
 await expect(page.locator('#ovTime')).toHaveText('1:00'); await expect(page.locator('#ovTime')).toHaveText('0:59',{timeout:2500});
 await page.locator('#ovStop').click(); await expect(page.locator('#overlay')).not.toHaveClass(/show/);
 });
 test('sound and voice selections persist',async ({page})=>{await page.goto('/');await page.locator('#soundStyle').selectOption('ocean');await page.locator('#voiceStyle').selectOption('naomy');await page.reload();await expect(page.locator('#soundStyle')).toHaveValue('ocean');await expect(page.locator('#voiceStyle')).toHaveValue('naomy');});

test('bundled ElevenLabs cues are playable media', async ({page,request})=>{await page.goto('/');for(const p of ['in','hold','out']){const res=await request.get('/audio/breath/naomy-'+p+'.mp3');expect(res.ok()).toBeTruthy();expect((await res.body()).length).toBeGreaterThan(1000);}await page.evaluate(()=>{window.__cuePlayed=false;const original=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...args){const p=original.apply(this,args);if(this.src.includes('naomy-in.mp3'))p.then(()=>window.__cuePlayed=true).catch(()=>{});return p;};});await page.locator('#previewVoice').click();await expect.poll(()=>page.evaluate(()=>window.__cuePlayed)).toBe(true);await expect(page.locator('#voiceStatus')).not.toContainText('unavailable');});

test('continuous session media survives a hidden page and stops on Finish',async({page,context})=>{await page.goto('/');await page.locator('#voiceStyle').selectOption('naomy');await page.locator('[data-dur="60"]').click();await page.locator('#startBreathe').click();await expect.poll(()=>page.locator('#sessionAudio').evaluate(a=>a.currentTime)).toBeGreaterThan(0);const before=await page.locator('#sessionAudio').evaluate(a=>a.currentTime);const other=await context.newPage();await other.goto('about:blank');await other.bringToFront();await other.waitForTimeout(2500);await page.bringToFront();await expect.poll(()=>page.locator('#sessionAudio').evaluate(a=>a.currentTime)).toBeGreaterThan(before+1);await page.locator('#ovPause').click();await expect(page.locator('#ovPause')).toHaveText('Resume');await page.locator('#ovPause').click();await expect(page.locator('#ovPause')).toHaveText('Pause');await page.locator('#ovStop').click();await expect(page.locator('#sessionAudio')).not.toHaveAttribute('src',/blob:/);});

test('all voice banks decode, selected voice and guidance persist and play',async({page})=>{await page.goto('/');const result=await page.evaluate(async()=>{const {loadVoiceClips}=await import('/breath-media.js');const banks=await Promise.all(['naomy','kaia','mick'].map(loadVoiceClips));return banks.every(b=>Object.values(b).every(v=>v.length===2&&v.every(x=>x.length>1000)));});expect(result).toBe(true);await page.locator('#voiceStyle').selectOption('mick');await page.locator('#voiceMode').selectOption('sparse');await page.reload();await expect(page.locator('#voiceStyle')).toHaveValue('mick');await expect(page.locator('#voiceMode')).toHaveValue('sparse');await page.locator('[data-dur="60"]').click();await page.locator('#startBreathe').click();await expect.poll(()=>page.locator('#sessionAudio').evaluate(a=>a.currentTime)).toBeGreaterThan(0);await page.locator('#ovStop').click();});
