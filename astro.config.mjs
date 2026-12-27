// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { SITE_URL } from './src/site-url.mjs';

// https://astro.build/config
export default defineConfig({
	site: SITE_URL,
	integrations: [
		starlight({
			title: 'Team 4405 Software',
			logo: {
				light: './src/assets/branding/team-4405-mark-light.svg',
				dark: './src/assets/branding/team-4405-mark-dark.svg',
				alt: 'The Atoms Family',
			},
			description: 'How FRC Team 4405 sets up, calibrates and tests its robot software and hardware.',
			customCss: ['./src/styles/custom.css'],
			components: {
				Footer: './src/components/SiteFooter.astro',
				Hero: './src/components/Hero.astro',
				PageTitle: './src/components/PageTitle.astro',
			},
			tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 2 },
			lastUpdated: false,
			pagination: false,
			sidebar: [
				{ label: 'Home', link: '/' },
				{ label: 'Procedures', items: ['procedures/set-up-your-laptop', 'procedures/set-up-a-systemcore', 'procedures/new-motor-controller', 'procedures/swerve-offsets-and-drivetrain-check'] },
				{ label: 'Bench exercises', items: ['bench-exercises/read-the-onboard-gyro', 'bench-exercises/run-a-motor-from-our-code', 'bench-exercises/hold-a-set-speed'] },
				{ label: 'Lessons', items: ['lessons/work-together-in-git', 'lessons/set-up-base-robot-code', 'lessons/make-a-new-subsystem', 'lessons/find-a-problem-using-a-log', 'lessons/build-a-driver-dashboard', 'lessons/connect-the-dashboard-to-our-code'] },
				'learn-java',
				{ slug: 'cameras-and-photonvision', badge: 'Not written yet' },
			],
		}),
	],
});
