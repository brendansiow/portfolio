<script lang="ts">
	import { portfolioData } from '$lib/data';
	import { Github, Linkedin } from 'lucide-svelte';
	const { personalInfo } = portfolioData;
</script>

<footer class="shell">
	<span class="copyright"
		>© {new Date().getFullYear()} {personalInfo.name}.<br />{personalInfo.shortLocation}</span
	>
	<div>
		<a href={personalInfo.github} target="_blank" rel="noopener noreferrer"
			><Github size={14} aria-hidden="true" />GitHub</a
		><a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer"
			><Linkedin size={14} aria-hidden="true" />LinkedIn</a
		><a href="#top">Back to top ↑</a>
	</div>
</footer>
