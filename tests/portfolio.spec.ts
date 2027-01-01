import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import content from '../src/lib/content/portfolio.json' with { type: 'json' };

for (const theme of ['light', 'dark'] as const) {
	for (const viewport of [
		{ width: 320, height: 844 },
		{ width: 768, height: 1000 },
		{ width: 1440, height: 1000 },
		{ width: 390, height: 844 },
		{ width: 375, height: 812 },
		{ width: 1024, height: 900 },
		{ width: 844, height: 390 }
	]) {
		test(`${theme} public portfolio at ${viewport.width}px`, async ({ browser, baseURL }) => {
			const context = await browser.newContext({ colorScheme: theme, viewport, baseURL });
			const page = await context.newPage();
			const errors: string[] = [];
			page.on('pageerror', (error) => errors.push(error.message));
			const missing: string[] = [];
			page.on('response', (response) => {
				if (response.url().startsWith(baseURL!) && response.status() >= 400)
					missing.push(response.url());
			});
			await page.goto('/');
			await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /dark/ : /^(?!.*dark)/);
			await expect(page.locator('h1')).toHaveText(content.personalInfo.headline);
			await expect(
				page.getByRole('complementary', { name: `About ${content.personalInfo.name}` })
			).toContainText(content.personalInfo.aboutSummary);
			for (const job of content.workExperience)
				await expect(page.locator('#experience')).toContainText(job.company);
			for (const project of content.projects)
				await expect(page.locator('#projects')).toContainText(project.title);
			await expect(
				page.getByRole('link', { name: 'Download resume (PDF)', exact: true })
			).toHaveAttribute('download', content.resume.filenames[theme]);
			await expect(page.locator('#resume-pdf')).toHaveCount(0);
			await expect(page.locator('#education, a[href="#education"]')).toHaveCount(0);
			expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
				true
			);
			expect(errors).toEqual([]);
			expect(missing).toEqual([]);
			await context.close();
		});
	}
}

test('only the configured PDFs are public; renderer and private files remain isolated', async ({
	request
}) => {
	for (const path of [
		'/resume',
		'/resume/',
		'/resume.html',
		'/resume.pdf',
		'/resume-dark.pdf',
		'/private/output/resume.pdf',
		'/private/output/resume-dark.pdf',
		'/private/resume/index.html'
	]) {
		const response = await request.get(path);
		expect(response.status(), `${path} must not be accessible`).toBe(404);
	}
	const files = await readdir('build', { recursive: true });
	expect(files.filter((file) => /\.pdf$/i.test(file)).sort()).toEqual(
		Object.values(content.resume.filenames).sort()
	);
	expect(files.filter((file) => /(^|\/)private(\/|$)/.test(file))).toEqual([]);
});

test('company technology tags stay within listed skills', async ({ page }) => {
	await page.goto('/');
	const listedSkills = new Set(content.skills.flatMap((group) => group.skills));
	for (const tag of await page.locator('#experience .work-tags span').allTextContents())
		expect(listedSkills.has(tag), tag).toBe(true);
});

test('theme toggle persists after reload', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('theme', 'light'));
	await page.goto('/');
	await expect(page.locator('html')).not.toHaveClass(/dark/);
	await page.getByRole('button', { name: 'Toggle theme' }).click();
	await expect(page.locator('html')).toHaveClass(/dark/);
	const restored = await page.context().newPage();
	await restored.goto('/');
	await expect(restored.locator('html')).toHaveClass(/dark/);
	await restored.reload();
	await expect(restored.locator('html')).toHaveClass(/dark/);
	await restored.getByRole('button', { name: 'Toggle theme' }).click();
	await expect(restored.locator('html')).not.toHaveClass(/dark/);
});

test('public content and contact work without JavaScript', async ({ browser, baseURL }) => {
	const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
	const page = await context.newPage();
	await page.goto('/');
	await expect(page.locator('h1')).toHaveText(content.personalInfo.headline);
	await expect(page.locator('#contact a[href^="mailto:"]')).toBeVisible();
	await expect(
		page.getByRole('link', { name: 'Say hello on LinkedIn (opens in a new tab)', exact: true })
	).toHaveAttribute('href', content.personalInfo.linkedin);
	await expect(
		page.getByRole('link', { name: 'Download resume (PDF)', exact: true })
	).toHaveAttribute('download', content.resume.filenames.light);
	await context.close();
});

test('floating desktop navigation reaches every section and tracks the active section', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.goto('/');
	const header = page.locator('.floating-header');
	const navigation = page.getByRole('navigation', { name: 'Main navigation', exact: true });
	await expect(navigation.getByRole('link')).toHaveCount(6);
	const initial = (await header.boundingBox())!;
	await navigation.getByRole('link', { name: 'Skills', exact: true }).click();
	await expect(page).toHaveURL(/#skills$/);
	await expect(navigation.getByRole('link', { name: 'Skills', exact: true })).toHaveAttribute(
		'aria-current',
		'location'
	);
	const scrolled = (await header.boundingBox())!;
	expect(Math.abs(initial.y - scrolled.y)).toBeLessThan(1);
	await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(500);
	for (const link of await navigation.getByRole('link').all()) {
		const href = (await link.getAttribute('href'))!;
		await expect(page.locator(href)).toHaveCount(1);
	}
});

test('mobile navigation exposes all sections, closes after selection, and supports Escape', async ({
	page
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/');
	const menu = page.locator('.mobile-nav');
	const toggle = page.getByLabel('Navigation menu');
	await toggle.click();
	const navigation = page.getByRole('navigation', { name: 'Mobile navigation' });
	await expect(navigation).toBeVisible();
	await expect(navigation.getByRole('link')).toHaveCount(6);
	await navigation.getByRole('link', { name: 'Activity', exact: true }).click();
	await expect(page).toHaveURL(/#activity$/);
	await expect(menu).not.toHaveAttribute('open', '');
	await toggle.click();
	await page.keyboard.press('Escape');
	await expect(menu).not.toHaveAttribute('open', '');
	await expect(toggle).toBeFocused();
});

test('company logos load and typography follows the monochrome design', async ({ page }) => {
	await page.goto('/');
	await page.locator('.more-work-disclosure summary').click();
	for (const project of content.projects) {
		const card = page.locator('#projects article').filter({
			has: page.getByRole('heading', { name: project.title, exact: true })
		});
		const logos = card.locator('.technology-logos');
		const visibleTechnologies = project.technologies.filter(
			(technology) => !['SQL', 'CI/CD', 'Provider'].includes(technology)
		);
		await expect(logos).toHaveCount(visibleTechnologies.length ? 1 : 0);
		if (visibleTechnologies.length) await expect(logos).toHaveText('');
		for (const technology of project.technologies)
			await expect(logos.getByRole('img', { name: technology, exact: true })).toHaveCount(
				visibleTechnologies.includes(technology) ? 1 : 0
			);
	}
	for (const image of await page.locator('img').all()) {
		await image.scrollIntoViewIfNeeded();
		await expect
			.poll(() =>
				image.evaluate(
					(element) =>
						(element as HTMLImageElement).complete && (element as HTMLImageElement).naturalWidth > 0
				)
			)
			.toBe(true);
	}
	for (const image of await page.locator('.company-logo').all()) {
		expect(await image.getAttribute('src')).toMatch(/\.png$/);
		if ((await image.getAttribute('src'))?.includes('ifast-wordmark')) {
			expect(
				await image.evaluate(
					(element) =>
						(element as HTMLImageElement).naturalWidth / element.getBoundingClientRect().width
				)
			).toBeGreaterThanOrEqual(2);
		}
		const appearance = await image.evaluate((element) => ({
			border: getComputedStyle(element).borderWidth,
			shadow: getComputedStyle(element).boxShadow,
			background: getComputedStyle(element).backgroundColor
		}));
		expect(appearance).toEqual({ border: '0px', shadow: 'none', background: 'rgba(0, 0, 0, 0)' });
	}

	await page.evaluate(() => document.fonts.ready);
	const fonts = await page.evaluate(() => ({
		loaded: document.fonts.check('400 32px "Maple Mono"'),
		title: getComputedStyle(document.querySelector('h1')!).fontFamily,
		body: getComputedStyle(document.body).fontFamily,
		root: getComputedStyle(document.documentElement).backgroundColor
	}));
	expect(fonts.title).toContain('Maple Mono');
	expect(fonts.loaded).toBe(true);
	expect(fonts.body).toMatch(/Helvetica/);
	const channels = fonts.root.match(/\d+/g)!.map(Number);
	expect(channels[0]).toBe(channels[1]);
	expect(channels[1]).toBe(channels[2]);
});

for (const theme of ['light', 'dark']) {
	for (const width of [390, 1440]) {
		test(`${theme} accessibility scan at ${width}px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 1000 });
			await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
			await page.goto('/');
			await page.locator('.more-work-disclosure > summary').click();
			const results = await new AxeBuilder({ page })
				.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
				.analyze();
			expect(
				results.violations.map((rule) => ({
					id: rule.id,
					nodes: rule.nodes.map((node) => ({ target: node.target, reason: node.failureSummary }))
				}))
			).toEqual([]);
		});
	}
}

test('more projects expand with the keyboard and work without JavaScript', async ({
	browser,
	baseURL
}) => {
	const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
	const page = await context.newPage();
	await page.goto('/');
	const disclosure = page.locator('.more-work-disclosure');
	const summary = disclosure.locator('summary');
	await expect(summary).toContainText(
		String(content.projects.filter((project) => !project.featured && !project.apps?.length).length)
	);
	const additional = page.locator('.project-note').first();
	await expect(additional).toBeHidden();
	await summary.focus();
	await page.keyboard.press('Enter');
	await expect(additional).toBeVisible();
	for (const project of content.projects.filter(
		(project) => !project.featured && !project.apps?.length
	))
		await expect(
			disclosure.getByRole('heading', { name: project.title, exact: true })
		).toBeVisible();
	await page.keyboard.press('Enter');
	await expect(additional).toBeHidden();
	await context.close();
});

test('mobile controls have comfortable targets and menu dismisses outside', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 812 });
	await page.goto('/');
	for (const control of [
		page.getByRole('button', { name: 'Toggle theme' }),
		page.getByLabel('Navigation menu')
	]) {
		const box = (await control.boundingBox())!;
		expect(box.width).toBeGreaterThanOrEqual(44);
		expect(box.height).toBeGreaterThanOrEqual(44);
	}
	await page.getByLabel('Navigation menu').click();
	await page.locator('.intro').click();
	await expect(page.locator('.mobile-nav')).not.toHaveAttribute('open', '');
	await page.getByLabel('Navigation menu').click();
	await page
		.getByRole('navigation', { name: 'Mobile navigation' })
		.getByRole('link', { name: 'Work', exact: true })
		.click();
	await expect(page.locator('#projects')).toBeFocused();
});

test('reduced motion disables scrolling and interface transitions', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	const motion = await page.evaluate(() => ({
		scroll: getComputedStyle(document.documentElement).scrollBehavior,
		transition: getComputedStyle(document.querySelector('.button')!).transitionDuration,
		animation: getComputedStyle(document.querySelector('.button')!).animationName
	}));
	expect(motion).toEqual({ scroll: 'auto', transition: '0s', animation: 'none' });
	await page.getByRole('link', { name: 'Skip to content' }).focus();
	const skip = (await page.getByRole('link', { name: 'Skip to content' }).boundingBox())!;
	expect(skip.y).toBeGreaterThanOrEqual(0);
	await page.keyboard.press('Enter');
	await expect(page.locator('#content')).toBeFocused();
});

for (const height of [1000, 2000]) {
	test(`scroll navigation includes Activity and Contact in both directions at ${height}px`, async ({
		page
	}) => {
		await page.setViewportSize({ width: 1440, height });
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/');
		await page.evaluate(() => document.fonts.ready);
		const states = await page.evaluate(async () => {
			const max = document.documentElement.scrollHeight - innerHeight;
			const start = Math.max(
				0,
				document.getElementById('skills')!.getBoundingClientRect().top + scrollY - innerHeight
			);
			const positions = [];
			for (let y = start; y < max; y += 60) positions.push(y);
			positions.push(max);
			const sample = async (values: number[]) => {
				const selected = [];
				for (const top of values) {
					window.scrollTo({ top, behavior: 'instant' });
					await new Promise(requestAnimationFrame);
					await new Promise(requestAnimationFrame);
					selected.push(
						document.querySelector('.nav-links [aria-current="location"]')?.textContent?.trim()
					);
				}
				return selected;
			};
			const down = await sample(positions);
			const up = await sample([...positions].reverse());
			return { down, up };
		});
		expect(states.down).toContain('Activity');
		expect(states.up).toContain('Activity');
		expect(states.down.at(-1)).toBe('Contact');
		expect(states.down).toContain('Skills');
		const navigation = page.getByRole('navigation', { name: 'Main navigation', exact: true });
		await page.evaluate(() => {
			const activity = document.getElementById('activity')!;
			const top = activity.getBoundingClientRect().top + scrollY;
			const max = document.documentElement.scrollHeight - innerHeight;
			window.scrollTo({ top: Math.min(top - 120, max - 60), behavior: 'instant' });
		});
		await expect(navigation.getByRole('link', { name: 'Activity', exact: true })).toHaveAttribute(
			'aria-current',
			'location'
		);
		await navigation.getByRole('link', { name: 'Activity', exact: true }).click();
		await expect(navigation.getByRole('link', { name: 'Activity', exact: true })).toHaveAttribute(
			'aria-current',
			'location'
		);
		await page.mouse.wheel(0, 10000);
		await expect(navigation.getByRole('link', { name: 'Contact', exact: true })).toHaveAttribute(
			'aria-current',
			'location'
		);
	});
}

test('mobile and web projects show their screenshots and destination links', async ({ page }) => {
	await page.goto('/');
	const showcases = page.locator('.app-project');
	await expect(showcases).toHaveCount(
		content.projects.filter((project) => project.apps?.length).length
	);
	const sideProject = page.getByRole('article', {
		name: 'Bisync Operator & Pasar AI',
		exact: true
	});
	await expect(sideProject).toBeVisible();
	await expect(sideProject.locator('.screenshot-gallery')).toHaveCount(2);
	for (const project of content.projects.filter((project) => project.apps?.length)) {
		const card = page.getByRole('article', { name: project.title, exact: true });
		for (const app of project.apps || []) {
			const gallery = card.getByRole('region', { name: `${app.name} app preview`, exact: true });
			await expect(
				gallery.getByRole('link', {
					name: `${app.name}${'liveUrl' in app ? ': live site' : ' on Google Play'} (opens in a new tab)`,
					exact: true
				})
			).toHaveAttribute('href', 'liveUrl' in app ? app.liveUrl : app.storeUrl);
			await expect(gallery.getByRole('img')).toHaveCount(app.screenshots.length);
			for (const screen of app.screenshots) {
				const image = gallery.getByAltText(screen.alt, { exact: true });
				await image.scrollIntoViewIfNeeded();
				await image.evaluate((element: HTMLImageElement) => element.decode());
				expect(
					await image.evaluate((element: HTMLImageElement) => ({
						width: element.naturalWidth,
						height: element.naturalHeight
					}))
				).toEqual({ width: screen.width, height: screen.height });
			}
		}
	}
});

test('screenshot gallery supports keyboard controls and full-size previews', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	const gallery = page.getByRole('region', { name: 'Bisync Operator app preview', exact: true });
	await gallery.scrollIntoViewIfNeeded();
	const strip = gallery.locator('.app-screenshots');
	const next = gallery.getByRole('button', {
		name: 'Next screenshots for Bisync Operator',
		exact: true
	});
	await next.focus();
	await page.keyboard.press('Enter');
	await expect.poll(() => strip.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
	const previous = gallery.getByRole('button', {
		name: 'Previous screenshots for Bisync Operator',
		exact: true
	});
	await previous.focus();
	await page.keyboard.press('Enter');
	await expect.poll(() => strip.evaluate((element) => element.scrollLeft)).toBeLessThanOrEqual(2);
	const popupPromise = page.waitForEvent('popup');
	await gallery.locator('.app-screenshot').first().click();
	const popup = await popupPromise;
	await popup.waitForLoadState();
	expect(popup.url()).toContain('/assets/projects/bisync/');
	await popup.close();
});

test('app previews and store links remain available without JavaScript', async ({
	browser,
	baseURL
}) => {
	const context = await browser.newContext({
		baseURL,
		javaScriptEnabled: false,
		viewport: { width: 390, height: 844 }
	});
	const page = await context.newPage();
	await page.goto('/');
	const gallery = page.getByRole('region', { name: 'Pasar AI app preview', exact: true });
	await gallery.scrollIntoViewIfNeeded();
	await expect(gallery.getByRole('img')).toHaveCount(2);
	await expect(
		gallery.getByRole('link', { name: 'Pasar AI on Google Play (opens in a new tab)', exact: true })
	).toBeVisible();
	await expect(gallery.getByRole('button')).toHaveCount(0);
	await context.close();
});

test('resume downloads follow theme changes and the saved preference', async ({
	page,
	request
}) => {
	await page.emulateMedia({ colorScheme: 'dark' });
	await page.goto('/');
	const link = page.getByRole('link', { name: 'Download resume (PDF)', exact: true });
	const toggle = page.getByRole('button', { name: 'Toggle theme' });
	const hash = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

	async function checkDownload(theme: 'light' | 'dark') {
		const filename = content.resume.filenames[theme];
		await expect(link).toHaveAttribute('href', `/${filename}`);
		await expect(link).toHaveAttribute('download', filename);
		const response = await request.get(`/${filename}`);
		expect(response.status()).toBe(200);
		expect(response.headers()['content-type']).toContain('application/pdf');
		const exported = await readFile(
			theme === 'dark' ? 'private/output/resume-dark.pdf' : 'private/output/resume.pdf'
		);
		expect(exported.subarray(0, 5).toString()).toBe('%PDF-');
		expect(hash(await response.body())).toBe(hash(exported));
		const pending = page.waitForEvent('download');
		await link.click();
		const download = await pending;
		expect(download.suggestedFilename()).toBe(filename);
		expect(await download.failure()).toBeNull();
		expect(hash(await readFile((await download.path())!))).toBe(hash(exported));
	}

	await checkDownload('dark');
	await toggle.click();
	await checkDownload('light');
	await page.reload({ waitUntil: 'networkidle' });
	await checkDownload('light');
	await toggle.click();
	await checkDownload('dark');
});

test('mobile hero links to selected work after experience', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/');
	await page.evaluate(() => document.fonts.ready);
	await expect(page.locator('.identity-card')).not.toContainText(/payment/i);
	await expect(page.locator('#experience + #projects')).toHaveCount(1);
	await expect(page.locator('#experience h2')).toBeInViewport();
	const primary = page.getByRole('link', { name: 'View selected work' });
	expect((await primary.boundingBox())!.width).toBe(
		(await page.locator('.actions').boundingBox())!.width
	);
	await primary.click();
	await expect(page.locator('#projects')).toBeFocused();
});

test('featured previews stay compact and open the original image', async ({ page }) => {
	await page.goto('/');
	for (const project of content.projects.filter((item) => item.featured && item.imageUrl)) {
		const preview = page.getByRole('link', {
			name: `View ${project.title} full size (opens in a new tab)`,
			exact: true
		});
		const description = page.getByText(project.description, { exact: true });
		await preview.scrollIntoViewIfNeeded();
		await preview.locator('img').evaluate((img: HTMLImageElement) => img.decode());
		const box = (await preview.boundingBox())!;
		const copy = (await description.boundingBox())!;
		const skills = page.locator('.case-card').filter({ has: preview }).locator('.technology-logos');
		expect(copy.y + copy.height).toBeLessThan(box.y);
		expect(box.y + box.height).toBeLessThan((await skills.boundingBox())!.y);
		expect(box.width).toBeLessThan(copy.width * 0.8);
		expect(box.height).toBeLessThanOrEqual(200);
		const popup = page.waitForEvent('popup');
		await preview.click();
		const image = await popup;
		await expect(image).toHaveURL(new URL('/' + project.imageUrl, page.url()).href);
		await image.close();
	}
});

test('featured screenshots and technology rows align on tablets', async ({ page }) => {
	await page.setViewportSize({ width: 768, height: 1024 });
	await page.goto('/');
	await page.evaluate(() => document.fonts.ready);
	for (const selector of ['.case-media', '.case-bottom .technology-logos']) {
		const rows = page.locator(selector);
		const first = (await rows.nth(0).boundingBox())!;
		const second = (await rows.nth(1).boundingBox())!;
		expect(Math.abs(first.y - second.y)).toBeLessThan(1);
	}
});
