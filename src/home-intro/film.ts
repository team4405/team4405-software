// Draws the intro. `draw(t)` paints the picture for one moment and keeps nothing from the
// moment before, so the intro can be paused, skipped or stepped through.
import logoSvg from '../assets/branding/team-4405-logo-dark.svg?raw';
import largeArt from './gear-large.txt?raw';
import smallArt from './gear-small.txt?raw';
import { FIRST_CHARACTER, LETTER, makeRings } from './rings';
import * as shaders from './shaders';
import { COMMAND, TIME, clamp, keyTimes, mix, runUp, smooth, spring } from './timeline';

type GL = WebGL2RenderingContext;
type Color = [number, number, number];
interface Target {
	texture: WebGLTexture;
	frame: WebGLFramebuffer;
	width: number;
	height: number;
}
interface Program {
	use: () => void;
	at: (name: string) => WebGLUniformLocation | null;
}
/** Where the gear's center is on the screen, and how many pixels one row takes. */
interface Camera {
	x: number;
	y: number;
	scale: number;
}

// The logo's own measurements, in the units of its SVG file.
const LOGO = { width: 2100, height: 2377, gearX: 1049, gearY: 1056, gearSize: 1566 };
const NUCLEUS = { x: 1, y: -1.5, radius: 37 };
// Each orbit: center, half its length and width, its tilt, and where its electron stops.
const ORBITS = [
	{ x: 4.9, y: 0, long: 325.8, short: 92.3, tilt: 90.22, stop: [-43, -275], speed: 7.4 },
	{ x: 2.4, y: -0.7, long: 329.6, short: 89.5, tilt: 29.24, stop: [240, 59], speed: -6.6 },
	{ x: -0.3, y: 0.8, long: 329.4, short: 91.9, tilt: -29.01, stop: [-182, 170], speed: 7.0 },
].map((orbit) => {
	const tilt = (orbit.tilt * Math.PI) / 180;
	const [dx, dy] = [orbit.stop[0] - orbit.x, orbit.stop[1] - orbit.y];
	const along = dx * Math.cos(tilt) + dy * Math.sin(tilt);
	const across = -dx * Math.sin(tilt) + dy * Math.cos(tilt);
	return { ...orbit, tilt, end: Math.atan2(across / orbit.short, along / orbit.long) };
});
const PURPLE: Color = [0x7a / 255, 0x39 / 255, 0x93 / 255];
const WHITE: Color = [1, 1, 1];
const BLACK_LINE: Color = [0x23 / 255, 0x1f / 255, 0x20 / 255];
// Each flash of light in the gas: when it starts, how bright it is and how fast it fades.
const PULSES = [
	...keyTimes.map((at) => [at, 0.95, 9]),
	[TIME.enter, 2.2, 7],
	[TIME.print, 2.4, 3.4],
];
const MAX_PIXELS = 4_200_000;

/** Draws the characters the intro uses into one picture. */
function drawLetters(): HTMLCanvasElement {
	const canvas = document.createElement('canvas');
	canvas.width = 1024;
	canvas.height = 624;
	const pen = canvas.getContext('2d')!;
	pen.fillRect(0, 0, canvas.width, canvas.height);
	pen.fillStyle = '#fff';
	pen.textAlign = 'center';
	pen.textBaseline = 'alphabetic';
	const fonts = 'ui-monospace, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';
	pen.font = `600 80px ${fonts}`;
	// Fonts differ in width. Match them, so the rings look the same on every computer.
	const size = Math.min(88, (80 * 48) / pen.measureText('0').width);
	pen.font = `600 ${size}px ${fonts}`;
	for (let i = 0; i < 95; i++) pen.fillText(String.fromCharCode(FIRST_CHARACTER + i), (i % 16) * 64 + 32, Math.floor(i / 16) * 104 + 79);
	return canvas;
}

/** Draws the team logo's parts into separate colors: gear, outline and atom, then the words. */
function drawLogo(): [HTMLCanvasElement, HTMLCanvasElement] {
	const paths = [...logoSvg.matchAll(/<path fill="([^"]+)"[^>]*? d="([^"]+)"/g)].filter(([, fill]) => fill !== 'none').map(([, , d]) => new Path2D(d));
	return [
		[[paths[0]], [paths[1]], [paths[2], paths[3], paths[4]]],
		[paths.slice(5)],
	].map((parts) => {
		const canvas = document.createElement('canvas');
		canvas.width = 1400;
		canvas.height = Math.round((1400 * LOGO.height) / LOGO.width);
		const pen = canvas.getContext('2d')!;
		pen.fillRect(0, 0, canvas.width, canvas.height);
		pen.globalCompositeOperation = 'lighter';
		pen.scale(canvas.width / LOGO.width, canvas.height / LOGO.height);
		parts.forEach((shapes, i) => {
			pen.fillStyle = ['#f00', '#0f0', '#00f'][i];
			for (const shape of shapes) pen.fill(shape);
		});
		return canvas;
	}) as [HTMLCanvasElement, HTMLCanvasElement];
}

export interface Film {
	draw: (t: number) => void;
	resize: () => void;
	/** Draws fewer pixels, for a slow computer. */
	simplify: () => void;
	close: () => void;
}

/**
 * Gets the intro ready, or returns undefined if this browser can't draw it.
 * @param findLogo Finds the page's own logo, which the intro ends on.
 */
export function openFilm(canvas: HTMLCanvasElement, findLogo: () => Element | undefined): Film | undefined {
	const context = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
	if (!context) return undefined;
	const gl: GL = context;
	const deep = Boolean(gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float'));
	const small = Math.min(innerWidth * 0.86, innerHeight * 0.76) < 440;
	const rings = makeRings(small ? smallArt : largeArt, COMMAND);
	const units = LOGO.gearSize / rings.rows;

	function program(vertex: string, fragment: string): Program {
		const made = gl.createProgram();
		for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
			const shader = gl.createShader(type)!;
			gl.shaderSource(shader, source);
			gl.compileShader(shader);
			gl.attachShader(made, shader);
			if (import.meta.env.DEV && !gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
		}
		gl.linkProgram(made);
		if (!gl.getProgramParameter(made, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(made) ?? 'program');
		const places = new Map<string, WebGLUniformLocation | null>();
		return {
			use: () => gl.useProgram(made),
			at: (name) => {
				if (!places.has(name)) places.set(name, gl.getUniformLocation(made, name));
				return places.get(name)!;
			},
		};
	}

	function target(width: number, height: number, repeat = false): Target {
		const texture = gl.createTexture();
		gl.bindTexture(gl.TEXTURE_2D, texture);
		const levels = repeat ? Math.floor(Math.log2(Math.max(width, height))) + 1 : 1;
		gl.texStorage2D(gl.TEXTURE_2D, levels, deep ? gl.RGBA16F : gl.RGBA8, width, height);
		const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, repeat ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
		const frame = gl.createFramebuffer();
		gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
		gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
		return { texture, frame, width, height };
	}
	const drop = (old: Target) => {
		gl.deleteTexture(old.texture);
		gl.deleteFramebuffer(old.frame);
	};

	function picture(source: HTMLCanvasElement): WebGLTexture {
		const texture = gl.createTexture();
		gl.bindTexture(gl.TEXTURE_2D, texture);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
		gl.generateMipmap(gl.TEXTURE_2D);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		return texture;
	}

	const into = (place: Target | null) => {
		gl.bindFramebuffer(gl.FRAMEBUFFER, place?.frame ?? null);
		gl.viewport(0, 0, place?.width ?? canvas.width, place?.height ?? canvas.height);
	};
	const read = (unit: number, texture: WebGLTexture, where: WebGLUniformLocation | null) => {
		gl.activeTexture(gl.TEXTURE0 + unit);
		gl.bindTexture(gl.TEXTURE_2D, texture);
		gl.uniform1i(where, unit);
	};
	const fill = () => {
		gl.bindVertexArray(blank);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	};

	const noisePass = program(shaders.SCREEN_VERTEX, shaders.NOISE_FRAGMENT);
	const cloudPass = program(shaders.SCREEN_VERTEX, shaders.CLOUD_FRAGMENT(PULSES.length));
	const scenePass = program(shaders.SCREEN_VERTEX, shaders.SCENE_FRAGMENT);
	const letterPass = program(shaders.LETTER_VERTEX(TIME, COMMAND.length), shaders.LETTER_FRAGMENT);
	const shrinkPass = program(shaders.SCREEN_VERTEX, shaders.SHRINK_FRAGMENT);
	const growPass = program(shaders.SCREEN_VERTEX, shaders.GROW_FRAGMENT);
	const finalPass = program(shaders.SCREEN_VERTEX, shaders.FINAL_FRAGMENT);

	const blank = gl.createVertexArray();
	const letters = gl.createVertexArray();
	gl.bindVertexArray(letters);
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, rings.characters, gl.STATIC_DRAW);
	for (let i = 0; i < 3; i++) {
		gl.enableVertexAttribArray(i);
		gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16);
		gl.vertexAttribDivisor(i, 1);
	}
	const letterPicture = picture(drawLetters());
	const [markPicture, wordPicture] = drawLogo().map(picture);

	const noise = target(1024, 1024, true);
	into(noise);
	noisePass.use();
	gl.uniform1f(noisePass.at('uSize'), 1024);
	fill();
	gl.bindTexture(gl.TEXTURE_2D, noise.texture);
	gl.generateMipmap(gl.TEXTURE_2D);

	let quality = 1;
	let density = 1;
	let scene: Target;
	let cloud: Target;
	let glows: Target[] = [];
	let line: Color = WHITE;

	function resize() {
		const wanted = Math.min(devicePixelRatio || 1, 2) * quality;
		density = Math.min(wanted, Math.sqrt(MAX_PIXELS / (innerWidth * innerHeight)));
		canvas.width = Math.round(innerWidth * density);
		canvas.height = Math.round(innerHeight * density);
		for (const old of [scene, cloud, ...glows]) if (old) drop(old);
		scene = target(canvas.width, canvas.height);
		const cloudScale = Math.min(1, (860 * quality) / Math.max(canvas.width, canvas.height));
		cloud = target(Math.ceil(canvas.width * cloudScale), Math.ceil(canvas.height * cloudScale));
		glows = [2, 4, 8, 16, 32].map((n) => target(Math.max(1, canvas.width >> Math.log2(n)), Math.max(1, canvas.height >> Math.log2(n))));
		line = document.documentElement.dataset.theme === 'light' ? BLACK_LINE : WHITE;
	}

	/** The camera, in CSS pixels. */
	function cameraAt(t: number): Camera {
		const [w, h] = [innerWidth, innerHeight];
		const near = Math.min(h * 0.78, w * 0.88) / rings.rows;
		const push = near * mix(0.955, 1, smooth((t - TIME.print) / (TIME.ink - TIME.print)));
		const whole = Math.min((h * 0.8) / LOGO.height, (w * 0.84) / LOGO.width);
		const wide = { x: w / 2 - (LOGO.width / 2 - LOGO.gearX) * whole, y: h / 2 - (LOGO.height / 2 - LOGO.gearY) * whole, scale: whole * units };
		const back = smooth((t - TIME.ink - 0.12) / 0.78);
		const logo = findLogo()?.getBoundingClientRect();
		let camera = { x: mix(w / 2, wide.x, back), y: mix(h / 2, wide.y, back), scale: mix(push, wide.scale, back) };
		if (logo?.width && t > TIME.glide) {
			const fit = Math.min(logo.width / LOGO.width, logo.height / LOGO.height);
			const x = logo.left + logo.width / 2 - (LOGO.width / 2 - LOGO.gearX) * fit;
			const y = logo.top + logo.height / 2 - (LOGO.height / 2 - LOGO.gearY) * fit;
			const move = smooth(clamp((t - TIME.glide) / TIME.glideLength) ** 0.72);
			camera = { x: mix(camera.x, x, move), y: mix(camera.y, y, move), scale: camera.scale * (fit * units / camera.scale) ** move };
		}
		return camera;
	}

	function draw(t: number) {
		const css = cameraAt(t);
		const camera = [css.x * density, css.y * density, css.scale * density] as const;
		const screen = [canvas.width, canvas.height] as const;

		// The command line and its cursor.
		const letterSize = clamp(innerWidth * 0.028, 19, 40) / css.scale;
		const step = letterSize * LETTER;
		const start = (-(COMMAND.length + 3) * step) / 2;
		const typed = keyTimes.filter((at) => at <= t).length;
		const reeled = clamp((t - TIME.enter - 0.06) / TIME.reelIn);
		const pulled = smooth(reeled);
		const cursorX = mix(start + (2.5 + typed) * step, NUCLEUS.x / units, pulled);
		const cursorY = mix(0, NUCLEUS.y / units, pulled);
		const nucleus = NUCLEUS.radius / units;
		const squeeze = 1 - 0.45 * Math.exp(-(((t - TIME.print + 0.05) / 0.09) ** 2));
		const surge = t > TIME.print ? Math.exp(-(t - TIME.print) * 3.2) : 0;

		// How bright the one light is.
		let light = 0.2;
		for (const at of keyTimes) if (t >= at) light += 0.62 * Math.exp(-(t - at) * 12);
		if (t >= TIME.enter) light += 0.9 * Math.exp(-(t - TIME.enter) * 9);
		light = mix(light, 1.15, smooth((t - TIME.print + 0.08) / 0.3)) + surge * 1.5;
		const settle = mix(1, 0.6, smooth((t - TIME.lockLast) / 0.6)) * (1 - smooth((t - TIME.ink) / 0.6) * 0.9);
		light *= settle;
		// The gas lifts a little behind the finished logo, then fades away.
		const behindLogo = 0.75 * smooth((t - TIME.tick) / 0.5) * (1 - smooth((t - TIME.words - 0.3) / 0.8));
		const fog = mix(1, 0.62, smooth((t - TIME.lockFirst) / (TIME.lockLast - TIME.lockFirst + 0.4)));

		// The electrons run free, then stop on their marks.
		const size = 1 - Math.exp(-Math.max(0, t - TIME.electrons) * 4.5);
		const stopping = TIME.ink - 0.3;
		const electrons = ORBITS.map((orbit) => {
			const angleAt = (at: number) => orbit.end + (at < stopping ? orbit.speed * (at - stopping - 0.2) : spring(at - stopping, -orbit.speed * 0.2, orbit.speed, 9));
			const angle = angleAt(t);
			const speed = Math.sign(orbit.speed) * Math.max(0.02, Math.abs(angleAt(t + 0.01) - angleAt(t - 0.01)) / 0.02);
			const [ex, ey] = [orbit.long * size * Math.cos(angle), orbit.short * size * Math.sin(angle)];
			return {
				angle,
				speed,
				x: (orbit.x + ex * Math.cos(orbit.tilt) - ey * Math.sin(orbit.tilt)) / units,
				y: (orbit.y + ex * Math.sin(orbit.tilt) + ey * Math.cos(orbit.tilt)) / units,
			};
		});
		const atomInk = smooth((t - TIME.ink - 0.1) / 0.3);
		const electronLight = t < TIME.electrons ? 0 : smooth((t - TIME.electrons) / 0.25) * (1 - atomInk);
		const ink = t < TIME.ink ? -9 : mix(-1, rings.rows / 2 + 7, ((t - TIME.ink) / TIME.inkLength) ** 1.25);
		const cursorLight = (t < TIME.print ? 0.5 + light * 0.18 : 0.62 + surge * 0.5) * (1 - atomInk);

		gl.disable(gl.BLEND);
		into(cloud);
		cloudPass.use();
		const shrink = cloud.width / canvas.width;
		gl.uniform2f(cloudPass.at('uScreen'), cloud.width, cloud.height);
		gl.uniform3f(cloudPass.at('uCamera'), camera[0] * shrink, camera[1] * shrink, camera[2] * shrink);
		gl.uniform1f(cloudPass.at('uTime'), t);
		gl.uniform1f(cloudPass.at('uTurn'), 1.5 * (runUp(t, TIME.spin - 0.2, 1.1) - runUp(t, TIME.lockFirst + 0.3, 1.4)));
		gl.uniform1f(cloudPass.at('uAmount'), fog);
		gl.uniform4f(cloudPass.at('uLight'), cursorX, cursorY, 0.34, 1.3 * settle + behindLogo);
		gl.uniform3fv(cloudPass.at('uPulses'), PULSES.flat());
		gl.uniform1f(cloudPass.at('uSteady'), TIME.print);
		gl.uniform3f(cloudPass.at('uBehindText'), start, cursorX, 0.88 * (1 - pulled));
		read(0, noise.texture, cloudPass.at('uNoise'));
		fill();

		into(scene);
		scenePass.use();
		gl.uniform2f(scenePass.at('uScreen'), ...screen);
		gl.uniform3f(scenePass.at('uCamera'), ...camera);
		gl.uniform4f(scenePass.at('uCursor'), cursorX, cursorY, mix(step * 0.46, nucleus, pulled) * squeeze, mix(letterSize * 0.56, nucleus, pulled) * squeeze);
		gl.uniform2f(scenePass.at('uCursorLook'), pulled, cursorLight);
		gl.uniform4fv(scenePass.at('uOrbits'), ORBITS.flatMap((orbit) => [orbit.x / units, orbit.y / units, orbit.long / units, orbit.short / units]));
		gl.uniform4fv(scenePass.at('uElectrons'), electrons.flatMap((electron, i) => [ORBITS[i].tilt, electron.angle, electron.speed, electronLight]));
		gl.uniform1f(scenePass.at('uOrbitSize'), size);
		gl.uniform1f(scenePass.at('uElectronSize'), (NUCLEUS.radius / units) * mix(0.45, 1, smooth((t - stopping) / 0.4)));
		read(0, cloud.texture, scenePass.at('uCloud'));
		fill();

		if (t < TIME.ink + TIME.inkLength + 0.3) {
			gl.enable(gl.BLEND);
			gl.blendFunc(gl.ONE, gl.ONE);
			letterPass.use();
			gl.uniform2f(letterPass.at('uScreen'), ...screen);
			gl.uniform3f(letterPass.at('uCamera'), ...camera);
			gl.uniform1f(letterPass.at('uTime'), t);
			gl.uniform4fv(letterPass.at('uMotion'), rings.motion);
			gl.uniform1fv(letterPass.at('uKeys'), keyTimes);
			gl.uniform4f(letterPass.at('uCommand'), start, letterSize, cursorX, reeled);
			gl.uniform3f(letterPass.at('uLight'), cursorX, cursorY, light);
			gl.uniform2fv(letterPass.at('uElectronAt'), electrons.flatMap(({ x, y }) => [x, y]));
			gl.uniform1f(letterPass.at('uElectronLight'), electronLight);
			gl.uniform1f(letterPass.at('uInk'), ink);
			gl.uniform2f(letterPass.at('uGlyph'), 64 / 1024, 104 / 624);
			read(0, letterPicture, letterPass.at('uLetters'));
			gl.bindVertexArray(letters);
			gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, rings.count);
			gl.disable(gl.BLEND);
		}

		shrinkPass.use();
		let from = scene;
		glows.forEach((glow, i) => {
			into(glow);
			gl.uniform2f(shrinkPass.at('uStep'), 0.5 / glow.width, 0.5 / glow.height);
			gl.uniform1f(shrinkPass.at('uFloor'), i === 0 ? 0.12 : 0);
			read(0, from.texture, shrinkPass.at('uFrom'));
			fill();
			from = glow;
		});
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE);
		growPass.use();
		for (let i = glows.length - 1; i > 0; i--) {
			into(glows[i - 1]);
			gl.uniform2f(growPass.at('uScreen'), glows[i - 1].width, glows[i - 1].height);
			gl.uniform2f(growPass.at('uStep'), 1 / glows[i].width, 1 / glows[i].height);
			read(0, glows[i].texture, growPass.at('uFrom'));
			fill();
		}
		gl.disable(gl.BLEND);

		into(null);
		finalPass.use();
		gl.uniform2f(finalPass.at('uScreen'), ...screen);
		gl.uniform3f(finalPass.at('uCamera'), ...camera);
		gl.uniform1f(finalPass.at('uTime'), t);
		gl.uniform1f(finalPass.at('uInk'), ink);
		gl.uniform1f(finalPass.at('uAtomInk'), atomInk);
		gl.uniform1f(finalPass.at('uGearTurn'), spring(t - TIME.tick, -Math.PI / 4, 0, 20));
		gl.uniform1f(finalPass.at('uWordsShown'), smooth((t - TIME.words) / 0.3));
		gl.uniform1f(finalPass.at('uReveal'), (t - TIME.reveal) / TIME.revealLength);
		gl.uniform3f(finalPass.at('uLine'), ...line);
		gl.uniform3f(finalPass.at('uPurple'), ...PURPLE);
		gl.uniform2f(finalPass.at('uCell'), rings.rows / rings.columns, 1);
		gl.uniform4f(finalPass.at('uLogo'), LOGO.gearX, LOGO.gearY, LOGO.width, LOGO.height);
		gl.uniform1f(finalPass.at('uUnits'), units);
		read(0, scene.texture, finalPass.at('uScene'));
		read(1, glows[0].texture, finalPass.at('uGlow'));
		read(2, markPicture, finalPass.at('uMark'));
		read(3, wordPicture, finalPass.at('uWords'));
		fill();
	}

	resize();
	return {
		draw,
		resize,
		simplify: () => {
			quality *= 0.7;
			resize();
		},
		close: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
	};
}
