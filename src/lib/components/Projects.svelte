<script lang="ts">
	import { base } from '$app/paths';
	import AppProject from '$lib/components/AppProject.svelte';
	import CompanyLogo from '$lib/components/CompanyLogo.svelte';
	import TechnologyLogos from '$lib/components/TechnologyLogos.svelte';
	import type { Project } from '$lib/types';
	import { ArrowUpRight, ChevronDown, Github, Expand } from 'lucide-svelte';
	let { data }: { data: Project[] } = $props();
	const featured = $derived(data.filter((project) => project.featured));
	const mobileProjects = $derived(data.filter((project) => project.apps?.length));
	const others = $derived(data.filter((project) => !project.featured && !project.apps?.length));
</script>

<div class="shell section">
	<div class="section-head">
		<div>
			<span class="eyebrow">02 / Selected work</span>
			<h2>What I’ve built.</h2>
		</div>
	</div>
	<div class="case-grid">
		{#each featured as project (project.id)}
			<article class="case-card glass">
				<div class="case-top">
					{#if project.logoUrl}
						<div class="case-logo" aria-hidden="true">
							<CompanyLogo src={project.logoUrl} darkSrc={project.logoDarkUrl} />
						</div>
					{/if}
				</div>
				<h3>{project.title}</h3>
				<p class="case-description">{project.description}</p>
				{#if project.imageUrl}
					<a
						class="case-media"
						href={`${base}/${project.imageUrl}`}
						target="_blank"
						rel="noopener noreferrer"
						aria-label={`View ${project.title} full size (opens in a new tab)`}
					>
						<img
							src={`${base}/${project.imageUrl}`}
							alt={project.imageAlt ?? `${project.title} preview`}
							loading="lazy"
							decoding="async"
						/>
						<span><Expand size={16} aria-hidden="true" /></span>
					</a>
				{/if}
				<div class="case-bottom">
					<TechnologyLogos technologies={project.technologies} />
					{#if project.liveUrl}<a
							class="case-link"
							aria-label={`${project.title}: ${project.linkLabel ?? 'company website'} (opens in a new tab)`}
							href={project.liveUrl}
							target="_blank"
							rel="noopener noreferrer"
							>{project.linkLabel ?? 'Company website'}
							<ArrowUpRight size={16} aria-hidden="true" /></a
						>{/if}
					{#if project.appStoreUrl}<a
							href={project.appStoreUrl}
							target="_blank"
							rel="noopener noreferrer"
							aria-label={`${project.title}: App Store (opens in a new tab)`}
							>App Store <ArrowUpRight size={16} aria-hidden="true" /></a
						>{/if}
				</div>
			</article>
		{/each}
	</div>

	{#if mobileProjects.length}
		<div class="mobile-projects">
			{#each mobileProjects as project (project.id)}<AppProject {project} />{/each}
		</div>
	{/if}

	{#if others.length}
		<details class="more-work-disclosure">
			<summary
				><span>More projects <span class="project-count">{others.length}</span></span><ChevronDown
					size={20}
					aria-hidden="true"
				/></summary
			>
			<div class="more-work">
				{#each others as project (project.id)}<article class="project-note">
						<h3>{project.title}</h3>
						<p>{project.description}</p>
						<TechnologyLogos technologies={project.technologies} />
						<div class="project-links">
							{#if project.liveUrl}<a
									href={project.liveUrl}
									target="_blank"
									rel="noopener noreferrer"
									aria-label={`${project.title}: live site (opens in a new tab)`}
									>Live site <ArrowUpRight size={16} aria-hidden="true" /></a
								>{/if}
							{#if project.githubUrl}<a
									href={project.githubUrl}
									target="_blank"
									rel="noopener noreferrer"
									aria-label={`${project.title}: source code (opens in a new tab)`}
									><Github size={16} aria-hidden="true" />Source code <ArrowUpRight
										size={16}
										aria-hidden="true"
									/></a
								>{/if}{#if project.storeUrl}<a
									href={project.storeUrl}
									target="_blank"
									rel="noopener noreferrer"
									aria-label={`${project.title}: Google Play (opens in a new tab)`}
									>Google Play <ArrowUpRight size={16} aria-hidden="true" /></a
								>{/if}
							{#if project.appStoreUrl}<a
									href={project.appStoreUrl}
									target="_blank"
									rel="noopener noreferrer"
									aria-label={`${project.title}: App Store (opens in a new tab)`}
									>App Store <ArrowUpRight size={16} aria-hidden="true" /></a
								>{/if}
						</div>
					</article>{/each}
			</div>
		</details>
	{/if}
</div>
