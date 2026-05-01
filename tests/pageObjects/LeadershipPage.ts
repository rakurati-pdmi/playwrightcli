import { Locator, Page } from '@playwright/test';

export class LeadershipPage {
  readonly page: Page;
  readonly allowCookiesButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.allowCookiesButton = page.getByRole('button', { name: /Allow all|Accept all/i });
  }

  async goto() {
    await this.page.goto('https://pdmi.com/about-pdmi');
  }

  async acceptCookiesIfVisible() {
    if (await this.allowCookiesButton.count()) {
      await this.allowCookiesButton.first().click();
    }
  }

  private leaderCard(name: string) {
    return this.page
      .getByRole('heading', { name, level: 3 })
      .locator('xpath=ancestor::strong');
  }

  private leaderModal(name: string) {
    const modalId = name.replace(/\s+/g, '');
    return this.page.locator(`#${modalId}`);
  }

  async openBio(name: string) {
    const card = this.leaderCard(name);
    const button = card.getByRole('button', { name: /View Bio/i });
    await button.click();
    await this.leaderModal(name).locator('.modal-body').waitFor({ state: 'visible', timeout: 10000 });
  }

  async closeBio(name: string) {
    const modal = this.leaderModal(name);
    const closeButton = modal.locator('button.close');
    if (await closeButton.count()) {
      await closeButton.click();
      await modal.waitFor({ state: 'hidden', timeout: 5000 });
    }
  }

  async getBioText(name: string) {
    await this.openBio(name);
    const modal = this.leaderModal(name);
    const bodyText = await modal.locator('.modal-body').textContent();
    await this.closeBio(name);
    return bodyText?.replace(/\s+/g, ' ').trim() ?? '';
  }

  async getExecutiveTeamSummaries() {
    const cards = this.page.locator('//strong[.//button[contains(normalize-space(.), "View Bio")]]');
    const count = await cards.count();
    const summaries: Array<{ name: string; summary: string }> = [];

    for (let i = 0; i < count; i++) {
      const card = cards.nth(i);
      const name = (await card.locator('h3').textContent())?.trim() ?? '';
      if (!name) {
        continue;
      }
      const bioText = await this.getBioText(name);
      const summary = this.getFirstNSentences(bioText, 3);
      summaries.push({ name, summary });
    }

    return summaries;
  }

  private getFirstNSentences(text: string, n: number) {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    return sentences.slice(0, n).join(' ').trim();
  }

  async hasBioKeyword(name: string, keyword: RegExp) {
    const bioText = await this.getBioText(name);
    return keyword.test(bioText);
  }
}
