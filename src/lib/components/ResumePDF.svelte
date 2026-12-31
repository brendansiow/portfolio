<script lang="ts">
	import { portfolioData, resumeProjects } from '$lib/data';
	import { Github, Globe, Linkedin } from 'lucide-svelte';
	import type { WorkExperience } from '$lib/types';

	const {
		personalInfo: person,
		resume,
		workExperience,
		education,
		skills,
		activities
	} = portfolioData;
	const career = workExperience.filter((job) => !job.earlyCareer);
	const degree = education[0];
	const metrics = /(more than 12 payment acquirers|more than 100 million records)/;
</script>

<svelte:head>
	<title>{person.name} | {person.title}</title>
</svelte:head>

{#snippet role(job: WorkExperience)}
	<article class="job">
		<div class="line">
			<h3>
				{#if job.companyUrl}<a href={job.companyUrl}>{job.company}</a>{:else}{job.company}{/if}
			</h3>
			<span class="date">{job.duration.replace(' - ', ' – ')}</span>
		</div>
		<p class="role">{job.position}</p>
		<ul>
			{#each job.resumeHighlights ?? job.description as item (item)}
				<li>
					{#each item.split(metrics) as part, index (index)}{#if index % 2}<strong>{part}</strong
							>{:else}{part}{/if}{/each}
				</li>
			{/each}
		</ul>
		<p class="stack">{job.technologies.join(' · ')}</p>
	</article>
{/snippet}

{#snippet footer(number: number)}
	<div class="sheet-footer line">
		<span>{person.name}</span>
		<span>{number} / 2</span>
	</div>
{/snippet}

<main id="resume-pdf">
	<div class="resume-sheet">
		<header>
			<div class="line masthead">
				<div>
					<h1>{person.name}</h1>
					<p class="specialty">{person.title} <span>·</span> {resume.specialty}</p>
				</div>
				<address>
					<a href={'mailto:' + person.email}>{person.email}</a>
					<a href={'tel:' + person.phone.replace(/[^+\d]/g, '')}>{person.phone}</a>
					<span>{person.shortLocation}</span>
				</address>
			</div>
			<nav aria-label="Professional links">
				<a href={person.website}><Globe size={11} aria-hidden="true" />Portfolio</a>
				<a href={person.linkedin}
					><Linkedin size={11} aria-hidden="true" />{person.linkedin
						.replace('https://www.', '')
						.replace(/\/$/, '')}</a
				>
				<a href={person.github}
					><Github size={11} aria-hidden="true" />{person.github.replace('https://', '')}</a
				>
			</nav>
		</header>
		<p class="summary">{resume.summary}</p>
		<section>
			<h2>Professional experience</h2>
			{#each career.slice(0, 3) as job (job.id)}
				{@render role(job)}
			{/each}
		</section>
		{@render footer(1)}
	</div>
	<div class="resume-sheet">
		<header class="line running-header">
			<strong>{person.name}</strong><span>{person.title}</span>
		</header>
		<section>
			<h2>Experience, continued</h2>
			{#each career.slice(3) as job (job.id)}
				{@render role(job)}
			{/each}
		</section>
		<section>
			<h2>Skills &amp; languages</h2>
			<dl>
				{#each skills as group (group.category)}
					<dt>{group.category}</dt>
					<dd>{group.skills.join(', ')}</dd>
				{/each}
			</dl>
		</section>
		<section>
			<h2>Independent projects</h2>
			{#each resumeProjects as project (project.id)}
				<article class="project">
					<div class="line">
						<h3>{project.title}</h3>
						<div class="links">
							{#each project.apps ?? [] as app (app.name)}
								<a href={app.liveUrl ?? app.storeUrl}>{app.name}</a>
							{/each}
						</div>
					</div>
					<p>{project.resumeDescription ?? project.description}</p>
					{#if project.technologies.length > 1}
						<p class="stack">{project.technologies.join(' · ')}</p>
					{/if}
				</article>
			{/each}
		</section>
		<section>
			<h2>Recognition</h2>
			{#each activities as item (item.id)}
				<p><strong><a href={item.url}>{item.title}</a> · {item.achievement}</strong></p>
				<p>{item.resumeDescription ?? item.description}</p>
			{/each}
		</section>
		<section>
			<h2>Education</h2>
			<div class="line">
				<strong>{degree.degree} · {degree.gpa}</strong>
				<span class="date">{degree.duration.replace(' - ', ' – ')}</span>
			</div>
			<p>{degree.institution}, {degree.location}</p>
		</section>
		{@render footer(2)}
	</div>
</main>

<style>
	@font-face {
		font-family: Inter;
		src: url('../../../private/resume/fonts/inter-latin-wght-normal.woff2') format('woff2');
		font-weight: 100 900;
	}
	#resume-pdf {
		--heading: #12243d;
		--divider: var(--heading);
		--accent: #1557ad;
		--secondary: #46607a;
		--rule: #cbd7e2;
		color: #24364a;
		font:
			11pt/1.44 Inter,
			sans-serif;
		font-variant-ligatures: none;
		print-color-adjust: exact;
	}
	.resume-sheet {
		width: 210mm;
		height: 296.8mm;
		background: white;
		margin: 0 auto 24px;
		padding: 34pt 38pt 24pt;
		display: flex;
		flex-direction: column;
	}
	:global(.dark) #resume-pdf {
		--heading: var(--ink);
		--accent: var(--ink);
		--secondary: var(--muted);
		--rule: var(--line);
		--divider: var(--line);
		color: color-mix(in srgb, var(--ink) 70%, var(--muted));
	}
	:global(.dark) .resume-sheet {
		background: radial-gradient(ellipse 85% 28% at 12% 0%, var(--tile), transparent), var(--paper);
	}
	nav a,
	.links a {
		text-decoration: underline;
		text-decoration-color: var(--rule);
		text-underline-offset: 2.5pt;
	}
	h1,
	h2,
	h3,
	p,
	ul,
	dl,
	dd,
	address {
		margin: 0;
		text-wrap: pretty;
	}
	h3,
	strong {
		font-family: Inter, sans-serif;
		font-weight: 680;
		color: var(--heading);
	}
	.line {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 10pt;
	}
	.masthead {
		align-items: center;
	}
	h1 {
		font: 500 34pt/1.09 var(--mono);
		letter-spacing: -0.065em;
		color: var(--heading);
	}
	.specialty {
		margin-top: 5pt;
		font-size: 12pt;
		font-weight: 550;
		color: var(--accent);
		letter-spacing: -0.02em;
	}
	.specialty span {
		margin-inline: 1pt;
	}
	address {
		display: grid;
		font-style: normal;
		font-size: 9.5pt;
		text-align: right;
		line-height: 1.53;
	}
	nav,
	.links {
		display: flex;
		gap: 14pt;
		font-weight: 550;
		color: var(--accent);
		font-size: 9.5pt;
	}
	nav {
		margin-top: 7pt;
	}
	nav a {
		display: inline-flex;
		align-items: center;
		gap: 4pt;
	}
	nav svg {
		flex-shrink: 0;
	}
	.summary {
		margin-top: 15pt;
		border-top: 1.4pt solid var(--divider);
		padding-top: 13pt;
		font-size: 11pt;
		line-height: 1.46;
	}
	section {
		margin-top: 21pt;
	}
	h2 {
		font: 700 9.5pt/1.25 var(--mono);
		color: var(--accent);
		letter-spacing: 0.09em;
		text-transform: uppercase;
		display: flex;
		align-items: center;
		gap: 11pt;
		margin-bottom: 9pt;
	}
	h2::after {
		content: '';
		flex: 1;
		border-top: 0.8pt solid var(--rule);
	}
	h3 {
		font-size: 14pt;
		letter-spacing: -0.025em;
		line-height: 1.23;
	}
	.role {
		color: var(--secondary);
		margin-top: 1pt;
		font-weight: 550;
	}
	.date {
		font-size: 9.5pt;
		color: var(--secondary);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	ul {
		margin-top: 6pt;
		padding-left: 13pt;
		list-style: disc;
	}
	li {
		padding-left: 2pt;
		text-wrap: pretty;
	}
	li::marker {
		color: var(--accent);
	}
	li + li {
		margin-top: 5pt;
	}
	.job + .job {
		margin-top: 19pt;
	}
	.running-header {
		border-bottom: 1.4pt solid var(--divider);
		padding-bottom: 9pt;
		color: var(--secondary);
		font-size: 10pt;
	}
	.running-header strong {
		font: 500 15pt/1.44 var(--mono);
		letter-spacing: -0.055em;
	}
	dl {
		display: grid;
		grid-template-columns: max-content 1fr;
		gap: 5pt 17pt;
		font-size: 10pt;
	}
	dt {
		font-weight: 600;
		color: var(--heading);
	}
	.project + .project {
		margin-top: 16pt;
	}
	.project h3 {
		font-size: 12pt;
	}
	.project p {
		margin-top: 3pt;
	}
	.stack {
		margin-top: 6pt;
		font-size: 9.5pt;
		color: var(--secondary);
	}
	.sheet-footer {
		margin-top: auto;
		border-top: 0.75pt solid var(--rule);
		padding-top: 7pt;
		color: var(--secondary);
		font: 400 8.5pt/1.3 var(--mono);
	}
	@page resume {
		size: A4;
		margin: 0;
	}
	@media print {
		.resume-sheet {
			page: resume;
			margin: 0;
			break-after: page;
		}
		.resume-sheet:last-child {
			break-after: auto;
		}
	}
</style>
