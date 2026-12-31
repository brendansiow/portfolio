<script lang="ts">
	import type { PersonalInfo } from '$lib/types';
	import { ArrowUpRight, Github, Linkedin } from 'lucide-svelte';
	let { data }: { data: PersonalInfo } = $props();
</script>

<div class="shell">
	<div class="contact-section">
		<div>
			<span class="eyebrow">05 / Get in touch</span>
			<h2>Let’s build<br />something useful.</h2>
			<p>Have a project, a role, or a question in mind? Let’s talk.</p>
			<div class="contact-links">
				<a href={data.linkedin} target="_blank" rel="noopener noreferrer"
					><Linkedin size={16} aria-hidden="true" />LinkedIn</a
				><a href={data.github} target="_blank" rel="noopener noreferrer"
					><Github size={16} aria-hidden="true" />GitHub</a
				>
			</div>
			<span class="contact-email">{data.email}</span>
		</div>
		<div class="contact-aside">
			<p class="contact-status"><span class="dot"></span>{data.availability}</p>
			<p class="contact-note">
				Based in {data.shortLocation}. Happy to talk about payments, backend systems, or product
				engineering.
			</p>
			<a class="button primary" href={`mailto:${data.email}`}
				>Email me <ArrowUpRight size={18} aria-hidden="true" /></a
			>
		</div>
	</div>
</div>
