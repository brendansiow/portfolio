// Publish the two configured downloads and keep renderer artifacts private.
import { readFile, writeFile, rename, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const content = JSON.parse(await readFile(resolve('src/lib/content/portfolio.json'), 'utf8'));
const { light, dark } = content.resume.filenames;
const safeFilename = (name) =>
	typeof name === 'string' && /^[a-z0-9][a-z0-9._-]*\.pdf$/i.test(name);
if (!safeFilename(light) || !safeFilename(dark) || light.toLowerCase() === dark.toLowerCase())
	throw new Error('Use two distinct plain PDF filenames for resume.filenames.');
const exports = [
	{ source: 'resume.pdf', filename: light },
	{ source: 'resume-dark.pdf', filename: dark }
];

const manifest = resolve('private/output/published-resume.json');
let previous = [];
try {
	const saved = JSON.parse(await readFile(manifest, 'utf8'));
	previous = saved.filenames ?? [saved.filename];
} catch (error) {
	if (error.code !== 'ENOENT') throw error;
}
for (const { source } of exports) {
	const bytes = await readFile(resolve('private/output', source));
	if (bytes.subarray(0, 5).toString() !== '%PDF-') throw new Error(`Invalid PDF: ${source}`);
	await writeFile(resolve('private/output', source + '.publish'), bytes);
}
for (const { source, filename } of exports) {
	await rename(resolve('private/output', source + '.publish'), resolve('static', filename));
	console.log(`Public resume prepared: static/${filename}`);
}
const filenames = [light, dark];
for (const previousName of previous) {
	if (safeFilename(previousName) && !filenames.includes(previousName))
		await rm(resolve('static', previousName), { force: true });
}
await writeFile(manifest, JSON.stringify({ filenames }, null, 2));
