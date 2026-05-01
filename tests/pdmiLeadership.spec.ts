import { test, expect } from '@playwright/test';
import { LeadershipPage } from './pageObjects/LeadershipPage';

test.describe('PDMI leadership bio checks', () => {
  test('CEO should be a licensed pilot and CIO should not be described as a biker', async ({ page }) => {
    const leadershipPage = new LeadershipPage(page);

    await leadershipPage.goto();
    await leadershipPage.acceptCookiesIfVisible();

    const ceoBio = await leadershipPage.getBioText('Doug Wittenauer');
    expect(ceoBio).toContain('licensed pilot');

    const cioBio = await leadershipPage.getBioText('Hemant Kumar');
    expect(cioBio).not.toMatch(/biker/i);
  });
});
