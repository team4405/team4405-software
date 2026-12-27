// The intro's shaders (WebGL 2). Lengths are in rows of the ASCII gear unless a name says
// otherwise, measured from the gear's center, with y pointing down.

import { PAGE } from './rings';

const HEAD = `#version 300 es
precision highp float;
precision highp int;
`;

/** Covers the screen with one triangle. */
export const SCREEN_VERTEX = `${HEAD}
void main() {
	vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
	gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

/** Draws clouds of noise once into a texture that repeats without a seam. */
export const NOISE_FRAGMENT = `${HEAD}
uniform float uSize;
out vec4 color;
uvec3 hash(uvec3 v) {
	v = v * 1664525u + 1013904223u;
	v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
	v ^= v >> 16u;
	v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
	return v;
}
vec2 slope(ivec2 cell, int period, int seed) {
	ivec2 c = ((cell % period) + period) % period;
	float angle = float(hash(uvec3(c, seed)).x) / 4294967295.0 * 6.2831853;
	return vec2(cos(angle), sin(angle));
}
float noise(vec2 p, int period, int seed) {
	ivec2 i = ivec2(floor(p));
	vec2 f = fract(p);
	vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
	return mix(
		mix(dot(slope(i, period, seed), f), dot(slope(i + ivec2(1, 0), period, seed), f - vec2(1, 0)), u.x),
		mix(dot(slope(i + ivec2(0, 1), period, seed), f - vec2(0, 1)), dot(slope(i + ivec2(1, 1), period, seed), f - vec2(1, 1)), u.x),
		u.y);
}
float clouds(vec2 p, int seed) {
	float sum = 0.0, size = 0.5;
	int period = 4;
	for (int i = 0; i < 7; i++) {
		sum += size * noise(p * float(period), period, seed + i);
		size *= 0.54;
		period *= 2;
	}
	return sum;
}
float wisps(vec2 p, int seed) {
	float sum = 0.0, size = 0.5;
	int period = 4;
	for (int i = 0; i < 6; i++) {
		sum += size * (1.0 - abs(noise(p * float(period), period, seed + i)) * 2.4);
		size *= 0.5;
		period *= 2;
	}
	return sum;
}
void main() {
	vec2 p = gl_FragCoord.xy / uSize;
	color = vec4(clouds(p, 11) + 0.5, clouds(p, 37) + 0.5, wisps(p, 71), clouds(p, 97) + 0.5);
}`;

/**
 * The gas around the cursor, and the shadows it casts on itself. Light takes time to cross
 * it, so each keystroke spreads outward as a ring. Astronomers call this a light echo.
 */
export const CLOUD_FRAGMENT = (pulses: number) => `${HEAD}
uniform vec2 uScreen;
uniform vec3 uCamera;
uniform float uTime, uTurn, uAmount;
uniform vec4 uLight;             // center, how bright before the code prints, and after
uniform vec3 uPulses[${pulses}]; // when each flash starts, how bright it is, how fast it fades
uniform float uSteady;           // when the light comes up for good
uniform vec3 uBehindText;        // the command line's left and right ends, and how much to darken the gas there
uniform sampler2D uNoise;
out vec4 color;

const float SPEED = 62.0;
float lightAt(float far) {
	float t = uTime - far / SPEED;
	float sum = mix(uLight.z, uLight.w, smoothstep(0.0, 0.5, t - uSteady));
	for (int i = 0; i < ${pulses}; i++) {
		float age = t - uPulses[i].x;
		if (age > 0.0) sum += uPulses[i].y * smoothstep(0.0, 0.035, age) * exp(-age * uPulses[i].z);
	}
	return sum;
}
vec2 swirl(vec2 p) {
	float d = length(p);
	float a = -uTurn / (1.0 + d * 0.085);
	float s = sin(a), c = cos(a);
	return mat2(c, s, -s, c) * p;
}
float gas(vec2 p, float level) {
	vec2 q = swirl(p) * 0.0085;
	vec2 bend = textureLod(uNoise, q * 0.7 + vec2(uTime * 0.0035, 0.31), level).rg - 0.5;
	float body = textureLod(uNoise, q + bend * 0.42 + vec2(0.13, -uTime * 0.0045), level).a;
	float wisp = textureLod(uNoise, q * 1.7 - bend * 0.75 + vec2(uTime * 0.005, 0.0), level).b;
	float fine = textureLod(uNoise, q * 5.3 + bend * 1.6, level).b;
	float thick = smoothstep(0.34, 0.80, body) * (0.18 + 1.25 * smoothstep(0.42, 0.95, wisp));
	return max(0.0, thick * (0.72 + 0.55 * fine));
}
void main() {
	vec2 p = (vec2(gl_FragCoord.x, uScreen.y - gl_FragCoord.y) - uCamera.xy) / uCamera.z;
	float density = gas(p, 0.0);
	vec2 toLight = uLight.xy - p;
	float far = length(toLight);

	// How much gas is between here and the light.
	float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
	float blocked = 0.0;
	const int STEPS = 14;
	float reach = min(far, 26.0);
	for (int i = 0; i < STEPS; i++) {
		float along = (float(i) + jitter) / float(STEPS);
		blocked += gas(p + toLight / max(far, 0.001) * reach * along, 2.5);
	}
	float through = exp(-blocked * reach / float(STEPS) * 0.42);

	// Dimmer right at the light, so it never blows out to a white ball.
	float falloff = mix(0.22, 1.0, smoothstep(0.0, 11.0, far)) / (1.0 + far * far * 0.0032);
	float near = exp(-far * 0.17);
	// Cream by the light, dusty rose in the thick parts, slate violet far away.
	vec3 cream = vec3(1.0, 0.93, 0.84);
	vec3 rose = vec3(0.86, 0.60, 0.62);
	vec3 slate = vec3(0.38, 0.36, 0.60);
	float hue = textureLod(uNoise, swirl(p) * 0.0062 + 0.37, 1.0).r;
	vec3 tint = mix(slate, rose, smoothstep(0.34, 0.66, hue + through * 0.12));
	tint = mix(tint, cream, clamp(through * through * 0.55 + near * 0.8, 0.0, 1.0));
	vec3 lit = tint * density * (through * falloff * 1.75 + falloff * 0.10);
	lit += cream * near * 0.02;
	vec2 off = vec2(max(uBehindText.x - p.x, p.x - uBehindText.y), p.y);
	float behind = exp(-pow(max(off.x, 0.0) * 0.4, 2.0) - pow(off.y * 0.34, 2.0));
	color = vec4(lit * lightAt(far) * uAmount * (1.0 - uBehindText.z * behind), density);
}`;

/** The background, the gas, the cursor that becomes the nucleus, and the electrons. */
export const SCENE_FRAGMENT = `${HEAD}
uniform vec2 uScreen;
uniform vec3 uCamera;
uniform sampler2D uCloud;
uniform vec4 uCursor;      // center, half its size
uniform vec2 uCursorLook;  // roundness, brightness
uniform vec4 uOrbits[3];   // center, half its length and width
uniform vec4 uElectrons[3]; // tilt, angle, speed, brightness
uniform float uOrbitSize, uElectronSize;
out vec4 color;

float box(vec2 p, vec2 size, float corner) {
	vec2 d = abs(p) - size + corner;
	return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - corner;
}
void main() {
	vec2 p = (vec2(gl_FragCoord.x, uScreen.y - gl_FragCoord.y) - uCamera.xy) / uCamera.z;
	float pixel = 1.0 / uCamera.z;
	vec3 light = vec3(0.0022, 0.0019, 0.0030);
	light += texture(uCloud, gl_FragCoord.xy / uScreen).rgb;

	vec3 warm = vec3(1.0, 0.94, 0.86);
	float cursor = box(p - uCursor.xy, uCursor.zw, uCursorLook.x * min(uCursor.z, uCursor.w));
	light += warm * uCursorLook.y * (1.0 - smoothstep(-pixel, pixel, cursor)) * 2.4;
	light += warm * uCursorLook.y * exp(-max(cursor, 0.0) * 1.3) * 0.10;

	if (uOrbitSize > 0.0) {
		for (int i = 0; i < 3; i++) {
			float bright = uElectrons[i].w;
			if (bright <= 0.0) continue;
			float s = sin(uElectrons[i].x), c = cos(uElectrons[i].x);
			vec2 size = uOrbits[i].zw * uOrbitSize;
			vec2 q = mat2(c, -s, s, c) * (p - uOrbits[i].xy);
			vec2 e = q / size;
			float around = atan(e.y, e.x);
			float ring = abs(length(e) - 1.0) * length(e) / max(length(q / (size * size)), 0.0001);
			// The light an electron leaves behind it.
			float behind = mod((uElectrons[i].y - around) * sign(uElectrons[i].z), 6.2831853);
			float trail = exp(-behind * 7.0 / (0.6 + abs(uElectrons[i].z)));
			light += warm * bright * trail * (exp(-ring * ring * 26.0) * 0.6 + exp(-ring * 2.2) * 0.05) * min(1.0, abs(uElectrons[i].z));
			float d = length(q - size * vec2(cos(uElectrons[i].y), sin(uElectrons[i].y))) - uElectronSize;
			light += warm * bright * ((1.0 - smoothstep(-pixel, pixel, d)) * 1.5 + exp(-max(d, 0.0) * 2.2) * 0.10);
		}
	}
	color = vec4(light, 1.0);
}`;

/** One character: from the page of code, to its ring, to its place in the ASCII gear. */
export const LETTER_VERTEX = (times: Record<string, number>, commandLength: number) => `${HEAD}
${Object.entries(times).map(([name, value]) => `const float ${name} = ${value.toFixed(4)};`).join('\n')}
layout(location = 0) in vec4 aRing;   // ring, angle from the top or bottom, side, kind
layout(location = 1) in vec4 aPlace;  // place in the ASCII gear, a random number
layout(location = 2) in vec4 aText;   // character on the ring, character in the gear, how bright each is
uniform vec2 uScreen;
uniform vec3 uCamera;
uniform float uTime;
uniform vec4 uMotion[32];
uniform float uKeys[${commandLength}];
uniform vec4 uCommand;    // where the line starts, letter size, cursor x, how far it is reeled in
uniform vec3 uLight;
uniform vec2 uElectronAt[3];
uniform float uElectronLight;
uniform float uInk;
uniform vec2 uGlyph;
const float PAGE = ${PAGE.toFixed(1)};
out vec2 vUv;
flat out float vText;
out vec3 vColor;

float ease(float x) { x = clamp(x, 0.0, 1.0); return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }
float runUp(float t) {
	float u = (t - spin) / spinUp;
	if (u <= 0.0) return 0.0;
	return u >= 1.0 ? spinUp * 0.5 + (t - spin - spinUp) : spinUp * (u * u * u - u * u * u * u * 0.5);
}
float spring(float x, float error, float speed) {
	const float wn = 8.5, z = 0.58;
	float wave = wn * sqrt(1.0 - z * z);
	return exp(-z * wn * x) * (error * cos(wave * x) + (speed + z * wn * error) / wave * sin(wave * x));
}
void main() {
	float kind = aRing.w;
	vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
	vec2 at = vec2(0.0);
	float tilt = 0.0, size = 1.0, bright = 0.0;
	vText = aText.x;
	vec3 warm = vec3(1.0, 0.945, 0.87);
	vec3 cool = vec3(0.80, 0.755, 0.86);
	vec3 tone = warm;

	if (kind > 3.5) {
		// The command. After Enter, the cursor reels it in.
		float i = aRing.y;
		at.x = uCommand.x + (i + 0.5) * uCommand.y * 0.6;
		float pull = ease((uCommand.w - (1.0 - i / ${commandLength + 1}.0) * 0.45) / 0.55);
		at.x = mix(at.x, uCommand.z, pull);
		size = uCommand.y * (1.0 - 0.85 * pull);
		float typed = i < 2.0 ? -9.0 : uKeys[int(i) - 2];
		float age = uTime - typed;
		bright = age < 0.0 ? 0.0 : (i < 2.0 ? 0.42 : 0.95) + (i < 2.0 ? 0.0 : 1.3 * exp(-age * 14.0));
		bright *= 1.0 - smoothstep(0.45, 0.8, pull);
	} else {
		float ring = aRing.x, radius = ring + 0.5, side = aRing.z;
		vec4 motion = uMotion[int(ring)];

		// Printed as straight lines, then curled into half of a ring.
		float along = aRing.y * radius;
		bool margin = kind < -0.5;
		float bend = ease((uTime - curl - ring * 0.008) / curlLength);
		float a = aRing.y * bend;
		float rise = abs(a) < 0.001 ? a * 0.5 : (1.0 - cos(a)) / a;
		float run = abs(a) < 0.001 ? 1.0 : sin(a) / a;
		at = vec2(along * run, side * (-radius + along * rise));
		tilt = side * a;

		// Turned, then brought to its target by a spring.
		float turn = uTime < motion.y ? motion.x * runUp(uTime) : motion.z + spring(uTime - motion.y, motion.x * runUp(motion.y) - motion.z, motion.x);
		float s = sin(turn), c = cos(turn);
		at = mat2(c, s, -s, c) * at;
		tilt += turn;
		tilt = mod(tilt + 3.14159265, 6.2831853) - 3.14159265;

		// Dropped into the grid.
		float since = uTime - motion.y - 0.13 - aPlace.z * 0.10;
		float drop = since > 0.0 ? 1.0 - exp(-9.0 * since) : 0.0;
		if (kind > 0.5) at = mix(at, aPlace.xy, drop);
		tilt *= 1.0 - drop;
		if (drop > 0.35) vText = aText.y;

		float printed = uTime - print - abs(ring) * 0.011 - (along / PAGE + 1.0) * 0.10 - aPlace.z * 0.02;
		float show = printed < 0.0 ? 0.0 : 1.0 + 1.6 * exp(-printed * 11.0);
		float d = distance(at, uLight.xy);
		float lit = uLight.z * (0.26 + 1.0 / (1.0 + d * d * 0.012));
		float loose = aText.z * lit * 0.5;
		float fixedAt = kind < 0.5 ? 0.0 : kind < 1.5 ? 0.74 : kind < 2.5 ? 0.10 + 0.22 * aText.w : 0.62;
		float near = 0.0;
		for (int i = 0; i < 3; i++) { vec2 v = at - uElectronAt[i]; near += 1.0 / (1.0 + dot(v, v) * 0.35); }
		fixedAt *= 1.0 + near * uElectronLight * 1.3;
		if (kind > 0.5 && aText.w == 0.0) fixedAt = 0.0;
		bright = show * mix(loose, fixedAt, drop);
		if (margin) {
			// Letters that don't fit on a ring burn away from the edge of the page inward,
			// just before the curl would carry them across another line.
			float left = 0.3 * radius / max(bend, 0.0001) - abs(along) - aPlace.z * 2.0;
			bright *= step(0.0, left) * (1.0 + 2.0 * exp(-max(left, 0.0) * 0.5));
		}
		// A short flash as it lands.
		if (kind > 0.5) bright += (kind < 1.5 || kind > 2.5 ? 0.9 : 0.4) * aText.w * step(0.0, since) * exp(-max(since, 0.0) * 7.0);
		tone = mix(cool, warm, clamp(bright * 1.2, 0.0, 1.0));

		// Ink spreads from the center and replaces the characters.
		bright *= 1.0 - smoothstep(1.2, 3.4, uInk - length(at));
	}

	vColor = tone * bright;
	vec2 local = (corner - 0.5) * vec2(0.8, 1.3) * size;
	float s = sin(tilt), c = cos(tilt);
	at += mat2(c, s, -s, c) * local;
	vec2 screen = (at * uCamera.z + uCamera.xy) / uScreen * 2.0 - 1.0;
	gl_Position = bright <= 0.001 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(screen.x, -screen.y, 0.0, 1.0);
	vec2 cell = vec2(mod(vText, 16.0), floor(vText / 16.0));
	vUv = (cell + corner) * uGlyph;
}`;

export const LETTER_FRAGMENT = `${HEAD}
uniform sampler2D uLetters;
in vec2 vUv;
flat in float vText;
in vec3 vColor;
out vec4 color;
void main() {
	color = vec4(vColor * texture(uLetters, vUv, -0.4).r, 1.0);
}`;

/** Halves a picture and keeps its bright parts, for the glow. */
export const SHRINK_FRAGMENT = `${HEAD}
uniform sampler2D uFrom;
uniform vec2 uStep;
uniform float uFloor;
out vec4 color;
void main() {
	vec2 uv = gl_FragCoord.xy * uStep * 2.0;
	vec3 sum = texture(uFrom, uv).rgb * 4.0;
	sum += texture(uFrom, uv + uStep * vec2(1, 1)).rgb + texture(uFrom, uv + uStep * vec2(-1, 1)).rgb;
	sum += texture(uFrom, uv + uStep * vec2(1, -1)).rgb + texture(uFrom, uv + uStep * vec2(-1, -1)).rgb;
	color = vec4(max(sum / 8.0 - uFloor, 0.0), 1.0);
}`;

export const GROW_FRAGMENT = `${HEAD}
uniform sampler2D uFrom;
uniform vec2 uStep;
uniform vec2 uScreen;
out vec4 color;
void main() {
	vec2 uv = gl_FragCoord.xy / uScreen;
	vec3 sum = vec3(0.0);
	sum += texture(uFrom, uv + uStep * vec2(-1, 0)).rgb + texture(uFrom, uv + uStep * vec2(1, 0)).rgb;
	sum += texture(uFrom, uv + uStep * vec2(0, -1)).rgb + texture(uFrom, uv + uStep * vec2(0, 1)).rgb;
	sum += 2.0 * (texture(uFrom, uv + uStep * vec2(-0.5, 0.5)).rgb + texture(uFrom, uv + uStep * vec2(0.5, 0.5)).rgb);
	sum += 2.0 * (texture(uFrom, uv + uStep * vec2(-0.5, -0.5)).rgb + texture(uFrom, uv + uStep * vec2(0.5, -0.5)).rgb);
	color = vec4(sum / 12.0, 1.0);
}`;

/** Film look, then the solid logo on top in its exact colors. */
export const FINAL_FRAGMENT = `${HEAD}
uniform vec2 uScreen;
uniform vec3 uCamera;
uniform sampler2D uScene, uGlow, uMark, uWords;
uniform float uTime, uInk, uGearTurn, uWordsShown, uReveal, uAtomInk;
uniform vec3 uLine, uPurple;
uniform vec2 uCell;       // size of a letter's place in the ASCII gear
uniform vec4 uLogo;       // the gear's center in the logo, and the logo's size
uniform float uUnits;     // the logo's units in one row
out vec4 color;

float random(vec2 p) {
	vec3 q = fract(vec3(p.xyx) * 0.1031);
	q += dot(q, q.yzx + 33.33);
	return fract((q.x + q.y) * q.z);
}
void main() {
	vec2 pixel = vec2(gl_FragCoord.x, uScreen.y - gl_FragCoord.y);
	vec2 p = (pixel - uCamera.xy) / uCamera.z;
	vec2 uv = gl_FragCoord.xy / uScreen;

	vec3 light = texture(uScene, uv).rgb + texture(uGlow, uv).rgb * 0.26;
	vec2 fromMiddle = (uv - 0.5) * vec2(1.0, 0.9);
	light *= 1.0 - dot(fromMiddle, fromMiddle) * 0.9;
	// Bright light rolls off to warm white.
	float level = max(dot(light, vec3(0.2126, 0.7152, 0.0722)), 0.00001);
	float rolled = 1.0 - exp(-level * 1.35);
	vec3 film = mix(light * rolled / level, vec3(1.0, 0.965, 0.92) * rolled, smoothstep(0.5, 1.0, rolled) * 0.6);
	film = pow(clamp(film, 0.0, 1.0), vec3(1.0 / 2.2));
	// Film grain, changing 24 times a second.
	float grain = random(pixel + floor(uTime * 24.0) * vec2(37.0, 17.0)) - 0.5;
	film += grain * 0.032 * (1.0 - 0.6 * rolled);
	// At the end, the film clears softly from the logo outward, and the page is behind it.
	float reach = length(uScreen) / uCamera.z;
	float up = uReveal <= 0.0 ? 0.0 : smoothstep(0.0, 1.0, (uReveal * 1.9 - length(p) / reach) / 0.9);
	vec4 picture = vec4(film, 1.0) * (1.0 - up);
	vec3 line = mix(vec3(1.0), uLine, up);

	// Ink fills one letter's place at a time, spreading out from the center.
	vec2 place = (floor(p / uCell) + 0.5) * uCell;
	float ink = smoothstep(0.0, 1.0, (uInk - length(place) - random(floor(p / uCell) + 7.0) * 1.6) / 1.8);

	float s = sin(uGearTurn), c = cos(uGearTurn);
	vec2 turned = mat2(c, -s, s, c) * p;
	vec2 gearUv = (turned * uUnits + uLogo.xy) / uLogo.zw;
	vec2 logoUv = (p * uUnits + uLogo.xy) / uLogo.zw;
	vec2 gear = texture(uMark, gearUv, -0.6).rg * step(length(p * uUnits), 800.0);
	float atom = texture(uMark, logoUv, -0.6).b;
	float words = texture(uWords, logoUv, -0.6).r * step(0.0, logoUv.x) * step(logoUv.x, 1.0) * step(0.0, logoUv.y) * step(logoUv.y, 1.0);
	// Ink starts white-hot and cools to purple.
	float heat = exp(-max(uInk - length(place) - 1.0, 0.0) * 0.55);
	// The logo stays solid while the film around it clears.
	picture = mix(picture, vec4(mix(uPurple, vec3(1.0, 0.95, 0.90), heat), 1.0), gear.r * ink);
	picture = mix(picture, vec4(line, 1.0), max(max(gear.g * ink, atom * ink * uAtomInk), words * uWordsShown));
	color = picture;
}`;
