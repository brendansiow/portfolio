import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

const run = promisify(execFile);

export default defineConfig({
	plugins: [
		sveltekit(),
		{
			name: 'refresh-resume',
			configureServer(server) {
				const content = resolve('src/lib/content/portfolio.json');
				let building = false;
				let pending = false;
				server.watcher.on('change', async (file) => {
					if (file !== content) return;
					pending = true;
					if (building) return;
					building = true;
					// A save during PDF export needs one more pass with the latest content.
					while (pending) {
						pending = false;
						try {
							await run('npm', ['run', 'prepare:resume']);
							server.config.logger.info('Light and dark resumes updated.');
						} catch (error) {
							server.config.logger.error(String(error));
						}
					}
					building = false;
				});
			}
		}
	],
	server: {
		host: '0.0.0.0',
		allowedHosts: true
	},
	define: {
		self: 'globalThis'
	}
});
