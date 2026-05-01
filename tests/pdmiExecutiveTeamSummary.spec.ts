import { test, expect } from '@playwright/test';
import { LeadershipPage } from './pageObjects/LeadershipPage';

test.describe.configure({ retries: 2 });

test.describe('PDMI executive team summary', () => {
  test('lists the executive team and returns up to 3 sentences for each bio', async ({ page }) => {
    const leadershipPage = new LeadershipPage(page);

    await leadershipPage.goto();
    await leadershipPage.acceptCookiesIfVisible();

    const summaries = await leadershipPage.getExecutiveTeamSummaries();
    expect(summaries.length).toBeGreaterThan(0);

    for (const leader of summaries) {
      console.log(`${leader.name}: ${leader.summary}`);
      expect(leader.name).not.toBe('');
      expect(leader.summary).not.toBe('');
      const sentenceCount = (leader.summary.match(/[^.!?]+[.!?]+/g) || [leader.summary]).length;
      expect(sentenceCount).toBeLessThanOrEqual(3);
    }
  });
});
