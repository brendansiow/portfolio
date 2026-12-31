import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { PNG } from 'pngjs';
import data from '../src/lib/content/portfolio.json' with { type: 'json' };
import type { PortfolioData } from '../src/lib/types';
import { readPdf, renderPdfPage, compareSurfaces, OPS } from './pdf-utils';

const content: PortfolioData = data;
const resumeProjects = content.projects.filter((project) => project.includeInResume);
const normalize = (text: string) => text.replace(/\s+/g, '');

test('company projects reference a job shown in the resume', () => {
	const employers = content.workExperience.filter((job) => !job.earlyCareer).map((job) => job.id);
	for (const project of content.projects) {
		if (project.employerId) expect(employers, project.title).toContain(project.employerId);
	}
});

for (const theme of ['light', 'dark']) {
	test(`${theme} PDF retains content, links, page geometry and clean surfaces`, async () => {
		const testInfo = test.info();
		const filename = theme === 'dark' ? 'resume-dark.pdf' : 'resume.pdf';
		const bytes = await readFile(`private/output/${filename}`);
		const doc = await readPdf(bytes);
		try {
			const metadata = JSON.parse(await readFile(`.resume-artifacts/${theme}.json`, 'utf8'));
			expect(doc.numPages, 'Each designed sheet must fit one A4 page').toBe(metadata.length);
			expect(doc.numPages).toBe(2);
			expect(bytes.toString('latin1').match(/\/FontName \/[^\s/]+/g)).toEqual(
				expect.arrayContaining([
					expect.stringContaining('+Inter-Regular'),
					expect.stringContaining('+MapleMono-Bold'),
					expect.stringContaining('+MapleMono-Regular')
				])
			);
			const texts: string[] = [];
			const links: string[] = [];
			for (let number = 1; number <= doc.numPages; number++) {
				const page = await doc.getPage(number);
				const viewport = page.getViewport({ scale: 1 });
				expect(viewport.width).toBeCloseTo(595, 0);
				expect(viewport.height).toBeCloseTo(842, 0);
				const text = await page.getTextContent();
				texts.push(text.items.map((item) => ('str' in item ? item.str : '')).join(' '));
				links.push(
					...(await page.getAnnotations()).map((annotation) => annotation.url).filter(Boolean)
				);
				const operations = await page.getOperatorList();
				expect(operations.fnArray.filter((op) => op === OPS.paintImageXObject)).toHaveLength(1);

				const rendered = await renderPdfPage(page);
				await testInfo.attach(`${theme}-page-${number}`, {
					body: rendered,
					contentType: 'image/png'
				});
				const geometry = metadata[number - 1];
				expect(geometry.paper).toBe(theme === 'dark' ? 'rgb(17, 17, 17)' : 'rgb(255, 255, 255)');
				expect(geometry.bodyFont).toContain('Inter');
				expect(geometry.headingFont).toContain('Maple Mono');
				const reference = await readFile(`.resume-artifacts/${geometry.background}`);
				const background = PNG.sync.read(reference);
				for (let offset = 3; offset < background.data.length; offset += 4) {
					if (background.data[offset] !== 255) throw new Error('Export background must be opaque');
				}
				const difference = compareSurfaces(rendered, reference, geometry);
				expect(difference.checked).toBeGreaterThan(20000);
				expect(
					difference.ratio,
					`${theme} page ${number}: ${JSON.stringify(difference)}`
				).toBeLessThan(0.002);
			}
			const pages = texts.map(normalize);
			expect(pages[0]).toMatch(/Professionalexperience.*FeedMe.*Mercedes-Benz.*RevenueMonster/i);
			expect(pages[1]).toMatch(
				/Experience,continued.*iFAST.*Skills&languages.*Independentprojects.*Recognition.*Education/i
			);
			const text = pages.join('');
			expect(pages[0]).toContain(normalize(content.resume.specialty));
			expect(pages[0]).toContain(normalize(content.resume.summary));
			for (const job of content.workExperience) {
				if (job.earlyCareer) {
					expect(text).not.toContain(normalize(job.company));
					continue;
				}
				expect(text).toContain(normalize(job.company));
				expect(text).toContain(normalize(job.position));
				const highlights = job.resumeHighlights ?? job.description;
				const projects = content.projects.filter((project) => project.employerId === job.id);
				const listedSkills = new Set(content.skills.flatMap((group) => group.skills));
				const stack = new Set(
					[...projects.flatMap((project) => project.technologies), ...job.technologies].filter(
						(technology) => listedSkills.has(technology)
					)
				);
				// Check the stack directly after this role's bullets, even if a skill appears elsewhere.
				expect(text).toContain(normalize(highlights.join('') + [...stack].join(' · ')));
			}
			for (const project of resumeProjects) {
				expect(pages[1]).toContain(normalize(project.title));
				expect(pages[1]).toContain(normalize(project.resumeDescription ?? project.description));
				for (const app of project.apps ?? []) {
					const link = app.liveUrl ?? app.storeUrl;
					if (link) expect(links).toContain(new URL(link).href);
				}
			}
			for (const project of content.projects.filter((project) => !project.includeInResume)) {
				expect(pages[1]).not.toContain(normalize(project.description));
			}
			const degree = content.education[0];
			expect(pages[1]).toContain(normalize(degree.degree));
			expect(pages[1]).toContain(normalize(degree.gpa!));
			for (const group of content.skills)
				for (const skill of group.skills) expect(pages[1]).toContain(normalize(skill));
			for (const activity of content.activities) {
				expect(pages[1]).toContain(normalize(activity.resumeDescription ?? activity.description));
				expect(links).toContain(activity.url);
			}
			expect(links).toContain(content.personalInfo.website);
			expect(text).toContain(normalize(content.personalInfo.name));
			expect(links).toContain(`mailto:${content.personalInfo.email}`);
			expect(links).toContain(content.personalInfo.linkedin);
			expect(links).toContain(content.personalInfo.github);
		} finally {
			await doc.cleanup();
		}
	});
}

test('both themes use the same text, type and links on each page', async () => {
	async function extract(filename: string) {
		const doc = await readPdf(await readFile(`private/output/${filename}`));
		try {
			const pages = [];
			for (let number = 1; number <= doc.numPages; number++) {
				const page = await doc.getPage(number);
				const { items, styles } = await page.getTextContent();
				pages.push({
					lines: items.flatMap((item) =>
						'str' in item && item.str.trim()
							? [[item.str, styles[item.fontName].fontFamily, item.height, item.transform]]
							: []
					),
					links: (await page.getAnnotations()).map((annotation) => annotation.url).sort()
				});
			}
			return pages;
		} finally {
			await doc.cleanup();
		}
	}
	expect(await extract('resume-dark.pdf')).toEqual(await extract('resume.pdf'));
});

test('surface comparison detects a horizontal band regression', async () => {
	const metadata = JSON.parse(await readFile('.resume-artifacts/light.json', 'utf8'));
	const geometry = metadata[0];
	const reference = await readFile(`.resume-artifacts/${geometry.background}`);
	const image = PNG.sync.read(reference);
	// Simulate an unwanted dark strip on the white page.
	for (let y = 300; y < 348; y++) {
		for (let x = 20; x < image.width - 20; x++) {
			const offset = (y * image.width + x) * 4;
			for (let channel = 0; channel < 3; channel++) image.data[offset + channel] = 0;
		}
	}
	const difference = compareSurfaces(PNG.sync.write(image), reference, geometry);
	expect(difference.ratio).toBeGreaterThan(0.002);
});
