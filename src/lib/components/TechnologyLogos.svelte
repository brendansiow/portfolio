<script lang="ts">
	import { base } from '$app/paths';

	let { technologies }: { technologies: string[] } = $props();

	const logos: Record<string, string> = {
		Golang: 'technologies/go',
		Flutter: 'skills/flutter',
		Vue: 'technologies/vuedotjs',
		'Node.js': 'technologies/nodedotjs',
		MongoDB: 'technologies/mongodb',
		OpenSearch: 'technologies/opensearch',
		Kubernetes: 'skills/kubernetes',
		Datadog: 'technologies/datadog',
		PostgreSQL: 'skills/postgresql',
		'Azure Event Hubs': 'technologies/azure-event-hubs',
		React: 'skills/react',
		MySQL: 'skills/mysql',
		'Spring Boot': 'technologies/springboot',
		Hibernate: 'skills/hibernate',
		Jenkins: 'skills/jenkins',
		'Angular 8': 'skills/angular',
		'Java Spring': 'skills/spring',
		'Ng-Zorro': 'technologies/ng-zorro',
		NGXS: 'technologies/ngxs',
		SvelteKit: 'skills/svelte',
		TypeScript: 'skills/typescript',
		'Tailwind CSS': 'technologies/tailwindcss',
		'Kotlin Multiplatform': 'technologies/kotlin',
		SwiftUI: 'technologies/swift',
		'Jetpack Compose': 'technologies/jetpackcompose',
		Supabase: 'technologies/supabase'
	};
	const visibleTechnologies = $derived(technologies.filter((technology) => logos[technology]));
</script>

{#if visibleTechnologies.length}
	<ul class="technology-logos" aria-label="Project technologies">
		{#each visibleTechnologies as technology (technology)}
			<li title={technology}>
				<img
					class:muted-brand={['NGXS', 'OpenSearch', 'Datadog'].includes(technology)}
					src={`${base}/assets/${logos[technology]}.svg`}
					alt={technology}
					width={technology === 'NGXS' ? 40 : 20}
					height="20"
					loading="lazy"
					decoding="async"
				/>
			</li>
		{/each}
	</ul>
{/if}

<style>
	.technology-logos {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 14px;
		margin: 24px 0 0;
		padding: 0;
		list-style: none;
		color: var(--ink);
	}
	:global(.case-bottom) .technology-logos {
		margin-top: 0;
		column-gap: 10px;
	}
	li {
		display: flex;
		align-items: center;
		min-height: 24px;
	}
	img {
		display: block;
		height: 20px;
		object-fit: contain;
	}
	:global(.dark) img.muted-brand {
		filter: brightness(1.6);
	}
</style>
