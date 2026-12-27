// Builds the real site into a temporary folder and reads the pages a visitor gets.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';

const root = fileURLToPath(new URL('..', import.meta.url));
let dir;
let home;

before(async () => {
	dir = await mkdtemp(join(tmpdir(), 'team4405-software-'));
	const astro = join(root, 'node_modules/astro/bin/astro.mjs');
	execFileSync(process.execPath, [astro, 'build', '--outDir', dir], { cwd: root, stdio: 'pipe' });
	home = await readPage('index.html');
});
after(() => rm(dir, { recursive: true, force: true }));

const readPage = async (file) => load(await readFile(join(dir, file), 'utf8'));
// The build turns straight apostrophes into curly ones.
const text = (element) => element.text().replace(/\s+/g, ' ').replaceAll('’', "'").trim();
const sentencesOf = async (file) => {
	const page = await readPage(file);
	const blocks = page('main :is(p, li, td, th)').get().filter((block) => !page(block).find('p, li').length);
	return blocks.flatMap((block) => text(page(block)).split(/(?<=[.!?:]) /));
};

/** The first list after a heading, such as the steps of a section. */
const listAfter = (page, heading) => page(heading).parent().nextAll('ol, ul, .sl-steps').first();

/** Each position was found (not -1), and they go up. */
const assertInOrder = (positions, missing) => {
	assert.ok(!positions.includes(-1), missing);
	assert.deepEqual(positions, positions.toSorted((a, b) => a - b));
};

/** A sentence that matches every `warning` pattern comes before the first one that matches `action`. */
const assertWarnsBefore = async (file, warning, action) => {
	const sentences = await sentencesOf(file);
	const warned = sentences.findIndex((sentence) => warning.every((idea) => idea.test(sentence)));
	const acted = sentences.findIndex((sentence) => action.test(sentence));
	assert.ok(warned !== -1, `no warning: ${warning}`);
	assert.ok(acted !== -1, `no step: ${action}`);
	assert.ok(warned < acted, `the warning comes after ${action}`);
};

test('the home page says what the site covers', () => {
	const main = text(home('main'));
	for (const kind of ['Procedures', 'Bench exercises', 'Lessons']) assert.ok(main.includes(kind), kind);
});

test("the home page says this is one team's way of working and not official guidance", () => {
	const main = text(home('main'));
	assert.match(main, /one team's way of working/i);
	assert.match(main, /not official guidance/i);
});

test('the home page links to the CAD site', () => {
	assert.ok(home('main a[href="https://team4405-cad.netlify.app/"]').length > 0);
});

test('the home page intro starts closed, and has a button to skip it and a button to play it', () => {
	const intro = home('#home-intro');
	assert.equal(intro.attr('popover'), 'manual');
	assert.equal(text(intro.find('button[type="button"]')), 'Skip intro');
	assert.equal(text(home('main button#play-home-intro')), 'Play the intro');
});

test('the page is complete under the intro, with its logo, heading and buttons', () => {
	for (const part of ['.hero > img[alt*="Team 4405"]', '.hero h1', '.hero a[href="/procedures/set-up-your-laptop/"]']) {
		assert.ok(home(part).length > 0, part);
		assert.equal(home(`#home-intro ${part}`).length, 0, part);
	}
});

test('only the home page has the intro', async () => {
	const files = (await readdir(dir, { recursive: true })).filter((file) => file.endsWith('.html'));
	const pages = await Promise.all(files.map(async (file) => [file, await readPage(file)]));
	assert.deepEqual(pages.filter(([, page]) => page('#home-intro').length > 0).map(([file]) => file), ['index.html']);
});

test('Learn Java links to all three courses, with Java Koans first', async () => {
	const page = await readPage('learn-java/index.html');
	const courses = ['github.com/jletroui/FrcJavaKoans', 'www.codecademy.com/learn/learn-java', 'codingbat.com/java'];
	const links = page('main a[href]').get().map((link) => page(link).attr('href'));
	const positions = courses.map((course) => links.findIndex((href) => href.startsWith(`https://${course}`)));
	assertInOrder(positions, `missing a course: ${links}`);
});

test('Learn Java says who each course suits and what is free', async () => {
	const page = await readPage('learn-java/index.html');
	for (const label of ['Good for:', "What's free:"]) {
		const labels = page('main strong').filter((_, element) => text(page(element)) === label);
		assert.equal(labels.length, 3, label);
	}
});

test('the cameras page is marked as not written yet and links to the PhotonVision docs', async () => {
	const page = await readPage('cameras-and-photonvision/index.html');
	assert.match(text(page('main aside').first()), /not written yet/i);
	assert.ok(page('main a[href="https://docs.photonvision.org/"]').length > 0);
});

test('a visitor can reach both pages from the menu, and Learn Java from the home page', async () => {
	const page = await readPage('learn-java/index.html');
	for (const address of ['/learn-java/', '/cameras-and-photonvision/']) {
		assert.equal(page(`nav.sidebar a[href="${address}"]`).length, 1, address);
	}
	assert.ok(home('main a[href="/learn-java/"]').length > 0);
});

const newMotorController = 'procedures/new-motor-controller/index.html';
const laptop = 'procedures/set-up-your-laptop/index.html';
const laptopAddress = '/procedures/set-up-your-laptop/';

const assertMenuOrder = async (file, expected) => {
	const page = await readPage(file);
	const addresses = page('nav.sidebar a[href]').get().map((link) => page(link).attr('href'));
	const positions = expected.map((address) => addresses.indexOf(address));
	assertInOrder(positions, `missing from the menu: ${addresses}`);
};

test('the laptop page is in the menu, after Home and before the new motor controller page', async () => {
	await assertMenuOrder(laptop, ['/', laptopAddress, '/procedures/new-motor-controller/']);
});

test('the laptop page gives the oldest Windows and macOS that work before it links to a download', async () => {
	const html = (await readPage(laptop))('main').html();
	const firstDownload = html.search(/href="[^"]*(releases\/tag|\/download|git-scm\.com\/install\/windows|apps\.microsoft\.com)/);
	assert.ok(firstDownload !== -1, 'no download link');
	for (const system of [/Windows 11/, /macOS 15/]) {
		const position = html.search(system);
		assert.ok(position !== -1 && position < firstDownload, `${system} comes after a download`);
	}
});

test('the laptop page covers the three Mac permissions the Driver Station needs', async () => {
	const main = text((await readPage(laptop))('main'));
	for (const permission of [/Input Monitoring/i, /Local Network/i, /data from other apps/i]) assert.match(main, permission);
});

test('the laptop page says not to draw 2027 paths in PathPlanner yet', async () => {
	const sentences = await sentencesOf(laptop);
	assert.ok(sentences.some((sentence) => /\b(don't|do not|never|wait)\b/i.test(sentence) && /\bpaths?\b/i.test(sentence) && /2027/.test(sentence)));
});

test('the laptop page keeps GitHub accounts private and safe', async () => {
	const main = text((await readPage(laptop))('main'));
	for (const idea of [/\b13\b/, /full name/i, /two-factor/i, /recovery codes/i, /noreply/i]) assert.match(main, idea);
});

test("the laptop page links to REV's download page", async () => {
	const page = await readPage(laptop);
	assert.ok(page('main a[href^="https://rhc2.revrobotics.com/"]').length > 0);
});

test('other pages send students to the laptop page for the apps it installs', async () => {
	const motorPage = await readPage(newMotorController);
	assert.ok(motorPage(`main a[href="${laptopAddress}#install-rev-hardware-client-2"]`).length > 0, 'REV Hardware Client 2');
	const javaPage = await readPage('learn-java/index.html');
	assert.ok(javaPage(`main a[href="${laptopAddress}#install-wpilib-2027"]`).length > 0, 'WPILib 2027');
});

test('the new motor controller page is in the menu, after Home and before Learn Java', async () => {
	await assertMenuOrder(newMotorController, ['/', '/procedures/new-motor-controller/', '/learn-java/']);
});

// The next tests look for ideas, not exact words, because another writer's page may replace this one.
test('the new motor controller page covers both controllers', async () => {
	const page = await readPage(newMotorController);
	for (const controller of [/SPARK MAX/i, /SPARK Flex/i]) assert.match(text(page('main')), controller);
});

test('the new motor controller page says to keep the shaft bare before it says to run the motor', async () => {
	await assertWarnsBefore(newMotorController, [/shaft/i, /\b(nothing|bare|empty|everything off|no gear)\b/i], /Run Motor/);
});

test("the new motor controller page says a current limit set only in the app won't last", async () => {
	const sentences = await sentencesOf(newMotorController);
	// "Won't last" and "is lost" both say it. "Will last" and "is never lost" say the opposite.
	const wontLast = /(\b(not|never|cannot|no longer)|n't)(\s+\w+){0,2}\s+(last|stay|stick|keep|kept|remain|survive|permanent)\b/i;
	const goesAway = /(?<!(\b(not|never|cannot|no longer)|n't)\s+(\w+\s+){0,2})\b(lost|loses?|erase[sd]?|wipe[sd]?|resets?|overwrit\w+|replace[sd]?|disappears?|temporary|goes (away|back)|only until)\b/i;
	const saysSo = (sentence) => wontLast.test(sentence) || goesAway.test(sentence);
	assert.ok(sentences.some((sentence) => /limit/i.test(sentence) && /REV Hardware Client|the app/i.test(sentence) && saysSo(sentence)));
});

test('the new motor controller page gives 20 A for a NEO 550 and 50 A for the drive', async () => {
	const page = await readPage(newMotorController);
	const entries = page('main :is(tr, li, p)').get().map((entry) => text(page(entry)));
	for (const [motor, limit] of [[/NEO 550/, /\b20 ?A\b/], [/\bdrive\b/i, /\b50 ?A\b/]]) {
		assert.ok(entries.some((entry) => motor.test(entry) && limit.test(entry)), `${motor} with ${limit}`);
	}
});

const systemcore = 'procedures/set-up-a-systemcore/index.html';
const systemcoreAddress = '/procedures/set-up-a-systemcore/';

test('the Systemcore page is in the menu, after the laptop page and before Learn Java', async () => {
	await assertMenuOrder(systemcore, [laptopAddress, systemcoreAddress, '/learn-java/']);
});

test('the Systemcore page puts the image, WPILib and Driver Station versions in one table, each with its source', async () => {
	const page = await readPage(systemcore);
	const versions = page('main table').first();
	for (const source of ['LimelightVision/systemcore-os-public', 'wpilibsuite/allwpilib', 'wpilibsuite/FirstDriverStation-Public']) {
		const row = versions.find('tr').filter((_, element) => page(element).find(`a[href*="github.com/${source}/releases"]`).length > 0);
		assert.equal(row.length, 1, source);
		assert.match(text(row), /2027\.1.*20\d\d/, `no version and date: ${source}`);
	}
});

test('the Systemcore page says never to power it through a regulator before it wires anything', async () => {
	await assertWarnsBefore(systemcore, [/\b(never|don't|do not|not)\b/i, /regulator/i], /push the red wire/i);
});

test('the Systemcore page sends students to the season materials for the fuse and wire size', async () => {
	const page = await readPage(systemcore);
	assert.ok(page('main a[href="https://www.firstinspires.org/resources/library/frc/season-materials"]').length > 0);
	assert.ok((await sentencesOf(systemcore)).some((sentence) => /manual/i.test(sentence) && /wire/i.test(sentence) && /breaker|fuse/i.test(sentence)));
});

test('the Systemcore page says not to cut the power before it starts the update', async () => {
	await assertWarnsBefore(systemcore, [/\b(never|don't|do not)\b/i, /power|unplug/i, /updat/i], /click flash update/i);
});

test('the Systemcore page checks that nothing else is plugged in, and says how to stop, before it enables', async () => {
	const page = await readPage(systemcore);
	const steps = listAfter(page, '#run-it-from-the-driver-station').children('li').get().map((step) => text(page(step)));
	const enable = steps.findIndex((step) => /^click enable\b/i.test(step));
	assert.ok(enable !== -1, 'no step that enables');
	const before = steps.slice(0, enable);
	assert.ok(before.some((step) => /\b(only|nothing)\b/i.test(step) && /plugged in|connected/i.test(step)), 'does not check for other parts');
	assert.ok(before.some((step) => /\benter\b/i.test(step) && /spacebar/i.test(step)), 'does not say how to stop');
});

test('the Systemcore page links to the laptop page for WPILib and the Driver Station', async () => {
	const page = await readPage(systemcore);
	for (const section of ['install-wpilib-2027', 'install-the-driver-station']) {
		assert.ok(page(`main a[href="${laptopAddress}#${section}"]`).length > 0, section);
	}
});

test('the Systemcore page fixes a blocked deploy on a Mac by allowing every copy of VS Code', async () => {
	const page = await readPage(systemcore);
	const fixes = listAfter(page, '#if-it-doesnt-work').children('li').get().map((fix) => text(page(fix)));
	assert.ok(fixes.some((fix) => /deploy/i.test(fix) && /local network/i.test(fix) && /\b(every|all|both|each)\b.*Visual Studio Code/i.test(fix)));
});

const lessons = ['work-together-in-git', 'set-up-base-robot-code', 'make-a-new-subsystem', 'find-a-problem-using-a-log', 'build-a-driver-dashboard', 'connect-the-dashboard-to-our-code'];

test('the six lessons are in the menu in order, after the procedures and before Learn Java', async () => {
	await assertMenuOrder('learn-java/index.html', ['/procedures/new-motor-controller/', ...lessons.map((name) => `/lessons/${name}/`), '/learn-java/']);
});

const handsOn = ['procedures/new-motor-controller', 'procedures/swerve-offsets-and-drivetrain-check', 'procedures/set-up-a-systemcore', 'bench-exercises/run-a-motor-from-our-code', 'bench-exercises/hold-a-set-speed', 'bench-exercises/read-the-onboard-gyro'];

test('every page with a battery, a motor or a robot starts its safety rules with a mentor being present', async () => {
	for (const name of handsOn) {
		const page = await readPage(`${name}/index.html`);
		assert.match(text(listAfter(page, '#safety').children('li').first()), /mentor is always present/i, name);
	}
});

const gitLesson = 'lessons/work-together-in-git/index.html';

test('the Git lesson says what never goes in a public repository, and who to tell, before the first commit', async () => {
	const firstCommit = /^Click Commit\.$/;
	await assertWarnsBefore(gitLesson, [/\bnever\b/i, /robot code/i, /robot values/i, /strategy/i, /public repository/i], firstCommit);
	await assertWarnsBefore(gitLesson, [/tell the software mentor/i, /at once|right away|immediately/i], firstCommit);
});

test('the Git lesson lists what never to commit to any repository', async () => {
	const list = text(listAfter(await readPage(gitLesson), '#what-never-to-commit'));
	for (const idea of [/password/i, /login/i, /\bkeys?\b/i, /personal/i, /build output/i]) assert.match(list, idea);
});

test('the Git lesson has a part for each student in both the sections that merge a change', async () => {
	const page = await readPage(gitLesson);
	for (const section of ['#merge-the-first-change', '#merge-the-second-change']) {
		const steps = text(listAfter(page, section));
		for (const student of ['Student A:', 'Student B:']) assert.ok(steps.includes(student), `${section} ${student}`);
	}
});

test('the Git lesson never gives the address of a repository, because the practice one is private', async () => {
	// The HTML has the links, the text and what the copy buttons copy.
	const html = (await readPage(gitLesson))('main').html();
	assert.doesNotMatch(html.replaceAll('docs.github.com', ''), /github\.com|git@/i);
});

const baseCode = 'lessons/set-up-base-robot-code/index.html';

test("the base code lesson links to AdvantageKit's template and to the laptop page for WPILib 2026", async () => {
	const page = await readPage(baseCode);
	assert.ok(page('main a[href$="/AdvantageKit_SparkSwerveTemplate.zip"]').length > 0, 'template');
	assert.ok(page(`main a[href="${laptopAddress}#install-wpilib-2026"]`).length > 0, 'WPILib 2026');
});

test('the base code lesson says not to deploy the template before it opens the project', async () => {
	await assertWarnsBefore(baseCode, [/\b(don't|do not|never)\b/i, /\bdeploy\b/i], /Open Folder/i);
});

test('the base code lesson follows the joystick through each file in order', async () => {
	const page = await readPage(baseCode);
	const steps = text(listAfter(page, '#follow-a-joystick-movement'));
	const files = ['Robot', 'RobotContainer', 'DriveCommands', 'Drive', 'Module', 'ModuleIO', 'ModuleIOSim'];
	const positions = files.map((file) => steps.search(new RegExp(`\\b${file}\\.java`)));
	assertInOrder(positions, `missing a file: ${positions}`);
});

const subsystemLesson = 'lessons/make-a-new-subsystem/index.html';

/** The snippet file, the way a student gets it from the copy button. */
const readSnippets = async () => {
	const page = await readPage(subsystemLesson);
	const copied = page('main button[data-code*="TM_FILENAME_BASE"]').attr('data-code');
	assert.ok(copied, 'no snippet file with a copy button');
	// The copy button's data has a delete character in place of each new line.
	return Object.values(JSON.parse(copied.replaceAll('\u007f', '\n')));
};

/** Fills in a snippet for one file name. It knows only the parts of VS Code's snippet language that ours use. */
const fillIn = ({ body }, fileName) =>
	body.join('\n').replace(/\$\{TM_FILENAME_BASE\/(.*?)\/(\$\{1:\/downcase\})?\/\}/g, (_, pattern, downcase) =>
		fileName.replace(new RegExp(pattern), (match, first) => (downcase ? first.toLowerCase() : '')),
	);

test('one subsystem name fills in all four files of the subsystem lesson', async () => {
	const snippets = await readSnippets();
	assert.equal(snippets.length, 4);
	const types = [
		['ConveyorBeltIO', 'interface ConveyorBeltIO {'],
		['ConveyorBeltIOSim', 'class ConveyorBeltIOSim implements ConveyorBeltIO {'],
		['ConveyorBeltIOSpark', 'class ConveyorBeltIOSpark implements ConveyorBeltIO {'],
		['ConveyorBelt', 'class ConveyorBelt extends SubsystemBase {'],
	];
	for (const [fileName, type] of types) {
		const files = snippets.map((snippet) => fillIn(snippet, fileName));
		const file = files.find((code) => code.includes(`public ${type}`));
		assert.ok(file, `no snippet makes: ${type}`);
		assert.match(file, /^package frc\.robot\.subsystems\.conveyorbelt;\n/);
		assert.doesNotMatch(file, /\$|TM_/);
	}
});

test('each file in the subsystem lesson is filled in by its own snippet', async () => {
	const page = await readPage(subsystemLesson);
	const steps = page('main ol > li').get().map((step) => text(page(step)));
	const snippets = await readSnippets();
	const anyPrefix = new RegExp(`\\b(${snippets.map((snippet) => snippet.prefix).join('|')})\\b`);
	for (const fileName of ['ConveyorIO', 'ConveyorIOSim', 'ConveyorIOSpark', 'Conveyor']) {
		const { prefix, scope } = snippets.find((snippet) => new RegExp(`^public \\w+ ${fileName} `, 'm').test(fillIn(snippet, fileName)));
		assert.equal(scope, 'java');
		const made = steps.findIndex((step) => new RegExp(`\\b${fileName}\\.java`).test(step));
		assert.ok(made !== -1, `no step makes ${fileName}.java`);
		assert.equal(steps.slice(made).find((step) => anyPrefix.test(step))?.match(anyPrefix)[1], prefix, fileName);
	}
});

test('the subsystem lesson says never to deploy before it makes the SPARK version', async () => {
	await assertWarnsBefore(subsystemLesson, [/\b(don't|do not|never)\b/i, /\bdeploy\b/i], /IOSpark\.java/);
});

const logLesson = 'lessons/find-a-problem-using-a-log/index.html';

test('the log lesson says to keep our logs private before it downloads one from a robot', async () => {
	await assertWarnsBefore(logLesson, [/\b(don't|do not|never|keep)\b/i, /\blogs?\b/i, /\b(public|private|post)/i], /Download Logs/);
});

test('the log lesson folds away the cause of the broken run', async () => {
	const page = await readPage(logLesson);
	const cause = /0\.00789/;
	assert.match(text(page('main details')), cause);
	page('main details').remove();
	assert.doesNotMatch(text(page('main')), cause);
});

const dashboardLesson = 'lessons/build-a-driver-dashboard/index.html';

test('the dashboard lesson says how to change the address back for a real robot, before it goes on', async () => {
	const main = text((await readPage(dashboardLesson))('main'));
	const steps = [main.indexOf('pick localhost (127.0.0.1)'), main.indexOf('Change IP Address Mode back to Driver Station'), main.indexOf('Click Add Widget')];
	assertInOrder(steps, `missing a step: ${steps}`);
});

test("the dashboard lesson's table names the four wheels in the same order as the template", async () => {
	const page = await readPage(dashboardLesson);
	const rows = page('main tbody tr').get().map((row) => text(page(row)));
	assert.deepEqual(rows, ['Module0 Front Left', 'Module1 Front Right', 'Module2 Back Left', 'Module3 Back Right']);
});

test("the dashboard lesson says a green box doesn't prove a motor works", async () => {
	assert.match(text((await readPage(dashboardLesson))('main')), /Green (doesn't|does not) prove/);
});

// The simulation shows the Teleop clock button only while Robot State is Disconnected.
test('the dashboard lesson clicks Disconnected each time, just before it sets the match clock', async () => {
	const main = text((await readPage(dashboardLesson))('main'));
	const clicks = [...main.matchAll(/(Disconnected|Disabled|Autonomous|Teleoperated)(?:(?!Disconnected|Disabled|Autonomous|Teleoperated).)*?Teleop\*? beside Match Time/g)];
	assert.equal(clicks.length, 3);
	for (const [words, state] of clicks) assert.equal(state, 'Disconnected', words);
});

const dashboardCodeLesson = 'lessons/connect-the-dashboard-to-our-code/index.html';

test('the dashboard code lesson says never to deploy, and to keep our layout private, before its first step', async () => {
	const firstStep = /Go to File/;
	await assertWarnsBefore(dashboardCodeLesson, [/\bnever\b/i, /\bdeploy\b/i], firstStep);
	await assertWarnsBefore(dashboardCodeLesson, [/\blayout\b/i, /\bprivate\b/i], firstStep);
});

test('the dashboard code lesson switches only to tabs that the dashboard lesson has', async () => {
	const code = (await readPage(dashboardCodeLesson))('main pre').text();
	const names = [...code.matchAll(/selectTab\("([^"]+)"\)/g)].map((match) => match[1]);
	assert.deepEqual(names, ['Autonomous', 'Teleoperated']);
	const lesson = text((await readPage(dashboardLesson))('main'));
	for (const name of names) assert.ok(lesson.includes(`click the ${name} tab`), name);
});

test('the dashboard code lesson zeroes the gyro while disabled, and says which way to point a real robot', async () => {
	const page = await readPage(dashboardCodeLesson);
	const section = page('#zero-the-gyro-from-the-dashboard').parent().nextUntil('.sl-heading-wrapper');
	assert.match(section.find('pre').text(), /setPose\([\s\S]*kZero[\s\S]*ignoringDisable\(true\)/);
	assert.match(text(section), /away from the blue alliance's wall.*red alliance/);
});

test('the dashboard code lesson puts the pretend motor back after it unplugs it', async () => {
	const steps = text((await readPage(dashboardCodeLesson))('main'));
	assertInOrder([steps.indexOf('inputs.connected = false;'), steps.indexOf('change false back to true')], 'never unplugged, or never put back');
});

test('the dashboard code lesson keeps the robot disabled in the section that uses a real one', async () => {
	const page = await readPage(dashboardCodeLesson);
	const section = text(page('#use-it-with-the-2026-robot').parent().nextUntil('.sl-heading-wrapper'));
	assert.match(section, /Keep the robot disabled/);
	assert.match(section, /Don't deploy/);
});

test("the dashboard code lesson keeps a copy of the laptop's layout before it downloads over it", async () => {
	const page = await readPage(dashboardCodeLesson);
	const section = text(page('#use-it-with-the-2026-robot').parent().nextUntil('.sl-heading-wrapper'));
	assertInOrder([section.indexOf('Save As'), section.indexOf('Download From Robot'), section.indexOf('Full Reload')], 'no copy, or no download');
});

test('the dashboard code lesson says to zero the gyro only while disabled, before its first step', async () => {
	await assertWarnsBefore(dashboardCodeLesson, [/\bZero Gyro\b/, /\bonly while\b/i, /\bdisabled\b/i], /Go to File/);
});

const benchExercises = ['read-the-onboard-gyro', 'run-a-motor-from-our-code', 'hold-a-set-speed'];
const benchAddress = (name) => `/bench-exercises/${name}/`;
const [readGyro, runMotor, holdSpeed] = benchExercises.map((name) => `bench-exercises/${name}/index.html`);

test('the bench exercises are in the menu in order, after the procedures and before the lessons', async () => {
	await assertMenuOrder(runMotor, ['/procedures/new-motor-controller/', ...benchExercises.map(benchAddress), `/lessons/${lessons[0]}/`]);
});

test('the gyro exercise has code that reads the yaw in degrees and uses only WPILib', async () => {
	const page = await readPage(readGyro);
	const code = page('main pre').text();
	const packages = [...code.matchAll(/\bimport (?:static )?(\w+\.\w+)/g)].map((match) => match[1]);
	assert.match(code, /\.getYaw\w*\(/);
	assert.match(code, /\b(toDegrees|radiansToDegrees|getDegrees)\(/);
	assert.ok(packages.includes('org.wpilib'), 'no WPILib code');
	assert.deepEqual(packages.filter((name) => name !== 'org.wpilib' && !name.startsWith('java.')), []);
});

test('the gyro exercise has a table for the start, end and error of the still and the turning tests', async () => {
	const page = await readPage(readGyro);
	const ideas = [/still/i, /turning/i, /start/i, /end/i, /error/i];
	const headings = page('main table').get().map((table) => {
		const rows = page(table).find('tbody tr').get().map((row) => text(page(row).children().first()));
		return [text(page(table).find('thead')), ...rows].join('\n');
	});
	assert.ok(headings.some((names) => ideas.every((idea) => idea.test(names))), `${headings}`);
});

test("the gyro exercise says a pass doesn't prove the gyro on a moving robot, before the Steps section", async () => {
	const page = await readPage(readGyro);
	const intro = text(page('#steps').parent().prevAll());
	assert.match(intro, /\bpass\b[^.]*\b(doesn't|does not|can't|cannot|never) prove\b[^.]*\bmoving robot/i);
});

test('the gyro exercise straps the battery down before it plugs it in', async () => {
	const page = await readPage(readGyro);
	const steps = page('main ol > li').get().map((step) => text(page(step)));
	const [strap, plug] = [/^Strap the battery/i, /^Plug in the battery/i].map((action) => steps.findIndex((step) => action.test(step)));
	assertInOrder([strap, plug], 'no strap, or no battery');
});

test('each motor exercise says at the top that it waits for the 2027 game manual, and that nobody has run the code on a real motor', async () => {
	for (const file of [runMotor, holdSpeed]) {
		const page = await readPage(file);
		const top = text(page('#when-to-use-this').parent().nextUntil(page('#what-you-need').parent()));
		assert.match(top, /2027 game manual/i, file);
		assert.match(top, /nobody has run it on a real motor/i, file);
	}
});

test('the code in each motor exercise uses only WPILib and REVLib, and shows no CAN ID of ours', async () => {
	for (const file of [runMotor, holdSpeed]) {
		const code = (await readPage(file))('main pre').text();
		const packages = [...code.matchAll(/\bimport (?:static )?(\w+\.\w+)/g)].map((match) => match[1]);
		assert.deepEqual([...new Set(packages)].sort(), ['com.revrobotics', 'org.wpilib'], file);
		assert.match(code, /\bMOTOR_ID = 0;/, file);
	}
});

test('the code in each motor exercise sets a 20 A limit, and runs the motor only if the SPARK took it', async () => {
	for (const file of [runMotor, holdSpeed]) {
		const page = await readPage(file);
		const code = page('main pre').text();
		assert.match(code, /\.smartCurrentLimit\(20\);/, file);
		assert.match(code, /== REVLibError\.kOk;/, file);
		for (const [, condition] of code.matchAll(/\bif \((.*gamepad.*)\) \{/g)) assert.match(condition, /^motorReady && /, file);
		assert.match(code, /else \{\s*motor\.stopMotor\(\);/, file);
		assert.match(text(page('main .sl-steps')), /smartCurrentLimit[^.]*\b20\b/, file);
	}
});

test('the set speed code never uses more than 6 volts, and every number you can tune starts at 0', async () => {
	const code = (await readPage(holdSpeed))('main pre').text();
	assert.match(code, /\bMAX_VOLTS = 6\.0;/);
	assert.match(code, /\.outputRange\(0\.0, MAX_VOLTS \/ 12\.0\);/);
	assert.match(code, /\btestVolts = Math\.min\(.*, MAX_VOLTS\);/);
	const starts = [...code.matchAll(/Tunables\.addDouble\("[^"]+", ([^)]+)\)/g)].map((match) => match[1]);
	assert.deepEqual(starts, ['0.0', '0.0', '0.0', '0.0', '0.0']);
});

test('the first motor exercise checks that the SPARK is ready before it enables', async () => {
	const steps = stepsAfter(await readPage(runMotor), '#run-it-from-the-driver-station').map(text);
	assertInOrder([steps.findIndex((step) => /\bMotor ready\b.*\bDiscrete Fields\b.*\bdon't enable\b/i.test(step)), steps.findIndex((step) => /\bclick Enable\b/i.test(step))], 'no Motor ready check, or no Enable');
});

const bareShaft = /\bnothing\b.*\bshaft\b|\bshaft\b.*\bbare\b/i;

test("the first motor exercise's safety rules cover a bare shaft and how to stop the motor from each app", async () => {
	const page = await readPage(runMotor);
	const safety = text(page('#safety').parent().nextUntil(page('#steps').parent()));
	for (const rule of [bareShaft, /\bStop Motor\b/, /\bEnter\b[^.]*\bdisable\b/i]) assert.match(safety, rule);
});

const stepsAfter = (page, heading) => listAfter(page, heading).children('li').get().map((step) => page(step));

// A note inside a step can say the same thing as the step, so it doesn't count.
const stepsWithoutNotes = (page, heading) => stepsAfter(page, heading).map((step) => text(step.clone().find('aside').remove().end()));

/** The steps check for a bare shaft, then someone gets a finger over Enter, then the robot is enabled. */
const assertReadyToStop = (page, heading) => {
	const steps = stepsWithoutNotes(page, heading);
	const enable = steps.findIndex((step) => /\bclick Enable\b/i.test(step));
	const shaft = steps.slice(0, enable).findLastIndex((step) => bareShaft.test(step));
	const finger = steps.findIndex((step) => /\bfinger over Enter\b/i.test(step));
	assertInOrder([shaft, finger, enable], `no shaft check, finger over Enter, or Enable: ${[shaft, finger, enable]}`);
};

test('the first motor exercise says how to stop the motor before it spins by USB', async () => {
	const page = await readPage(runMotor);
	const steps = stepsAfter(page, '#set-up-the-spark-and-spin-it-by-usb');
	const stopMotor = steps.findIndex((step) => /\bStop Motor\b/.test(text(step)));
	const spin = steps.findIndex((step) => step.find('a[href$="#spin-the-motor"]').length > 0);
	assertInOrder([stopMotor, spin], 'no USB stop, or no spin');
});

test('the first motor exercise checks the shaft before the power is on, and again before it enables', async () => {
	const page = await readPage(runMotor);
	const steps = stepsAfter(page, '#run-it-from-the-driver-station').map(text);
	const power = steps.findIndex((step) => /^Turn on the main breaker/.test(step));
	const checks = steps.flatMap((step, index) => (bareShaft.test(step) ? [index] : []));
	assert.ok(power !== -1, 'no step turns on the power');
	assert.ok(checks.some((index) => index < power), 'no shaft check before the power');
	assert.ok(checks.some((index) => index > power), 'no shaft check after the power');
	assertReadyToStop(page, '#run-it-from-the-driver-station');
});

test('each test run in the set speed exercise checks the shaft and gets ready to disable before it enables', async () => {
	assertReadyToStop(await readPage(holdSpeed), '#do-a-test-run');
});

test('the set speed exercise starts from the rig and the safety rules in the first motor exercise', async () => {
	const page = await readPage(holdSpeed);
	const linksTo = (from, to, address) => page(from).parent().nextUntil(page(to).parent()).find(`a[href="${address}"]`).length > 0;
	const first = benchAddress('run-a-motor-from-our-code');
	assert.ok(linksTo('#what-you-need', '#safety', first), 'rig');
	assert.ok(linksTo('#safety', '#steps', `${first}#safety`), 'safety rules');
});

const swerve = 'procedures/swerve-offsets-and-drivetrain-check/index.html';

test('the swerve page is in the menu, after the new motor controller page and before the bench exercises', async () => {
	await assertMenuOrder(swerve, ['/procedures/new-motor-controller/', '/procedures/swerve-offsets-and-drivetrain-check/', benchAddress(benchExercises[0])]);
});

test('the swerve page says where the offsets live, and shows no number that could be one of ours', async () => {
	const page = await readPage(swerve);
	assert.match(text(page('main')), /zero rotation[^.]*Constants\.java/i);
	// The angles every robot has, how close to 0 is close enough, and app versions.
	const needed = ['0.0', '0.2', '1.57', '3.14', '3.142', '6.28', '1.6.0', '26.0.2', '27.0.0', '2026.2.1', '2027.1', '2027.1.0', '1.0'];
	const decimals = page('main').text().match(/\d*(?:\.\d+)+/g);
	assert.deepEqual(decimals.filter((number) => !needed.includes(number)), []);
	const calls = [...page('main').text().matchAll(/Rotation2d(?:\.\w+)?\(([^)]*)\)/g)].map((match) => match[1]);
	const corners = page('#type-the-new-zero-rotation').parent().nextAll('table').first().find('td:nth-child(2)').get().map((cell) => text(page(cell)));
	assert.ok(calls.length > 0, 'no code that shows how to write an offset');
	assert.equal(corners.length, 4);
	for (const offset of [...calls, ...corners]) assert.doesNotMatch(offset.replace(/\b0\.0\b|\bMath\.PI( \/ 2)?/g, ''), /\d/, offset);
});

test('the swerve page puts a "Do not enable" note on the robot before the power goes on with the old zero rotation gone', async () => {
	const steps = stepsWithoutNotes(await readPage(swerve), '#set-the-old-zero-rotation-to-0');
	const note = steps.findIndex((step) => /\bnote\b.*\bDo not enable\b/i.test(step));
	assertInOrder([note, steps.findIndex((step) => /^Plug in the battery/.test(step))], 'no note, or no power');
});

test("the swerve page checks the SPARK's own offset, and says not to click Zero Encoder, before it reads a position", async () => {
	await assertWarnsBefore(swerve, [/\b(don't|do not|never)\b/i, /\bZero Encoder\b/], /\bDrag value\b/i);
	const steps = stepsAfter(await readPage(swerve), '#check-the-spark-s-own-offset').map(text);
	assert.ok(steps.some((step) => /\bDuty Cycle Offset\b/.test(step) && /\b0\b/.test(step)));
});

test('the swerve page says not to enable after a bad reading', async () => {
	const steps = stepsAfter(await readPage(swerve), '#type-the-new-zero-rotation').map(text);
	assert.ok(steps.some((step) => /\bTurnPosition\b.*\b(don't|do not|never) enable\b/i.test(step)));
});

const enables = (step) => /\bclick Enable\b/i.test(step);

test('the swerve page first enables the robot on blocks, with the tool off', async () => {
	const page = await readPage(swerve);
	const lists = page('main .sl-steps').get().map((list) => page(list).children('li').get().map((step) => text(page(step))));
	const first = lists.find((steps) => steps.some(enables));
	assert.deepEqual(first, stepsAfter(page, '#check-it-on-blocks').map(text));
	assertInOrder([first.findIndex((step) => /\btool\b.*\boff\b/i.test(step)), first.findIndex(enables)], 'the tool may still be on');
});

test('each time the swerve page enables the robot, a finger is over Enter first, and Enter disables it after', async () => {
	const page = await readPage(swerve);
	for (const section of ['#check-it-on-blocks', '#drive-it-on-the-floor', '#check-the-gyro']) {
		const steps = stepsWithoutNotes(page, section);
		const finger = steps.findIndex((step) => /\bfinger over Enter\b/i.test(step));
		const disable = steps.findLastIndex((step) => /\bpress Enter\b/i.test(step));
		assertInOrder([finger, steps.findIndex(enables), disable], `no finger over Enter, Enable, or press Enter: ${section}`);
	}
});

test('every page ends with the team footer, with no mention of Autodesk', async () => {
	const files = (await readdir(dir, { recursive: true })).filter((file) => file.endsWith('.html'));
	for (const file of files) {
		const page = await readPage(file);
		assert.match(text(page('main')), /by FRC Team 4405, The Atoms Family\. Not affiliated with, .*trademarks of FIRST\.$/, file);
		assert.doesNotMatch(page.html(), /autodesk/i, file);
	}
});
