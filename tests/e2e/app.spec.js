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
