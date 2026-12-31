import content from '$lib/content/portfolio.json';
import type { PortfolioData } from '$lib/types';

const data: PortfolioData = content;

// The Experience section and both PDFs share each employer's combined stack.
export const portfolioData: PortfolioData = {
	...data,
	workExperience: data.workExperience.map((job) => {
		const projectTechnologies = data.projects
			.filter((project) => project.employerId === job.id)
			.flatMap((project) => project.technologies);
		return { ...job, technologies: [...new Set([...projectTechnologies, ...job.technologies])] };
	})
};

export const resumeProjects = portfolioData.projects.filter((project) => project.includeInResume);
