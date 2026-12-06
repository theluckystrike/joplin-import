import { afterEach, describe, expect, it } from 'vitest';
import { Setting } from 'obsidian';
import { App } from 'obsidian-test-mocks/obsidian';
import {
	PRO_BRAT_CTA_TEXT,
	PRO_MONTHLY_CHECKOUT_URL,
	PRO_SPONSOR_CHECKOUT_URL,
	PRO_VALUE_ACTIVATE_NOTE,
	PRO_VALUE_COMPARE_TEXT,
	PRO_VALUE_CTA_ARIA_LABEL,
	PRO_VALUE_CTA_TEXT,
	PRO_VALUE_HEADLINE,
	PRO_VALUE_MONTHLY_CTA_ARIA_LABEL,
	PRO_VALUE_MONTHLY_CTA_TEXT,
	renderProValueCard,
} from '../src/license/github-obsidian';
import data from './vectors/joplin-import.json';
import JoplinImportPlugin from '../src/main';
import { JoplinImportSettingTab } from '../src/settings';
import { bindPro, proGoUrl, resetPro } from '../src/pro';
import { jexBytes, type VectorMember } from '../src/vector';
import manifest from '../manifest.json';

afterEach(() => resetPro());

const cases = (data as { cases: { name: string; args: unknown[] }[] }).cases;
const members = (name: string) => cases.find((c) => c.name === name)!.args[0] as VectorMember[];

function fakePro(active: boolean) {
	return {
		isPro: () => active,
		hasToken: () => active,
		isChecking: () => false,
		getState: () => ({ status: active ? 'pro' : 'signed-out', lastAttemptAt: 0 }),
		onChange: () => () => undefined,
	};
}

describe('ProValueCard and Rank 15 Pro upgrades', () => {
	it('renders the Pro value card in settings when free and hides it when Pro', () => {
		const app = App.createConfigured__({ files: { 'Start.md': '' } });
		const plugin = new JoplinImportPlugin(app as never, manifest as never);
		const tab = new JoplinImportSettingTab(app as never, plugin);
		const row = tab.getSettingDefinitions().find((item) => 'name' in item && item.name === 'Pro catalog value');
		expect(row).toBeDefined();
		if (!row || !('render' in row) || !row.render || !('visible' in row) || !row.visible) throw new Error('Missing Pro value card row');
		expect(row.visible()).toBe(true);
		const setting = new Setting(document.createElement('div'));
		row.render(setting, {} as never);
		expect(setting.settingEl.textContent).toContain(PRO_VALUE_HEADLINE);
		expect(PRO_VALUE_HEADLINE).toContain('278+');
		const primaryCta = setting.settingEl.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta-primary');
		expect(primaryCta?.getAttribute('href')).toBe(PRO_SPONSOR_CHECKOUT_URL);
		expect(primaryCta?.getAttribute('href')).toContain('tier_id=690565');
		expect(primaryCta?.getAttribute('href')).toContain('frequency=one-time');
		expect(primaryCta?.textContent).toBe(PRO_VALUE_CTA_TEXT);
		expect(primaryCta?.getAttribute('aria-label')).toBe(PRO_VALUE_CTA_ARIA_LABEL);
		const secondaryCta = setting.settingEl.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta-secondary');
		expect(secondaryCta?.getAttribute('href')).toBe(PRO_MONTHLY_CHECKOUT_URL);
		expect(secondaryCta?.getAttribute('href')).toContain('tier_id=690564');
		expect(secondaryCta?.getAttribute('href')).toContain('frequency=recurring');
		expect(secondaryCta?.textContent).toBe(PRO_VALUE_MONTHLY_CTA_TEXT);
		expect(secondaryCta?.getAttribute('aria-label')).toBe(PRO_VALUE_MONTHLY_CTA_ARIA_LABEL);
		const link = setting.settingEl.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta');
		expect(link?.getAttribute('href')).toBe('https://notemods.com/pro/go?p=joplin-import&s=settings');
		expect(link?.textContent).toBe(PRO_VALUE_COMPARE_TEXT);
		expect(PRO_VALUE_COMPARE_TEXT).toContain('278+');
		const bratLink = setting.settingEl.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-brat');
		expect(bratLink?.textContent).toBe(PRO_BRAT_CTA_TEXT);
		expect(PRO_BRAT_CTA_TEXT).toContain('141+');
		const features = setting.settingEl.querySelectorAll('ul.pf-pro-value-card-features li');
		expect(features).toHaveLength(3);
		const activate = setting.settingEl.querySelector<HTMLParagraphElement>('p.pf-pro-value-card-activate');
		expect(activate?.textContent).toBe(PRO_VALUE_ACTIVATE_NOTE);

		plugin.pro = fakePro(true) as never;
		expect(row.visible()).toBe(false);
	});

	it('renders both $29 lifetime and $9/mo monthly GitHub Sponsors CTAs with aria-labels in renderProValueCard', () => {
		const host = document.createElement('div');
		const card = renderProValueCard(host, { pluginId: 'joplin-import', surface: 'settings' });
		const primaryCta = card.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta-primary');
		const secondaryCta = card.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta-secondary');
		expect(primaryCta?.getAttribute('href')).toBe(PRO_SPONSOR_CHECKOUT_URL);
		expect(primaryCta?.getAttribute('href')).toContain('tier_id=690565');
		expect(primaryCta?.getAttribute('aria-label')).toBe(PRO_VALUE_CTA_ARIA_LABEL);
		expect(secondaryCta?.getAttribute('href')).toBe(PRO_MONTHLY_CHECKOUT_URL);
		expect(secondaryCta?.getAttribute('href')).toContain('tier_id=690564');
		expect(secondaryCta?.getAttribute('aria-label')).toBe(PRO_VALUE_MONTHLY_CTA_ARIA_LABEL);
	});

	it('gates auditVaultArchives when free and writes an audit note when Pro', async () => {
		const app = App.createConfigured__({ files: { 'Start.md': 'Hello' } });
		const plugin = new JoplinImportPlugin(app as never, manifest as never);
		const bytes = jexBytes(members('resource embed copies one attachment and embeds it'));
		await app.vault.createBinary('export.jex', bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);

		expect(proGoUrl('audit')).toBe('https://notemods.com/pro/go?p=joplin-import&s=audit');
		expect(await plugin.auditVaultArchives('Joplin import', new Date(2026, 9, 14, 9, 30, 5))).toBeNull();

		bindPro(fakePro(true) as never);
		const auditPath = await plugin.auditVaultArchives('Joplin import', new Date(2026, 9, 14, 9, 30, 5));
		expect(auditPath).toBe('Joplin import/Joplin archive audit 2026-10-14 093005.md');
		expect(app.vault.getAbstractFileByPath(auditPath!)).not.toBeNull();
	});
});
