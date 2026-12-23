import { AxeBuilder } from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

const WCAG_21_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

/* R-A11Y, R-TEST-8: axe checks the page as it is now against WCAG 2.1 A and AA. A rule is only left out
   for a known bug named where the call does it. */
export async function expectAccessible(page: Page, knownBugs: string[] = []): Promise<void> {
  const axe = new AxeBuilder({ page }).withTags(WCAG_21_AA).disableRules(knownBugs);
  const { violations } = await axe.analyze();
  const found = violations.map((v) => `${v.id}: ${v.help} (${String(v.nodes.length)})`);
  expect(found, `axe on ${page.url()}`).toEqual([]);
}
