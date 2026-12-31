<script lang="ts">
	import { portfolioData } from '$lib/data';
	import { theme } from '$lib/theme';
	import Navigation from '$lib/components/Navigation.svelte';
	import Hero from '$lib/components/Hero.svelte';
	import Projects from '$lib/components/Projects.svelte';
	import Experience from '$lib/components/Experience.svelte';
	import Skills from '$lib/components/Skills.svelte';
	import Activity from '$lib/components/Activity.svelte';
	import Contact from '$lib/components/Contact.svelte';
	import Footer from '$lib/components/Footer.svelte';
</script>

<Navigation />
<div class="page-main">
	<Hero
		data={portfolioData.personalInfo}
		experience={portfolioData.workExperience}
		resumeFilename={portfolioData.resume.filenames[$theme]}
	/>
	<section id="experience" tabindex="-1">
		<Experience data={portfolioData.workExperience} />
	</section>
	<section id="projects" tabindex="-1"><Projects data={portfolioData.projects} /></section>
	<section id="skills" tabindex="-1"><Skills data={portfolioData.skills} /></section>
	<section id="activity" tabindex="-1"><Activity /></section>
	<section id="contact" tabindex="-1"><Contact data={portfolioData.personalInfo} /></section>
	<Footer />
</div>
