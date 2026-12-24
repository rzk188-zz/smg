(function() {
	// src/title-gate/frame.ts
	var GATE_WINDOWS = {
		wide: {
			left: -12.6,
			right: 12.6,
			low: -3.1,
			high: 11.075
		},
		tall: {
			left: -5.3,
			right: 5.3,
			low: -7.2,
			high: 15.74
		},
		door: {
			left: -3.75,
			right: 3.75,
			low: -.2,
			high: 7
		},
		passage: {
			left: -3.2,
			right: 3.2,
			low: .1,
			high: 6.4
		}
	};
	var GATE_FRAME = {
		tallBelow: .7,
		near: .2,
		far: 160,
		keystone: 8.88,
		middle: 4.35,
		head: {
			from: .155,
			fades: .08,
			atAspect: 16 / 9
		},
		aside: {
			above: 2.12,
			lowAbove: 1.95,
			lowBelow: 840,
			head: .07
		}
	};
	function gateAside(width, height) {
		const { above, lowAbove, lowBelow } = GATE_FRAME.aside;
		const aspect = width / Math.max(1, height);
		return aspect >= above || aspect >= lowAbove && height <= lowBelow;
	}
	function gateTop(width, height, up) {
		const { keystone, middle, head, aside } = GATE_FRAME;
		const aspect = width / Math.max(1, height);
		const room = gateAside(width, height) ? aside.head : head.from - head.fades * (aspect - head.atAspect);
		return Math.min(GATE_WINDOWS.wide.high, keystone + room * up, middle + up / 2);
	}
	function gateView(width, height) {
		const name = width / Math.max(1, height) < GATE_FRAME.tallBelow ? "tall" : "wide";
		const whole = GATE_WINDOWS[name];
		const across = whole.right - whole.left;
		const up = whole.high - whole.low;
		const metre = Math.max(width / across, height / up);
		const halfAcross = width / metre / 2;
		const halfUp = height / metre / 2;
		const high = name === "tall" ? (whole.low + whole.high) / 2 + halfUp : gateTop(width, height, halfUp * 2);
		return {
			name,
			window: {
				left: -halfAcross,
				right: halfAcross,
				low: high - 2 * halfUp,
				high
			}
		};
	}
	// src/title-gate/orders.ts
	var BEATS = [
		"drawn",
		"turned",
		"strained",
		"passing",
		"passed",
		"settled",
		"failed"
	];
	function readBeat(said) {
		return BEATS.find((beat) => beat === said) ?? null;
	}
	// src/title-gate/host.ts
	var GATE_HOST = {
		sharpest: 2,
		mostPixels: 74e5
	};
	function gatePixels(width, height, ratio) {
		const wanted = Math.min(GATE_HOST.sharpest, Math.max(1, ratio));
		const scale = Math.min(wanted, Math.sqrt(GATE_HOST.mostPixels / Math.max(1, width * height)));
		return {
			width: Math.max(1, Math.round(width * scale)),
			height: Math.max(1, Math.round(height * scale))
		};
	}
	function wireOf(launch) {
		try {
			return launch();
		} catch {
			return null;
		}
	}
	function createGateHost(parts) {
		let running = null;
		let drawn = false;
		let waits = [];
		let filled = 0;
		const finish = (beat) => {
			const ready = waits.filter((wait) => wait.beat === beat);
			waits = waits.filter((wait) => wait.beat !== beat);
			ready.forEach((wait) => wait.done(true));
		};
		const pixels = () => {
			const { width, height, ratio } = parts.size();
			return gatePixels(width, height, ratio);
		};
		const plateNow = () => {
			const { width, height } = parts.size();
			return gateView(width, height).name;
		};
		const stop = () => {
			if (running === null) return;
			running.wire.close();
			running = null;
			drawn = false;
			parts.show(false);
			const left = waits;
			waits = [];
			left.forEach((wait) => wait.done(false));
		};
		const start = () => {
			if (running !== null) return;
			const plate = plateNow();
			const wire = wireOf(() => parts.wire(plate, pixels()));
			if (wire === null) return;
			running = {
				wire,
				plate
			};
			wire.send({
				kind: "load",
				share: filled
			});
			wire.listen((said) => {
				const beat = readBeat(said);
				if (beat === null || running?.wire !== wire) return;
				if (beat === "failed") {
					stop();
					return;
				}
				if (beat === "drawn") {
					drawn = true;
					parts.show(true);
				}
				finish(beat);
			}, () => {
				if (running?.wire === wire) stop();
			});
		};
		return {
			start,
			stop,
			live: () => drawn,
			send(order) {
				running?.wire.send(order);
			},
			heard(beat, withinMs) {
				if (running === null) return Promise.resolve(false);
				if (beat === "drawn" && drawn) return Promise.resolve(true);
				return new Promise((resolve) => {
					const cancel = parts.timers.after(withinMs, () => {
						waits = waits.filter((other) => other !== wait);
						resolve(false);
					});
					const wait = {
						beat,
						done(heard) {
							cancel();
							resolve(heard);
						}
					};
					waits = [...waits, wait];
				});
			},
			fill(share) {
				filled = share;
				running?.wire.send({
					kind: "load",
					share
				});
			},
			fit() {
				if (running === null) return;
				if (plateNow() !== running.plate) {
					stop();
					start();
					return;
				}
				running.wire.send({
					kind: "size",
					...pixels()
				});
			}
		};
	}
	// src/title-gate/gate-sound.ts
	var { ring, bars, strain, back } = {
		attention: {
			rate: 7,
			angle: .012,
			glow: .7,
			seam: .4
		},
		ring: {
			at: .05,
			rate: 9,
			damping: .82,
			turn: Math.PI / 2,
			lands: .42
		},
		bars: {
			low: .36,
			high: .46,
			takes: .32,
			power: 1.8,
			bounce: .05,
			bounceRate: 13,
			bounceSpeed: 20
		},
		strain: {
			at: .84,
			holds: .22,
			rate: 5,
			angle: .026,
			tremble: .0016,
			tremors: [31, 47]
		},
		swing: {
			rate: 3.1,
			angle: 1.4
		},
		walk: {
			after: .26,
			rate: 2.7,
			from: -17,
			to: 1.4
		},
		cross: {
			passes: {
				lobby: .55,
				mist: .74
			},
			takes: {
				lobby: 1.7,
				mist: 1.02
			},
			clearFrom: .5,
			clearTo: 1.35,
			mistFrom: .16,
			mistTo: 1
		},
		thin: {
			takes: 1.2,
			slows: 1.6
		},
		rush: {
			farShutter: .012,
			nearShutter: .026,
			farEye: -14,
			nearEye: -6.5,
			nearest: 1.6,
			arch: .2,
			most: .085
		},
		back: {
			takes: 1.7,
			walkRate: 3.6,
			swingAfter: .12,
			swingRate: 4.2,
			clearTo: .55,
			barsAfter: 1.05,
			ringAfter: 1.1,
			ringRate: 9
		},
		fill: {
			rate: 5,
			fullFrom: .996,
			flash: 1.9
		},
		light: {
			eye: .55,
			seam: 1,
			dawn: 1,
			swell: .75
		},
		shake: {
			fade: 9,
			across: 38,
			up: 53,
			ring: .02,
			bar: .012,
			part: .034
		}
	};
	var CLOSING = {
		shutAfter: 4 / back.swingRate,
		millisecondsPerSecond: 1e3
	};
	var GATE_NOTES = {
		press: [
			{
				action: "gate_turn",
				at: ring.at
			},
			{
				action: "gate_bar",
				at: bars.low + bars.takes
			},
			{
				action: "gate_bar",
				at: bars.high + bars.takes
			},
			{
				action: "gate_strain",
				at: strain.at
			}
		],
		part: [{
			action: "gate_part",
			at: 0
		}],
		back: [
			{
				action: "gate_shut",
				at: back.swingAfter + CLOSING.shutAfter
			},
			{
				action: "gate_bar",
				at: back.barsAfter + bars.takes
			},
			{
				action: "gate_turn",
				at: back.ringAfter
			}
		]
	};
	function createGateSound(parts) {
		let waiting = [];
		const hush = () => {
			for (const cancel of waiting) cancel();
			waiting = [];
		};
		const score = (notes) => {
			hush();
			waiting = notes.map((note) => parts.timers.after(note.at * CLOSING.millisecondsPerSecond, () => parts.play(note.action)));
		};
		return { follow(order) {
			switch (order.kind) {
				case "press":
				case "part":
				case "back":
					score(GATE_NOTES[order.kind]);
					break;
				case "rest": hush();
			}
		} };
	}
	// src/title-gate/screen-ratio.ts
	function ratioQuery(ratio) {
		return `(resolution: ${ratio}dppx)`;
	}
	function watchRatio(parts, changed) {
		const wait = () => parts.query(ratioQuery(parts.ratio())).addEventListener("change", () => {
			wait();
			changed();
		}, { once: true });
		wait();
	}
	// src/title-gate/gate-worker.ts?worker&inline
	var jsContent = "(function() {\n	// src/title-gate/motion.ts\n	const GATE_MOTION = {\n		attention: {\n			rate: 7,\n			angle: .012,\n			glow: .7,\n			seam: .4\n		},\n		ring: {\n			at: .05,\n			rate: 9,\n			damping: .82,\n			turn: Math.PI / 2,\n			lands: .42\n		},\n		bars: {\n			low: .36,\n			high: .46,\n			takes: .32,\n			power: 1.8,\n			bounce: .05,\n			bounceRate: 13,\n			bounceSpeed: 20\n		},\n		strain: {\n			at: .84,\n			holds: .22,\n			rate: 5,\n			angle: .026,\n			tremble: .0016,\n			tremors: [31, 47]\n		},\n		swing: {\n			rate: 3.1,\n			angle: 1.4\n		},\n		walk: {\n			after: .26,\n			rate: 2.7,\n			from: -17,\n			to: 1.4\n		},\n		cross: {\n			passes: {\n				lobby: .55,\n				mist: .74\n			},\n			takes: {\n				lobby: 1.7,\n				mist: 1.02\n			},\n			clearFrom: .5,\n			clearTo: 1.35,\n			mistFrom: .16,\n			mistTo: 1\n		},\n		thin: {\n			takes: 1.2,\n			slows: 1.6\n		},\n		rush: {\n			farShutter: .012,\n			nearShutter: .026,\n			farEye: -14,\n			nearEye: -6.5,\n			nearest: 1.6,\n			arch: .2,\n			most: .085\n		},\n		back: {\n			takes: 1.7,\n			walkRate: 3.6,\n			swingAfter: .12,\n			swingRate: 4.2,\n			clearTo: .55,\n			barsAfter: 1.05,\n			ringAfter: 1.1,\n			ringRate: 9\n		},\n		fill: {\n			rate: 5,\n			fullFrom: .996,\n			flash: 1.9\n		},\n		light: {\n			eye: .55,\n			seam: 1,\n			dawn: 1,\n			swell: .75\n		},\n		shake: {\n			fade: 9,\n			across: 38,\n			up: 53,\n			ring: .02,\n			bar: .012,\n			part: .034\n		}\n	};\n	const GATE_AT_REST = {\n		pressed: null,\n		parted: null,\n		thinned: null,\n		returned: null,\n		ending: \"lobby\"\n	};\n	function clamp(value, low = 0, high = 1) {\n		return Math.min(high, Math.max(low, value));\n	}\n	function ease(from, to, value) {\n		const share = clamp((value - from) / (to - from));\n		return share * share * (3 - 2 * share);\n	}\n	function thinning(age) {\n		const { takes, slows } = GATE_MOTION.thin;\n		return 1 - (1 - clamp(age / takes)) ** slows;\n	}\n	function springTo(age, rate, damping = 1) {\n		if (age <= 0) return 0;\n		const fade = Math.exp(-damping * rate * age);\n		if (damping >= 1) return 1 - (1 + rate * age) * fade;\n		const swing = rate * Math.sqrt(1 - damping * damping);\n		return 1 - fade * (Math.cos(swing * age) + damping * rate / swing * Math.sin(swing * age));\n	}\n	const GATE_UNFILLED = {\n		level: 0,\n		speed: 0,\n		fullAt: null\n	};\n	function filledTo(share) {\n		return {\n			level: share,\n			speed: 0,\n			fullAt: share >= 1 ? Number.NEGATIVE_INFINITY : null\n		};\n	}\n	function fillStep(fill, target, now, step) {\n		const { rate, fullFrom } = GATE_MOTION.fill;\n		const speed = fill.speed + (rate * rate * (target - fill.level) - 2 * rate * fill.speed) * step;\n		const level = Math.max(fill.level, Math.min(1, fill.level + Math.max(0, speed) * step));\n		if (target < 1 || level < fullFrom) return {\n			level,\n			speed,\n			fullAt: null\n		};\n		return {\n			level: 1,\n			speed: 0,\n			fullAt: fill.fullAt ?? now\n		};\n	}\n	function fillFlash(fill, now) {\n		return fill.fullAt === null ? 0 : Math.exp(-GATE_MOTION.fill.flash * (now - fill.fullAt));\n	}\n	function barSlide(age) {\n		const { takes, power, bounce, bounceRate, bounceSpeed } = GATE_MOTION.bars;\n		if (age <= 0) return 0;\n		if (age < takes) return (age / takes) ** power;\n		const after = age - takes;\n		return 1 - bounce * Math.exp(-bounceRate * after) * Math.abs(Math.sin(bounceSpeed * after));\n	}\n	function gateImpacts(times) {\n		const { ring, bars, shake } = GATE_MOTION;\n		const locks = times.pressed === null ? [] : [\n			{\n				at: times.pressed + ring.lands,\n				power: shake.ring\n			},\n			{\n				at: times.pressed + bars.low + bars.takes,\n				power: shake.bar\n			},\n			{\n				at: times.pressed + bars.high + bars.takes,\n				power: shake.bar\n			}\n		];\n		return times.parted === null ? locks : [...locks, {\n			at: times.parted,\n			power: shake.part\n		}];\n	}\n	function sway(times, now) {\n		const { fade, across, up } = GATE_MOTION.shake;\n		return gateImpacts(times).reduce((sum, hit) => {\n			const age = now - hit.at;\n			if (age <= 0) return sum;\n			const power = hit.power * Math.exp(-fade * age);\n			return [sum[0] + power * .5 * Math.sin(across * age), sum[1] + power * Math.sin(up * age)];\n		}, [0, 0]);\n	}\n	function restingPose(attention) {\n		const { attention: held, walk } = GATE_MOTION;\n		return {\n			ring: 0,\n			low: 0,\n			high: 0,\n			angle: held.angle * attention,\n			eye: walk.from,\n			rush: 0,\n			across: 0,\n			up: 0,\n			glow: held.glow * attention,\n			seam: held.seam * attention,\n			dawn: 0,\n			clear: 0,\n			mist: 0\n		};\n	}\n	function rushOf(age, rate, eye) {\n		const { walk, rush } = GATE_MOTION;\n		if (age <= 0) return 0;\n		const speed = (walk.to - walk.from) * rate * rate * age * Math.exp(-rate * age);\n		const shutter = rush.farShutter + (rush.nearShutter - rush.farShutter) * ease(rush.farEye, rush.nearEye, eye);\n		return Math.min(rush.most, shutter * speed / Math.max(rush.nearest, Math.abs(rush.arch - eye)));\n	}\n	function returningPose(age, attention) {\n		const { back, swing, walk, ring } = GATE_MOTION;\n		const rest = restingPose(attention);\n		const home = springTo(age, back.walkRate);\n		const shut = springTo(age - back.swingAfter, back.swingRate);\n		const barred = 1 - barSlide(age - back.barsAfter);\n		const eye = walk.to + (walk.from - walk.to) * home;\n		return {\n			...rest,\n			ring: ring.turn * (1 - springTo(age - back.ringAfter, back.ringRate, ring.damping)),\n			low: barred,\n			high: barred,\n			angle: swing.angle * (1 - shut) + rest.angle * shut,\n			eye,\n			rush: rushOf(age, back.walkRate, eye),\n			glow: Math.max(rest.glow, 1 - springTo(age - back.ringAfter, back.ringRate)),\n			seam: Math.max(rest.seam, 1 - shut),\n			dawn: 1 - shut,\n			clear: 1 - ease(0, back.clearTo, age)\n		};\n	}\n	function strainAt(age) {\n		const { strain } = GATE_MOTION;\n		const pressed = springTo(age, strain.rate);\n		const [slow, fast] = strain.tremors;\n		return strain.angle * pressed + strain.tremble * pressed * Math.sin(slow * age) * Math.sin(fast * age);\n	}\n	function gatePose(times, now, attention) {\n		if (times.returned !== null) return returningPose(now - times.returned, attention);\n		const rest = restingPose(attention);\n		if (times.pressed === null) return rest;\n		const { ring, bars, strain, swing, walk, cross, light } = GATE_MOTION;\n		const age = now - times.pressed;\n		const parted = times.parted === null ? 0 : Math.max(0, now - times.parted);\n		const opening = springTo(parted, swing.rate);\n		const [across, up] = sway(times, now);\n		const straining = Math.max(rest.angle, strainAt(age - strain.at));\n		const released = ease(0, strain.at, age);\n		const thinned = times.thinned === null ? 0 : thinning(now - times.thinned);\n		const eye = walk.from + (walk.to - walk.from) * springTo(parted - walk.after, walk.rate);\n		const misty = times.ending === \"mist\" ? clamp((parted - cross.mistFrom) / (cross.mistTo - cross.mistFrom)) : 0;\n		return {\n			ring: ring.turn * springTo(age - ring.at, ring.rate, ring.damping),\n			low: barSlide(age - bars.low),\n			high: barSlide(age - bars.high),\n			angle: straining + (swing.angle - straining) * opening,\n			eye,\n			rush: rushOf(parted - walk.after, walk.rate, eye),\n			across,\n			up,\n			glow: Math.max(rest.glow, light.eye + (1 - light.eye) * released),\n			seam: Math.max(rest.seam, released * light.seam),\n			dawn: light.dawn * ease(0, light.swell, parted),\n			clear: Math.max(times.ending === \"lobby\" ? ease(cross.clearFrom, cross.clearTo, parted) : 0, thinned),\n			mist: misty * (1 - thinned)\n		};\n	}\n	function strainReached(times, now) {\n		const { at, holds } = GATE_MOTION.strain;\n		return times.pressed !== null && now - times.pressed >= at + holds;\n	}\n	function passing(times, now) {\n		return times.parted !== null && now - times.parted >= GATE_MOTION.cross.passes[times.ending];\n	}\n	function crossedAt(times) {\n		return times.parted === null ? null : times.parted + GATE_MOTION.cross.takes[times.ending];\n	}\n	function passed(times, now) {\n		const at = crossedAt(times);\n		return at !== null && now >= at;\n	}\n	function settled(times, now) {\n		if (times.returned !== null) return now - times.returned >= GATE_MOTION.back.takes;\n		return times.thinned !== null && now - times.thinned >= GATE_MOTION.thin.takes;\n	}\n	// src/title-gate/player.ts\n	const GATE_PLAYER = {\n		longestStep: .05,\n		attendRate: 7,\n		fire: { takes: .9 },\n		storm: {\n			first: 5.5,\n			every: 13,\n			spread: 9,\n			flashes: [\n				0,\n				.11,\n				.34\n			],\n			powers: [\n				.7,\n				1,\n				.45\n			],\n			fade: 7\n		}\n	};\n	function boltLight(age) {\n		const { flashes, powers, fade } = GATE_PLAYER.storm;\n		return flashes.reduce((sum, at, index) => {\n			const since = age - at;\n			return since < 0 ? sum : sum + (powers[index] ?? 0) * Math.min(1, since / .02) * Math.exp(-fade * since);\n		}, 0);\n	}\n	function createGatePlayer(parts) {\n		const attention = {\n			level: 0,\n			speed: 0,\n			target: 0\n		};\n		let now = 0;\n		let times = GATE_AT_REST;\n		let colour = [\n			0,\n			0,\n			0\n		];\n		let fill = GATE_UNFILLED;\n		let share = 0;\n		let told = false;\n		let strike = GATE_PLAYER.storm.first;\n		let said = /* @__PURE__ */ new Set();\n		const say = (beat, due) => {\n			if (!due || said.has(beat)) return;\n			said = /* @__PURE__ */ new Set([...said, beat]);\n			parts.say(beat);\n		};\n		const begin = (next) => {\n			times = next;\n			said = new Set(said.has(\"drawn\") ? [\"drawn\"] : []);\n		};\n		const lean = (step) => {\n			const pull = GATE_PLAYER.attendRate;\n			attention.speed += (pull * pull * (attention.target - attention.level) - 2 * pull * attention.speed) * step;\n			attention.level = Math.min(1, Math.max(0, attention.level + attention.speed * step));\n		};\n		const storm = () => {\n			const age = now - strike;\n			if (age > 1.5) strike = now + GATE_PLAYER.storm.every + parts.chance() * GATE_PLAYER.storm.spread;\n			return age < 0 ? 0 : boltLight(age);\n		};\n		return {\n			order(order) {\n				switch (order.kind) {\n					case \"attend\":\n						attention.target = order.held ? 1 : 0;\n						break;\n					case \"load\":\n						share = Math.max(share, order.share);\n						if (now === 0 || !told) fill = filledTo(share);\n						told = true;\n						break;\n					case \"press\":\n						colour = order.colour;\n						begin({\n							...GATE_AT_REST,\n							pressed: now,\n							ending: order.ending\n						});\n						break;\n					case \"part\":\n						times = {\n							...times,\n							parted: now\n						};\n						break;\n					case \"thin\":\n						times = {\n							...times,\n							thinned: Math.max(now, crossedAt(times) ?? now)\n						};\n						break;\n					case \"back\":\n						begin({\n							...GATE_AT_REST,\n							returned: now\n						});\n						break;\n					case \"rest\": begin(GATE_AT_REST);\n				}\n			},\n			frame(step) {\n				const moved = Math.min(GATE_PLAYER.longestStep, Math.max(0, step));\n				now += moved;\n				lean(moved);\n				fill = fillStep(fill, share, now, moved);\n				const pose = gatePose(times, now, attention.level);\n				parts.draw({\n					pose,\n					time: now,\n					fire: springTo(now, 1 / GATE_PLAYER.fire.takes * 4),\n					bolt: storm(),\n					fill: fill.level,\n					flash: fillFlash(fill, now),\n					sinceRelease: times.pressed === null ? null : now - times.pressed,\n					sincePart: times.parted === null ? null : now - times.parted,\n					mistAlone: times.thinned === null || now < times.thinned ? null : thinning(now - times.thinned),\n					mistColour: colour\n				});\n				say(\"drawn\", true);\n				say(\"turned\", times.returned !== null);\n				say(\"strained\", strainReached(times, now));\n				say(\"passing\", passing(times, now));\n				say(\"passed\", passed(times, now));\n				if (settled(times, now)) {\n					say(\"settled\", true);\n					if (times.returned !== null) begin(GATE_AT_REST);\n				}\n			}\n		};\n	}\n	// src/title-gate/shaders.ts\n	const GATE_LIGHT = {\n		exposure: 1.6,\n		gamma: 2.2,\n		gap: [\n			.62,\n			.82,\n			1\n		],\n		bolt: [\n			.7,\n			.82,\n			1\n		],\n		fire: [\n			1,\n			.47,\n			.17\n		],\n		moon: [\n			.49,\n			.69,\n			1\n		],\n		tint: {\n			least: .25,\n			most: .95,\n			floor: .0015\n		},\n		shed: {\n			soft: .045,\n			share: .7,\n			knee: .9,\n			near: 4.5,\n			floor: .004,\n			least: .25,\n			most: 1.9,\n			plain: .25\n		},\n		dawn: [\n			.5,\n			.7,\n			.95\n		],\n		mistSettles: .55,\n		crisp: -.5\n	};\n	const CRISP = GATE_LIGHT.crisp.toFixed(2);\n	const vector = (parts) => `vec3(${parts.map((part) => part.toFixed(4)).join(\", \")})`;\n	const GATE_HEAD = `#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;\n`;\n	const GATE_SCENE = `\nuniform mat4 u_lens;\nuniform vec3 u_camera;\nuniform vec4 u_window;\nuniform vec4 u_doorWindow;\nuniform float u_time;\nuniform float u_ring;\nuniform float u_angle;\nuniform float u_glow;\nuniform float u_fill;\nuniform float u_flash;\nuniform float u_seam;\nuniform float u_dawn;\nuniform float u_fire;\nuniform float u_bolt;\nuniform float u_clear;\nuniform float u_mist;\nuniform vec3 u_mistColour;\nuniform vec2 u_size;\nuniform sampler2D u_noise;\nconst float REACH = 17.0;\nconst float EYE = 1.55;\nconst float PLANE = 1.2;\nconst float HALF = 3.5;\nconst float SEAL = 3.17;\nconst vec3 GAP = ${vector(GATE_LIGHT.gap)};\nconst vec3 BOLT = ${vector(GATE_LIGHT.bolt)};\nconst vec3 FIRE = ${vector(GATE_LIGHT.fire)};\nconst vec3 MOON = ${vector(GATE_LIGHT.moon)};\nconst vec3 DAWN = ${vector(GATE_LIGHT.dawn)};\nvec4 project(vec3 world) {\n  return u_lens * vec4(world.x - u_camera.x, world.y - u_camera.y, world.z - u_camera.z, 1.0);\n}\nvec2 spot(vec4 frame, vec3 world) {\n  float share = REACH / (world.y + REACH);\n  return vec2((world.x * share - frame.x) / (frame.y - frame.x), (EYE + (world.z - EYE) * share - frame.z) / (frame.w - frame.z));\n}\nfloat noise(vec2 at) {\n  return texture(u_noise, at).r;\n}\nfloat clouds(vec2 at) {\n  return noise(at) * 0.55 + noise(at * 2.13 + 0.37) * 0.28 + noise(at * 4.41 + 0.71) * 0.17;\n}\nvec2 cell(vec2 at, vec2 tile, vec2 tiles) {\n  vec2 inset = vec2(0.002);\n  return (tile + clamp(at, inset, 1.0 - inset)) / tiles;\n}\nfloat misted() {\n  return smoothstep(${GATE_LIGHT.mistSettles.toFixed(2)}, 1.0, u_mist);\n}\nfloat gapWidth() {\n  return HALF * (1.0 - cos(u_angle));\n}\nfloat hole(vec2 plane) {\n  float away = 0.2 - u_camera.y;\n  if (away < 0.02) return 1.0;\n  vec2 wall = plane * away / REACH + u_camera.xz;\n  return 1.0 - smoothstep(3.7, 4.0, length(vec2(wall.x, max(wall.y - 3.2, 0.0))));\n}\nfloat spill(vec3 at) {\n  float share = clamp((PLANE - at.y) / (9.5 - at.y), 0.0, 1.0);\n  float middle = at.x * (1.0 - share);\n  float reach = HALF * share + 0.02;\n  float gap = gapWidth();\n  float seen = max(0.0, min(middle + reach, gap) - max(middle - reach, -gap));\n  return smoothstep(0.0, 1.0, seen / (2.0 * reach));\n}\n`;\n	const GATE_PAINT = `\nvec3 unpack(vec3 shown) {\n  return -log(1.0 - min(pow(max(shown, vec3(0.0)), vec3(${GATE_LIGHT.gamma.toFixed(1)})), vec3(0.995))) / ${GATE_LIGHT.exposure.toFixed(2)};\n}\nvec3 pack(vec3 light) {\n  return pow(max(1.0 - exp(-${GATE_LIGHT.exposure.toFixed(2)} * max(light, vec3(0.0))), vec3(0.0)), vec3(${(1 / GATE_LIGHT.gamma).toFixed(5)}));\n}\nvec3 struck(vec3 light, float warm, float bolt) {\n  vec3 lamp = mix(MOON, FIRE, clamp(warm, 0.0, 1.0));\n  vec3 own = light / lamp + ${GATE_LIGHT.tint.floor.toFixed(4)};\n  own /= max(own.r, max(own.g, own.b));\n  return BOLT * bolt * bolt * u_bolt * (${GATE_LIGHT.tint.least.toFixed(2)} + ${GATE_LIGHT.tint.most.toFixed(2)} * own);\n}\nvec4 shown(vec3 light, float alpha) {\n  float grain = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;\n  return vec4((pack(light) + grain) * alpha, alpha);\n}\n`;\n	const PLATE_VERTEX = `${GATE_HEAD}${GATE_SCENE}\nin vec2 a_spot;\nuniform sampler2D u_depth;\nuniform vec2 u_depthRange;\nout vec2 v_spot;\nout vec3 v_world;\nvoid main() {\n  vec2 stored = texelFetch(u_depth, ivec2(a_spot * vec2(textureSize(u_depth, 0) - 1) + 0.5), 0).rg;\n  float near = (stored.r * 65280.0 + stored.g * 255.0) / 65535.0;\n  float away = 1.0 / mix(u_depthRange.x, u_depthRange.y, near);\n  vec2 flat_ = vec2(mix(u_window.x, u_window.y, a_spot.x), mix(u_window.z, u_window.w, a_spot.y) - EYE);\n  vec3 world = vec3(flat_.x * away / REACH, away - REACH, flat_.y * away / REACH + EYE);\n  v_spot = a_spot;\n  v_world = world;\n  gl_Position = project(world);\n}\n`;\n	const FRONT_SHARED = `\nuniform sampler2D u_plate;\nuniform sampler2D u_shares;\nuniform sampler2D u_posts;\nconst vec2 FRONT_TILES = vec2(2.0, 2.0);\nconst float POST = 4.434;\nvec2 postCell(vec2 plane) {\n  float side = step(0.0, plane.x);\n  float across = (plane.x - (side * 2.0 - 1.0) * POST) / 1.6 + 0.5;\n  return vec2((clamp(across, 0.004, 0.996) + side) * 0.5, clamp((plane.y + 0.4) / 2.85, 0.004, 0.996));\n}\nfloat shed(vec2 at, vec3 light) {\n  vec2 off = vec2(${GATE_LIGHT.shed.soft.toFixed(3)}) / vec2(u_window.y - u_window.x, u_window.w - u_window.z);\n  float sharp = texture(u_shares, cell(at, vec2(1.0, 0.0), FRONT_TILES)).r;\n  float round_ = texture(u_shares, cell(at + off, vec2(1.0, 0.0), FRONT_TILES)).r + texture(u_shares, cell(at - off, vec2(1.0, 0.0), FRONT_TILES)).r;\n  round_ += texture(u_shares, cell(at + vec2(off.x, -off.y), vec2(1.0, 0.0), FRONT_TILES)).r + texture(u_shares, cell(at + vec2(-off.x, off.y), vec2(1.0, 0.0), FRONT_TILES)).r;\n  float held = mix(sharp, round_ * 0.25, ${GATE_LIGHT.shed.share.toFixed(2)});\n  float level = held * held;\n  const vec3 EYES = vec3(0.3, 0.55, 0.15);\n  float around = dot(unpack(textureLod(u_plate, at, ${GATE_LIGHT.shed.near.toFixed(1)}).rgb), EYES);\n  float grain = clamp((dot(light, EYES) + ${GATE_LIGHT.shed.floor.toFixed(4)}) / (around + ${GATE_LIGHT.shed.floor.toFixed(4)}), ${GATE_LIGHT.shed.least.toFixed(2)}, ${GATE_LIGHT.shed.most.toFixed(2)});\n  return level / (1.0 + level * ${GATE_LIGHT.shed.knee.toFixed(2)}) * mix(grain, 1.0, ${GATE_LIGHT.shed.plain.toFixed(2)});\n}\nvec3 lit(vec2 at, vec3 world, vec3 light) {\n  float warm = texture(u_shares, cell(at, vec2(0.0, 0.0), FRONT_TILES)).r;\n  float gap = u_dawn + u_seam > 0.001 ? shed(at, light) : 0.0;\n  float bolt = texture(u_shares, cell(at, vec2(0.0, 1.0), FRONT_TILES)).r;\n  float side = world.x < 0.0 ? 0.0 : 0.37;\n  float flicker = u_fire * (0.86 + 0.34 * noise(vec2(u_time * 0.21 + side, side)));\n  vec3 struckLight = struck(light, warm, bolt) * 1.7;\n  light *= 1.0 - warm + warm * flicker;\n  light += GAP * gap * 0.62 * spill(world) * u_dawn;\n  light += GAP * gap * 0.16 * u_seam * exp(-abs(world.x) * 0.9);\n  light += struckLight;\n  float low = max(world.z + 0.8, 0.0);\n  float drift = clouds(vec2(world.x * 0.045 + u_time * 0.006, world.y * 0.05 + world.z * 0.03 - u_time * 0.003));\n  float fog = smoothstep(0.38, 0.78, drift) * exp(-low * 1.25) * 0.34;\n  vec3 air = vec3(0.028, 0.045, 0.075) + BOLT * u_bolt * 0.12 + GAP * 0.4 * spill(world) * u_dawn;\n  return mix(light, air, fog * smoothstep(0.6, 3.0, world.y - u_camera.y));\n}\n`;\n	const PLATE_FRAGMENT = `${GATE_HEAD}${GATE_SCENE}${GATE_PAINT}${FRONT_SHARED}\nin vec2 v_spot;\nin vec3 v_world;\nout vec4 o_colour;\nvoid main() {\n  float cover = smoothstep(0.12, 0.88, texture(u_shares, cell(v_spot, vec2(1.0, 1.0), FRONT_TILES)).r);\n  if (cover < 0.004) discard;\n  vec2 plane = vec2(mix(u_window.x, u_window.y, v_spot.x), mix(u_window.z, u_window.w, v_spot.y));\n  vec2 aside = vec2(abs(abs(plane.x) - POST), abs(plane.y - 1.025)) / vec2(0.8, 1.425);\n  float behind = (1.0 - smoothstep(0.9, 0.99, aside.x)) * (1.0 - smoothstep(0.93, 0.99, aside.y));\n  vec3 painted = mix(texture(u_plate, v_spot, ${CRISP}).rgb, texture(u_posts, postCell(plane), ${CRISP}).rgb, behind);\n  o_colour = shown(lit(v_spot, v_world, unpack(painted)), cover * (1.0 - smoothstep(0.8, 1.0, u_clear)));\n}\n`;\n	const POST_VERTEX = `${GATE_HEAD}${GATE_SCENE}\nin vec2 a_spot;\nuniform vec2 u_post;\nout vec2 v_plane;\nout vec3 v_world;\nvoid main() {\n  float share = REACH / (u_post.y + REACH);\n  vec2 plane = vec2(u_post.x * share + (a_spot.x - 0.5) * 1.6, a_spot.y * 2.85 - 0.4);\n  v_plane = plane;\n  v_world = vec3(plane.x / share, u_post.y, EYE + (plane.y - EYE) / share);\n  gl_Position = project(v_world);\n}\n`;\n	const POST_FRAGMENT = `${GATE_HEAD}${GATE_SCENE}${GATE_PAINT}${FRONT_SHARED}\nin vec2 v_plane;\nin vec3 v_world;\nout vec4 o_colour;\nvoid main() {\n  float cut = texture(u_posts, postCell(v_plane)).a;\n  if (cut < 0.004) discard;\n  vec2 at = vec2((v_plane.x - u_window.x) / (u_window.y - u_window.x), (v_plane.y - u_window.z) / (u_window.w - u_window.z));\n  o_colour = shown(lit(at, v_world, unpack(texture(u_plate, at, ${CRISP}).rgb)), cut * (1.0 - smoothstep(0.8, 1.0, u_clear)));\n}\n`;\n	const FULL_VERTEX = `${GATE_HEAD}\nin vec2 a_spot;\nout vec2 v_screen;\nvoid main() {\n  v_screen = a_spot;\n  gl_Position = vec4(a_spot * 2.0 - 1.0, 0.0, 1.0);\n}\n`;\n	const SKY_FRAGMENT = `${GATE_HEAD}${GATE_SCENE}${GATE_PAINT}\nin vec2 v_screen;\nuniform sampler2D u_sky;\nuniform sampler2D u_far;\nuniform vec4 u_view;\nout vec4 o_colour;\nvoid main() {\n  vec2 plane = vec2(mix(u_view.x, u_view.y, v_screen.x), mix(u_view.z, u_view.w, v_screen.y));\n  vec2 strip = vec2((plane.x + 13.0) / 26.0, (plane.y - 5.0) / 5.6);\n  vec4 far = texture(u_far, strip) * vec4(1.0, 1.0, 1.0, step(strip.y, 1.0));\n  vec2 at = vec2((plane.x + 13.0) / 26.0, (plane.y - 1.0) / 15.6);\n  float slow = u_time * 0.011;\n  vec2 bend = vec2(clouds(at * 0.6 + slow * 0.3), clouds(at * 0.6 + 0.5 - slow * 0.2)) - vec2(clouds(at * 0.6), clouds(at * 0.6 + 0.5));\n  vec3 light = unpack(texture(u_sky, at + bend * 0.16).rgb);\n  float flash = exp(-length((plane - vec2(5.2, 9.0)) * vec2(0.22, 0.32)));\n  light += BOLT * u_bolt * (0.05 + flash * 0.75) * (0.35 + clouds(at * 1.7 + 0.2));\n  light = mix(light, unpack(far.rgb) + BOLT * u_bolt * 0.02, far.a);\n  o_colour = shown(light, 1.0 - u_clear * hole(plane - vec2(0.0, EYE)));\n}\n`;\n	const BEYOND_FRAGMENT = `${GATE_HEAD}${GATE_SCENE}${GATE_PAINT}\nin vec2 v_screen;\nuniform vec4 u_view;\nout vec4 o_colour;\nvoid main() {\n  vec2 plane = vec2(mix(u_view.x, u_view.y, v_screen.x), mix(u_view.z, u_view.w, v_screen.y) - EYE);\n  float away = 5.05 - u_camera.y;\n  if (away < 0.05) discard;\n  vec2 at = plane * away / REACH + u_camera.xz;\n  float roll = clouds(vec2(at.x * 0.05 + u_time * 0.012, at.y * 0.06 - u_time * 0.02));\n  float core = exp(-length((at - vec2(0.0, 3.1)) * vec2(0.46, 0.36)));\n  float wisp = clouds(vec2(at.x * 0.13 - u_time * 0.02, at.y * 0.09 + u_time * 0.015));\n  vec3 light = DAWN * (0.07 + core * 1.7) * (0.24 + roll * 0.85 + wisp * 0.75) * max(u_dawn, u_seam * 0.55);\n  light = mix(light, u_mistColour, misted());\n  o_colour = shown(light, (1.0 - u_clear) * hole(plane));\n}\n`;\n	const PASSAGE_VERTEX = `${GATE_HEAD}${GATE_SCENE}\nin vec2 a_spot;\nuniform vec4 u_passageWindow;\nuniform float u_passageEye;\nout vec2 v_spot;\nout vec3 v_world;\nvoid main() {\n  float round_ = abs(a_spot.x - 0.5) * 2.0;\n  float side = a_spot.x < 0.5 ? -1.0 : 1.0;\n  float turn = min(round_ / 0.28, 1.0) * 1.5708;\n  vec2 at = vec2(sin(turn) * 3.78, 3.2 + cos(turn) * 3.78);\n  if (round_ > 0.28) at = vec2(3.78, 3.2 * (1.0 - min((round_ - 0.28) / 0.32, 1.0)));\n  if (round_ > 0.6) at = vec2(3.78 * (1.0 - (round_ - 0.6) / 0.4), 0.0);\n  vec3 world = vec3(at.x * side, mix(PLANE, 5.05, a_spot.y), at.y);\n  float share = -u_passageEye / (world.y - u_passageEye);\n  v_spot = vec2((world.x * share - u_passageWindow.x) / (u_passageWindow.y - u_passageWindow.x), (EYE + (world.z - EYE) * share - u_passageWindow.z) / (u_passageWindow.w - u_passageWindow.z));\n  v_world = world;\n  gl_Position = project(world);\n}\n`;\n	const PASSAGE_FRAGMENT = `${GATE_HEAD}${GATE_SCENE}${GATE_PAINT}\nin vec2 v_spot;\nin vec3 v_world;\nuniform sampler2D u_passage;\nout vec4 o_colour;\nvoid main() {\n  vec3 light = unpack(texture(u_passage, v_spot).rgb) * (0.04 + 0.36 * max(u_dawn, u_seam * 0.3));\n  light = mix(light, DAWN * u_dawn * 0.42, 0.35 * smoothstep(1.2, 5.05, v_world.y));\n  light = mix(light, u_mistColour, misted());\n  o_colour = shown(light, 1.0 - smoothstep(0.35, 1.0, u_clear));\n}\n`;\n	const DOOR_SHARED = `\nuniform float u_side;\nuniform sampler2D u_relief;\nconst vec2 DOOR_TILES = vec2(3.0, 2.0);\nconst vec2 DOOR_FLAT = vec2(7.0, 6.7);\nvec2 turned(vec2 flat_) {\n  vec2 from = flat_ - vec2(0.0, SEAL);\n  float reach = length(from);\n  float inside = step(0.6, reach) * step(reach, 1.01);\n  float turn = u_ring * inside;\n  float c = cos(turn), s = sin(turn);\n  return vec2(c * from.x - s * from.y, s * from.x + c * from.y) + vec2(0.0, SEAL);\n}\nvec4 part(vec2 flat_, vec2 tile) {\n  return texture(u_relief, cell(vec2(flat_.x / DOOR_FLAT.x + 0.5, flat_.y / DOOR_FLAT.y), tile, DOOR_TILES));\n}\nfloat relief(vec2 flat_) {\n  return part(flat_, vec2(2.0, 0.0)).r * 0.34 - 0.04;\n}\nvec3 swung(vec3 local) {\n  float hinge = u_side * HALF;\n  float c = cos(u_angle), s = sin(u_angle);\n  vec2 from = vec2(local.x - hinge, local.y - PLANE);\n  return vec3(hinge + from.x * c + u_side * s * from.y, PLANE - u_side * s * from.x + from.y * c, local.z);\n}\n`;\n	const LEAF_VERTEX = `${GATE_HEAD}${GATE_SCENE}${DOOR_SHARED}\nin vec2 a_spot;\nout vec2 v_flat;\nout vec3 v_world;\nvoid main() {\n  vec2 flat_ = vec2(u_side * HALF * (1.0 - a_spot.x), a_spot.y * DOOR_FLAT.y);\n  float high = relief(turned(flat_));\n  vec3 world = swung(vec3(flat_.x, PLANE - high, flat_.y));\n  v_flat = flat_;\n  v_world = world;\n  gl_Position = project(world);\n}\n`;\n	const DOOR_FIRE = `\nvec3 facing(vec3 local) {\n  float c = cos(u_angle), s = sin(u_angle);\n  return vec3(local.x * c + local.y * s * u_side, -local.x * s * u_side + local.y * c, local.z);\n}\nfloat flame(vec3 at, vec3 normal) {\n  vec3 left = vec3(-3.98, -1.74, 2.05) - at;\n  vec3 right = vec3(3.98, -1.74, 2.05) - at;\n  return max(dot(normal, normalize(left)), 0.0) / dot(left, left) + max(dot(normal, normalize(right)), 0.0) / dot(right, right);\n}\nfloat flicker(vec3 at) {\n  float side = at.x < 0.0 ? 0.0 : 0.37;\n  return u_fire * (0.86 + 0.34 * noise(vec2(u_time * 0.21 + side, side)));\n}\n`;\n	const LEAF_FRAGMENT = `${GATE_HEAD}${GATE_SCENE}${GATE_PAINT}${DOOR_SHARED}${DOOR_FIRE}\nin vec2 v_flat;\nin vec3 v_world;\nuniform sampler2D u_doors;\nout vec4 o_colour;\nvoid main() {\n  vec2 looked = turned(v_flat);\n  float high = relief(looked);\n  float inside = (1.0 - smoothstep(3.47, 3.52, length(vec2(v_flat.x, max(v_flat.y - 3.2, 0.0)))));\n  if (inside < 0.01) discard;\n  vec2 at = spot(u_doorWindow, vec3(looked.x, PLANE - high, looked.y));\n  vec3 light = unpack(texture(u_doors, at, ${CRISP}).rgb);\n  float warm = part(looked, vec2(0.0, 1.0)).r;\n  float glow = part(looked, vec2(1.0, 1.0)).r;\n  float bolt = part(looked, vec2(2.0, 1.0)).r;\n  vec2 tilt = vec2(part(looked, vec2(0.0, 0.0)).r, part(looked, vec2(1.0, 0.0)).r) * 2.0 - 1.0;\n  vec2 from = v_flat - vec2(0.0, SEAL);\n  float reach = length(from);\n  float turn = -u_ring * step(0.6, reach) * step(reach, 1.01);\n  tilt = vec2(cos(turn) * tilt.x - sin(turn) * tilt.y, sin(turn) * tilt.x + cos(turn) * tilt.y);\n  vec3 still = normalize(vec3(tilt.x, -sqrt(max(1.0 - dot(tilt, tilt), 0.04)), tilt.y));\n  vec3 normal = facing(still);\n  vec3 closed = vec3(v_flat.x, PLANE - high, v_flat.y);\n  float fired = clamp((flame(v_world, normal) + 0.006) / (flame(closed, still) + 0.006), 0.0, 1.8);\n  vec3 moon = normalize(vec3(-0.56, -0.72, 0.62));\n  float cooled = clamp((max(dot(normal, moon), 0.0) + 0.35) / (max(dot(still, moon), 0.0) + 0.35), 0.0, 1.6);\n  vec3 lit = light * ((1.0 - warm) * cooled + warm * fired * flicker(v_world));\n  vec3 beyond = vec3(0.0, 9.5, 4.0) - v_world;\n  vec3 view = normalize(vec3(u_camera.x, u_camera.y, u_camera.z + EYE) - v_world);\n  float graze = max(dot(normal, normalize(beyond)), 0.0);\n  float gleam = pow(max(dot(reflect(-view, normal), normalize(beyond)), 0.0), 14.0);\n  float strength = dot(light, vec3(0.333)) / (dot(light, vec3(0.333)) + 0.05);\n  float open = smoothstep(0.3, 0.8, -still.y);\n  lit += GAP * u_dawn * (graze * 0.38 + gleam * 0.5) * (0.2 + strength * 0.8) * open;\n  float seam = abs(v_flat.x);\n  float leak = exp(-seam * 70.0) * 1.4 + exp(-seam * 9.0) * 0.07;\n  float jag = 0.65 + 0.35 * noise(vec2(v_flat.y * 0.31, u_time * 0.35));\n  lit += GAP * leak * u_seam * jag * (1.0 - 0.6 * smoothstep(0.5, 1.2, u_angle));\n  float pulse = 0.8 + 0.2 * sin(u_time * 1.3 + reach * 5.0);\n  float around = fract(atan(from.x, from.y) / 6.2832 + 1.0);\n  float channel = smoothstep(0.6, 0.66, reach) * (1.0 - smoothstep(0.96, 1.01, reach));\n  float filled = u_fill >= 1.0 ? 1.0 : (1.0 - smoothstep(u_fill - 0.012, u_fill + 0.003, around)) * step(0.0005, u_fill);\n  float lead = filled * exp(-max(u_fill - around, 0.0) * 34.0) * (1.0 - smoothstep(0.97, 1.0, u_fill));\n  float held = channel * (filled * 0.62 + lead * 1.5) + u_flash;\n  lit += vec3(0.24, 0.62, 1.0) * glow * max(u_glow, held) * pulse * 2.2;\n  lit += struck(light, warm, bolt) * 1.5;\n  o_colour = shown(lit, inside * (1.0 - smoothstep(0.8, 1.0, u_clear)));\n}\n`;\n	const BAR_VERTEX = `${GATE_HEAD}${GATE_SCENE}${DOOR_SHARED}\nin vec2 a_spot;\nuniform vec4 u_bar;\nuniform float u_slide;\nout vec2 v_spot;\nout vec3 v_closed;\nout vec3 v_world;\nvoid main() {\n  vec2 flat_ = vec2(mix(u_bar.x, u_bar.y, a_spot.x), mix(u_bar.z, u_bar.w, a_spot.y));\n  float out_ = PLANE - 0.19;\n  vec2 share = vec2(REACH / (out_ + REACH));\n  vec3 rest = vec3(flat_.x / share.x, out_, EYE + (flat_.y - EYE) / share.y);\n  v_spot = a_spot;\n  v_closed = rest + vec3(u_side * u_slide, 0.0, 0.0);\n  v_world = swung(v_closed);\n  gl_Position = project(v_world);\n}\n`;\n	const BAR_FRAGMENT = `${GATE_HEAD}${GATE_SCENE}${GATE_PAINT}\nuniform float u_side;\n${DOOR_FIRE}\nin vec2 v_spot;\nin vec3 v_closed;\nin vec3 v_world;\nuniform sampler2D u_bars;\nuniform vec4 u_barCell;\nout vec4 o_colour;\nvoid main() {\n  vec4 bar = texture(u_bars, mix(u_barCell.xz, u_barCell.yw, v_spot), ${CRISP});\n  if (bar.a < 0.01) discard;\n  vec3 still = vec3(0.0, -1.0, 0.0);\n  float fired = clamp((flame(v_world, facing(still)) + 0.006) / (flame(v_closed, still) + 0.006), 0.0, 1.8);\n  vec3 light = unpack(bar.rgb) * (0.3 + 0.7 * fired * flicker(v_world)) * (1.0 + u_bolt * 1.4);\n  o_colour = shown(light, bar.a * (1.0 - smoothstep(0.8, 1.0, u_clear)));\n}\n`;\n	// src/title-gate/air-shaders.ts\n	const MIST_STREAM = {\n		rate: .42,\n		far: .62,\n		octaves: 2.1,\n		dawns: .7\n	};\n	const MIST_POUR = {\n		edge: .5,\n		reach: .85,\n		roll: .32,\n		wisp: .55,\n		door: -.08\n	};\n	const MIST_BANKS = {\n		low: .12,\n		high: .92,\n		dark: .36,\n		gain: 1.2\n	};\n	const MIST_WHOLE = MIST_POUR.edge + MIST_POUR.reach + MIST_POUR.roll + MIST_POUR.wisp;\n	const FLAME_VERTEX = `${GATE_HEAD}${GATE_SCENE}\nin vec2 a_spot;\nuniform vec2 u_post;\nout vec2 v_spot;\nvoid main() {\n  vec3 world = vec3(u_post.x + (a_spot.x - 0.5) * 2.6, u_post.y, 0.6 + a_spot.y * 2.7);\n  v_spot = a_spot;\n  gl_Position = project(world);\n}\n`;\n	const FLAME_FRAGMENT = `${GATE_HEAD}${GATE_SCENE}${GATE_PAINT}\nin vec2 v_spot;\nuniform vec2 u_post;\nout vec4 o_colour;\nvoid main() {\n  float own = u_post.x * 0.13;\n  vec2 at = vec2((v_spot.x - 0.5) * 3.467, v_spot.y * 1.543 - 0.434);\n  float rise = u_time * 0.42;\n  float sway = (noise(vec2(own, u_time * 0.09)) - 0.5) * at.y * 0.7;\n  float torn = (noise(vec2(at.x * 0.13 + own, at.y * 0.16 - rise)) - 0.5) * (0.25 + at.y * 1.15) + (noise(vec2(at.x * 0.31 + own, at.y * 0.36 - rise * 1.9)) - 0.5) * (0.1 + at.y * 0.55);\n  float x = at.x - sway + torn * 0.55;\n  float tall = 0.62 + 0.26 * noise(vec2(own + 0.4, u_time * 0.16)) + 0.1 * u_dawn;\n  float up = at.y / tall;\n  float wide = 0.44 * pow(clamp(1.0 - up, 0.0, 1.0), 0.7) * smoothstep(-0.02, 0.16, at.y + 0.06);\n  float body = (1.0 - smoothstep(wide * 0.15 - 0.03, wide, abs(x))) * (1.0 - smoothstep(0.35, 1.02, up + torn * 0.6));\n  body *= smoothstep(0.0, 0.05, at.y) * (1.0 - smoothstep(0.8, 1.0, at.y));\n  body *= 0.62 + 0.75 * noise(vec2(at.x * 0.2 + own, at.y * 0.2 - rise * 1.3));\n  float core = smoothstep(0.35, 1.1, body) * (1.0 - smoothstep(0.0, 0.75, up));\n  vec3 light = mix(vec3(0.75, 0.13, 0.015), vec3(1.0, 0.42, 0.08), smoothstep(0.1, 0.6, body)) * body * 2.3 + vec3(1.0, 0.72, 0.32) * core * 2.6;\n  float halo = exp(-length(vec2(at.x * 1.5, (at.y - 0.24) * 1.9)) * 3.1);\n  vec3 glow = FIRE * halo * 0.34 * (0.8 + 0.4 * noise(vec2(u_time * 0.21 + (u_post.x < 0.0 ? 0.0 : 0.37), u_post.x < 0.0 ? 0.0 : 0.37)));\n  float kept = 1.0 - smoothstep(0.12, 0.96, length((v_spot - vec2(0.5, 0.463)) * 2.0));\n  vec3 colour = pack(light * u_fire) + pack(glow * u_fire) * kept * kept;\n  o_colour = vec4(colour, max(colour.r, max(colour.g, colour.b)) * smoothstep(0.2, 0.9, body) * 0.7);\n}\n`;\n	const MOTE_VERTEX = `${GATE_HEAD}${GATE_SCENE}\nin vec4 a_seed;\nuniform int u_kind;\nuniform float u_since;\nuniform float u_scale;\nout float v_power;\nout vec3 v_tint;\nvoid main() {\n  vec3 world = vec3(0.0);\n  float size = 0.02;\n  v_power = 0.0;\n  v_tint = FIRE;\n  if (u_kind == 0) {\n    float life = 1.6 + a_seed.w * 2.2;\n    float age = fract(u_time / life + a_seed.z);\n    float side = a_seed.x < 0.5 ? -1.0 : 1.0;\n    float turn = a_seed.y * 6.2832;\n    world = vec3(side * 3.98 + cos(turn) * 0.24 * (1.0 + age * 1.6) + sin(age * 7.0 + a_seed.w * 9.0) * 0.12, -1.74 + sin(turn) * 0.24, 1.7 + age * (1.3 + a_seed.w * 1.9));\n    size = mix(0.022, 0.008, age);\n    v_power = smoothstep(0.0, 0.12, age) * pow(max(1.0 - age, 0.0), 1.4) * step(0.45, a_seed.y) * u_fire * 1.6;\n    v_tint = mix(vec3(1.0, 0.62, 0.22), vec3(1.0, 0.24, 0.05), age);\n  } else {\n    float wait = a_seed.w * 0.5;\n    float age = u_since - wait;\n    float fade = 0.9 + a_seed.z * 1.5;\n    if (age > 0.0 && age < fade) {\n      float share = age / fade;\n      if (u_kind == 1) {\n        float turn = (a_seed.x - 0.5) * 3.0;\n        world = vec3(sin(turn) * 3.6, 0.7 + a_seed.y * 0.7, 3.2 + cos(turn) * 3.6);\n        world.z -= 0.35 * age + 1.1 * age * age * (0.4 + a_seed.y * 0.6);\n        world.x += (a_seed.z - 0.5) * age * 0.3;\n        size = mix(0.012, 0.07, a_seed.y * a_seed.y) * (1.0 + share * 2.2);\n        v_power = 0.16;\n      } else {\n        world = vec3((a_seed.x - 0.5) * 6.4, 1.0 - age * (1.6 + a_seed.y * 2.6) * exp(-share), 0.06 + a_seed.z * 0.5 * share + a_seed.y * 0.3 * age);\n        size = mix(0.1, 0.42, a_seed.y) * (0.6 + share * 1.8);\n        v_power = 0.07;\n      }\n      v_power *= smoothstep(0.0, 0.1, share) * pow(max(1.0 - share, 0.0), 1.5);\n      v_tint = mix(vec3(0.34, 0.3, 0.28), GAP * 1.5, u_dawn * 0.8);\n    }\n  }\n  gl_Position = v_power > 0.0 ? project(world) : vec4(2.0, 2.0, 2.0, 1.0);\n  gl_PointSize = clamp(size * u_scale / max(gl_Position.w, 0.4), 1.5, 220.0);\n}\n`;\n	const MOTE_FRAGMENT = `${GATE_HEAD}\nin float v_power;\nin vec3 v_tint;\nuniform int u_kind;\nout vec4 o_colour;\nvoid main() {\n  float away = length(gl_PointCoord - 0.5) * 2.0;\n  float soft = u_kind == 0 ? exp(-away * away * 5.0) - 0.007 : pow(max(1.0 - away, 0.0), 1.6);\n  if (soft <= 0.0) discard;\n  float power = soft * v_power;\n  o_colour = vec4(v_tint * power, u_kind == 0 ? 0.0 : power * 0.5);\n}\n`;\n	const RAIN_VERTEX = `${GATE_HEAD}${GATE_SCENE}\nin vec2 a_spot;\nin vec4 a_seed;\nout float v_power;\nout vec2 v_spot;\nvoid main() {\n  float y = mix(-15.2, 0.0, pow(a_seed.z, 0.6));\n  float away = y + REACH;\n  float reach = away * 0.72;\n  float speed = 9.0 + a_seed.w * 3.5;\n  float fall = fract(a_seed.y + u_time * speed / 16.0);\n  vec3 low = vec3((a_seed.x * 2.0 - 1.0) * reach, y, 13.0 - fall * 16.0);\n  float tall = 0.42 + a_seed.w * 0.3;\n  float wide = 0.0022 + away * 0.00028;\n  vec3 world = low + vec3((a_spot.x - 0.5) * wide * 2.0 + a_spot.y * tall * 0.07, 0.0, a_spot.y * tall);\n  float fired = exp(-length(vec2(abs(world.x) - 3.98, world.z - 2.0)) * 0.55);\n  v_power = 0.05 + fired * 0.16 * u_fire + u_bolt * 0.22 + u_dawn * 0.1 * exp(-abs(world.x) * 0.5);\n  v_spot = a_spot;\n  gl_Position = project(world);\n}\n`;\n	const RAIN_FRAGMENT = `${GATE_HEAD}\nin float v_power;\nin vec2 v_spot;\nout vec4 o_colour;\nvoid main() {\n  float power = v_power * smoothstep(0.0, 0.5, v_spot.x) * (1.0 - smoothstep(0.5, 1.0, v_spot.x)) * smoothstep(0.0, 0.3, v_spot.y) * (1.0 - smoothstep(0.4, 1.0, v_spot.y));\n  o_colour = vec4(vec3(0.72, 0.82, 1.0) * power, 0.0);\n}\n`;\n	const SHAFT_FRAGMENT = `${GATE_HEAD}${GATE_SCENE}${GATE_PAINT}\nin vec2 v_screen;\nuniform vec4 u_view;\nout vec4 o_colour;\nvoid main() {\n  vec2 plane = vec2(mix(u_view.x, u_view.y, v_screen.x), mix(u_view.z, u_view.w, v_screen.y) - EYE) / REACH;\n  float sum = 0.0;\n  float start = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);\n  for (int index = 0; index < 10; index += 1) {\n    float y = PLANE - 0.1 - (float(index) + start) * 0.75;\n    float away = y - u_camera.y;\n    if (away < 0.3) continue;\n    vec3 at = vec3(plane.x * away + u_camera.x, y, plane.y * away + EYE + u_camera.z);\n    float tall = 3.2 + sqrt(max(HALF * HALF - at.x * at.x, 0.0)) + (at.y - PLANE) * 0.2;\n    float dusty = 0.45 + 1.1 * noise(vec2(at.x * 0.11 + u_time * 0.013, at.z * 0.09 + at.y * 0.05 - u_time * 0.03));\n    sum += spill(at) * (1.0 - smoothstep(tall - 1.0, tall + 0.9, at.z)) * dusty * exp((at.y - PLANE) * 0.2);\n  }\n  vec3 light = pack(GAP * sum * 0.022 * u_dawn * (1.0 - u_clear) * (1.0 - u_mist));\n  o_colour = vec4(light, dot(light, vec3(0.3333)));\n}\n`;\n	const RUSH_FRAGMENT = `${GATE_HEAD}${GATE_SCENE}\nin vec2 v_screen;\nuniform vec4 u_view;\nuniform float u_rush;\nuniform sampler2D u_frame;\nout vec4 o_colour;\nvoid main() {\n  vec2 ahead = vec2(-u_view.x / (u_view.y - u_view.x), (EYE - u_view.z) / (u_view.w - u_view.z));\n  float early = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));\n  vec4 sum = vec4(0.0);\n  for (int at = 0; at < 14; at++) {\n    float along = (float(at) + early) / 14.0 - 0.5;\n    sum += texture(u_frame, mix(ahead, v_screen, 1.0 + along * u_rush));\n  }\n  o_colour = sum / 14.0;\n}\n`;\n	const MIST_FRAGMENT = `${GATE_HEAD}${GATE_SCENE}${GATE_PAINT}\nin vec2 v_screen;\nuniform vec4 u_view;\nuniform float u_thin;\nuniform float u_waited;\nout vec4 o_colour;\nfloat streamed(vec2 at) {\n  float sum = 0.0;\n  float power = 0.0;\n  for (int layer = 0; layer < 2; layer++) {\n    float age = u_time * ${MIST_STREAM.rate.toFixed(3)} + float(layer) * 0.5;\n    float share = fract(age);\n    float weight = 1.0 - abs(2.0 * share - 1.0);\n    vec2 shift = vec2(0.37, 0.61) * floor(age) + float(layer) * 0.29;\n    sum += (clouds(at * ${MIST_STREAM.far.toFixed(3)} * exp2(-${MIST_STREAM.octaves.toFixed(3)} * share) + shift) - 0.5) * weight;\n    power += weight * weight;\n  }\n  return clamp(0.5 + sum / sqrt(power), 0.0, 1.0);\n}\nfloat poured(vec2 at, float roll, float wisp) {\n  vec2 door = vec2(0.0, ${MIST_POUR.door.toFixed(3)});\n  float reach = length(at - door) / length(vec2(0.5 * u_size.x / u_size.y, 0.5) - door);\n  float held = reach * ${MIST_POUR.reach.toFixed(3)} + smoothstep(0.25, 0.75, roll) * ${MIST_POUR.roll.toFixed(3)} + wisp * ${MIST_POUR.wisp.toFixed(3)};\n  return smoothstep(0.0, ${MIST_POUR.edge.toFixed(3)}, u_mist * ${MIST_WHOLE.toFixed(3)} - held);\n}\nvoid main() {\n  vec2 at = (v_screen - 0.5) * vec2(u_size.x / u_size.y, 1.0);\n  float settled = u_thin >= 0.0 ? 1.0 : misted();\n  float roll = clouds(at * 0.16 + vec2(u_time * 0.02, -u_time * 0.013));\n  float wisp = streamed(at);\n  float kept = 1.0 - smoothstep(0.0, 0.5, u_thin * 1.7 - max(roll * 0.6 + wisp * 0.35 - 0.25, 0.0) - length(at) * 0.25);\n  vec3 bright = DAWN * (0.5 + 0.7 * exp(-dot(at, at) * 2.4));\n  float banks = ${MIST_BANKS.dark.toFixed(3)} + ${MIST_BANKS.gain.toFixed(3)} * smoothstep(${MIST_BANKS.low.toFixed(3)}, ${MIST_BANKS.high.toFixed(3)}, wisp) * (0.6 + roll);\n  vec3 light = mix(bright, u_mistColour * (0.86 + (0.4 + ${MIST_STREAM.dawns.toFixed(3)} * (1.0 - exp(-u_waited))) * exp(-dot(at, at) * 2.0)), settled) * mix(0.72 + 0.62 * wisp * (0.6 + roll), banks, settled);\n  float alpha = u_thin >= 0.0 ? kept : poured(at, roll, wisp);\n  o_colour = shown(light, alpha);\n}\n`;\n	// src/title-gate/frame.ts\n	const GATE_EYE = {\n		y: -17,\n		z: 1.55\n	};\n	const GATE_WINDOWS = {\n		wide: {\n			left: -12.6,\n			right: 12.6,\n			low: -3.1,\n			high: 11.075\n		},\n		tall: {\n			left: -5.3,\n			right: 5.3,\n			low: -7.2,\n			high: 15.74\n		},\n		door: {\n			left: -3.75,\n			right: 3.75,\n			low: -.2,\n			high: 7\n		},\n		passage: {\n			left: -3.2,\n			right: 3.2,\n			low: .1,\n			high: 6.4\n		}\n	};\n	const GATE_FRAME = {\n		tallBelow: .7,\n		near: .2,\n		far: 160,\n		keystone: 8.88,\n		middle: 4.35,\n		head: {\n			from: .155,\n			fades: .08,\n			atAspect: 16 / 9\n		},\n		aside: {\n			above: 2.12,\n			lowAbove: 1.95,\n			lowBelow: 840,\n			head: .07\n		}\n	};\n	function gateAside(width, height) {\n		const { above, lowAbove, lowBelow } = GATE_FRAME.aside;\n		const aspect = width / Math.max(1, height);\n		return aspect >= above || aspect >= lowAbove && height <= lowBelow;\n	}\n	function gateTop(width, height, up) {\n		const { keystone, middle, head, aside } = GATE_FRAME;\n		const aspect = width / Math.max(1, height);\n		const room = gateAside(width, height) ? aside.head : head.from - head.fades * (aspect - head.atAspect);\n		return Math.min(GATE_WINDOWS.wide.high, keystone + room * up, middle + up / 2);\n	}\n	function gateView(width, height) {\n		const name = width / Math.max(1, height) < GATE_FRAME.tallBelow ? \"tall\" : \"wide\";\n		const whole = GATE_WINDOWS[name];\n		const across = whole.right - whole.left;\n		const up = whole.high - whole.low;\n		const metre = Math.max(width / across, height / up);\n		const halfAcross = width / metre / 2;\n		const halfUp = height / metre / 2;\n		const high = name === \"tall\" ? (whole.low + whole.high) / 2 + halfUp : gateTop(width, height, halfUp * 2);\n		return {\n			name,\n			window: {\n				left: -halfAcross,\n				right: halfAcross,\n				low: high - 2 * halfUp,\n				high\n			}\n		};\n	}\n	function gateLens(window) {\n		const { near, far } = GATE_FRAME;\n		const reach = -GATE_EYE.y;\n		const across = window.right - window.left;\n		const up = window.high - window.low;\n		const rise = window.high + window.low - 2 * GATE_EYE.z;\n		return new Float32Array([\n			2 * reach / across,\n			0,\n			0,\n			0,\n			-(window.right + window.left) / across,\n			-rise / up,\n			(far + near) / (far - near),\n			1,\n			0,\n			2 * reach / up,\n			0,\n			0,\n			0,\n			0,\n			-2 * far * near / (far - near),\n			0\n		]);\n	}\n	// src/title-gate/gl-kit.ts\n	const FLOAT_BYTES = 4;\n	const NOISE = {\n		size: 128,\n		seed: 9151\n	};\n	const OCTAVES = [\n		{\n			cells: 8,\n			weight: .6\n		},\n		{\n			cells: 16,\n			weight: .27\n		},\n		{\n			cells: 32,\n			weight: .13\n		}\n	];\n	function shader(gl, kind, source) {\n		const made = gl.createShader(kind);\n		if (made === null) throw new Error(\"The gate could not make a shader\");\n		gl.shaderSource(made, source);\n		gl.compileShader(made);\n		return made;\n	}\n	function startProgram(gl, vertex, fragment) {\n		const program = gl.createProgram();\n		const parts = [shader(gl, gl.VERTEX_SHADER, vertex), shader(gl, gl.FRAGMENT_SHADER, fragment)];\n		parts.forEach((part) => gl.attachShader(program, part));\n		gl.bindAttribLocation(program, 0, \"a_spot\");\n		gl.bindAttribLocation(program, 1, \"a_seed\");\n		gl.linkProgram(program);\n		return {\n			program,\n			parts\n		};\n	}\n	function finishProgram(gl, pending) {\n		const { program, parts } = pending;\n		if (gl.getProgramParameter(program, gl.LINK_STATUS) !== true) {\n			const said = parts.map((part) => gl.getShaderInfoLog(part));\n			throw new Error(`The gate could not build a shader: ${[gl.getProgramInfoLog(program), ...said].filter((line) => line !== null && line !== \"\").join(\" \")}`);\n		}\n		parts.forEach((part) => gl.deleteShader(part));\n		const spots = /* @__PURE__ */ new Map();\n		return {\n			program,\n			spot(name) {\n				const known = spots.get(name);\n				if (known !== void 0) return known;\n				const found = gl.getUniformLocation(program, name);\n				spots.set(name, found);\n				return found;\n			}\n		};\n	}\n	function newArray(gl) {\n		const array = gl.createVertexArray();\n		gl.bindVertexArray(array);\n		return array;\n	}\n	function fill(gl, place, size, data, divisor) {\n		gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());\n		gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);\n		gl.enableVertexAttribArray(place);\n		gl.vertexAttribPointer(place, size, gl.FLOAT, false, size * FLOAT_BYTES, 0);\n		gl.vertexAttribDivisor(place, divisor);\n	}\n	function gridSpots(columns, rows) {\n		const spots = new Float32Array((columns + 1) * (rows + 1) * 2);\n		for (let row = 0; row <= rows; row += 1) for (let column = 0; column <= columns; column += 1) {\n			const at = (row * (columns + 1) + column) * 2;\n			spots[at] = column / columns;\n			spots[at + 1] = row / rows;\n		}\n		return spots;\n	}\n	function gridFaces(columns, rows) {\n		const faces = new Uint32Array(columns * rows * 6);\n		for (let row = 0; row < rows; row += 1) for (let column = 0; column < columns; column += 1) {\n			const from = row * (columns + 1) + column;\n			const above = from + columns + 1;\n			faces.set([\n				from,\n				from + 1,\n				above + 1,\n				from,\n				above + 1,\n				above\n			], (row * columns + column) * 6);\n		}\n		return faces;\n	}\n	function gridMesh(gl, columns, rows) {\n		const array = newArray(gl);\n		fill(gl, 0, 2, gridSpots(columns, rows), 0);\n		gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());\n		const faces = gridFaces(columns, rows);\n		gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);\n		gl.bindVertexArray(null);\n		return {\n			array,\n			count: faces.length\n		};\n	}\n	function scatter(count, seed) {\n		let state = seed;\n		return Float32Array.from({ length: count * 4 }, () => {\n			state = Math.imul(state, 1664525) + 1013904223 >>> 0;\n			return state / 4294967296;\n		});\n	}\n	function seedMesh(gl, count, seed, quads) {\n		const array = newArray(gl);\n		if (quads) fill(gl, 0, 2, new Float32Array([\n			0,\n			0,\n			1,\n			0,\n			0,\n			1,\n			1,\n			1\n		]), 0);\n		fill(gl, 1, 4, scatter(count, seed), quads ? 1 : 0);\n		gl.bindVertexArray(null);\n		return {\n			array,\n			count\n		};\n	}\n	function pictureTexture(gl, picture, grey, mipped) {\n		const texture = gl.createTexture();\n		gl.bindTexture(gl.TEXTURE_2D, texture);\n		gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);\n		gl.texImage2D(gl.TEXTURE_2D, 0, grey ? gl.R8 : gl.RGBA8, grey ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, picture);\n		if (mipped) gl.generateMipmap(gl.TEXTURE_2D);\n		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipped ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);\n		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);\n		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);\n		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);\n		return { texture };\n	}\n	function frameCopy(gl, unit) {\n		const texture = gl.createTexture();\n		let size = [0, 0];\n		let made = false;\n		const bind = () => {\n			gl.activeTexture(gl.TEXTURE0 + unit);\n			gl.bindTexture(gl.TEXTURE_2D, texture);\n		};\n		return {\n			resize(width, height) {\n				size = [width, height];\n				made = false;\n			},\n			take() {\n				bind();\n				if (made) {\n					gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, size[0], size[1]);\n					return;\n				}\n				gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, size[0], size[1], 0);\n				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);\n				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);\n				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);\n				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);\n				made = true;\n			}\n		};\n	}\n	function smooth(share) {\n		return share * share * (3 - 2 * share);\n	}\n	function noisePixels(size = NOISE.size) {\n		const sheets = OCTAVES.map(({ cells, weight }, index) => {\n			const sheet = scatter(cells * cells, NOISE.seed + index * 77);\n			const pick = (x, y) => sheet[y % cells * cells + x % cells] ?? 0;\n			return (x, y) => {\n				const [left, low] = [Math.floor(x * cells), Math.floor(y * cells)];\n				const [across, up] = [smooth(x * cells - left), smooth(y * cells - low)];\n				const bottom = pick(left, low) * (1 - across) + pick(left + 1, low) * across;\n				const top = pick(left, low + 1) * (1 - across) + pick(left + 1, low + 1) * across;\n				return (bottom * (1 - up) + top * up) * weight;\n			};\n		});\n		return Uint8Array.from({ length: size * size }, (_, index) => {\n			const sum = sheets.reduce((total, sheet) => total + sheet(index % size / size, Math.floor(index / size) / size), 0);\n			return Math.round(Math.min(1, Math.max(0, (sum - .5) * 1.5 + .5)) * 255);\n		});\n	}\n	function noiseTexture(gl) {\n		const texture = gl.createTexture();\n		gl.bindTexture(gl.TEXTURE_2D, texture);\n		gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);\n		gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, NOISE.size, NOISE.size, 0, gl.RED, gl.UNSIGNED_BYTE, noisePixels());\n		gl.generateMipmap(gl.TEXTURE_2D);\n		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);\n		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);\n		return { texture };\n	}\n	// src/title-gate/renderer.ts\n	const GATE_DRAWN = {\n		plateGrid: {\n			wide: [420, 238],\n			tall: [210, 450]\n		},\n		leafGrid: [120, 220],\n		passageGrid: [50, 12],\n		embers: 90,\n		dust: 260,\n		puffs: 70,\n		rain: 420,\n		slide: 1.4,\n		shaftFrom: .02,\n		rushFrom: .002,\n		frameUnit: 11,\n		posts: [-3.98, 3.98],\n		post: -1.74,\n		depth: [.009, .25],\n		bars: {\n			low: [\n				-1.37,\n				1.37,\n				.94,\n				1.5\n			],\n			high: [\n				-1.37,\n				1.37,\n				4.65,\n				5.21\n			]\n		},\n		barCells: {\n			low: [\n				0,\n				1,\n				0,\n				.5\n			],\n			high: [\n				0,\n				1,\n				.5,\n				1\n			]\n		}\n	};\n	const PROGRAMS = {\n		sky: [FULL_VERTEX, SKY_FRAGMENT],\n		beyond: [FULL_VERTEX, BEYOND_FRAGMENT],\n		passage: [PASSAGE_VERTEX, PASSAGE_FRAGMENT],\n		leaf: [LEAF_VERTEX, LEAF_FRAGMENT],\n		bar: [BAR_VERTEX, BAR_FRAGMENT],\n		plate: [PLATE_VERTEX, PLATE_FRAGMENT],\n		post: [POST_VERTEX, POST_FRAGMENT],\n		shaft: [FULL_VERTEX, SHAFT_FRAGMENT],\n		flame: [FLAME_VERTEX, FLAME_FRAGMENT],\n		mote: [MOTE_VERTEX, MOTE_FRAGMENT],\n		rain: [RAIN_VERTEX, RAIN_FRAGMENT],\n		rush: [FULL_VERTEX, RUSH_FRAGMENT],\n		mist: [FULL_VERTEX, MIST_FRAGMENT]\n	};\n	const UNITS = {\n		u_noise: 0,\n		u_plate: 1,\n		u_shares: 2,\n		u_depth: 3,\n		u_sky: 4,\n		u_doors: 5,\n		u_relief: 6,\n		u_bars: 7,\n		u_passage: 8,\n		u_far: 9,\n		u_posts: 10\n	};\n	function buildPrograms(gl) {\n		const pending = [\n			\"sky\",\n			\"beyond\",\n			\"passage\",\n			\"leaf\",\n			\"bar\",\n			\"plate\",\n			\"post\",\n			\"shaft\",\n			\"flame\",\n			\"mote\",\n			\"rain\",\n			\"rush\",\n			\"mist\"\n		].map((name) => [name, startProgram(gl, PROGRAMS[name][0], PROGRAMS[name][1])]);\n		return new Map(pending.map(([name, started]) => [name, finishProgram(gl, started)]));\n	}\n	function bindPictures(kit, pictures) {\n		const { gl, programs } = kit;\n		const textures = {\n			u_noise: noiseTexture(gl),\n			u_plate: pictureTexture(gl, pictures.plate, false, true),\n			u_shares: pictureTexture(gl, pictures.shares, true, false),\n			u_depth: pictureTexture(gl, pictures.depth, false, false),\n			u_sky: pictureTexture(gl, pictures.sky, false, false),\n			u_doors: pictureTexture(gl, pictures.doors, false, true),\n			u_relief: pictureTexture(gl, pictures.relief, true, true),\n			u_bars: pictureTexture(gl, pictures.bars, false, true),\n			u_passage: pictureTexture(gl, pictures.passage, false, true),\n			u_far: pictureTexture(gl, pictures.far, false, true),\n			u_posts: pictureTexture(gl, pictures.posts, false, true)\n		};\n		const samplers = [\n			\"u_noise\",\n			\"u_plate\",\n			\"u_shares\",\n			\"u_depth\",\n			\"u_sky\",\n			\"u_doors\",\n			\"u_relief\",\n			\"u_bars\",\n			\"u_passage\",\n			\"u_far\",\n			\"u_posts\"\n		];\n		samplers.forEach((name) => {\n			gl.activeTexture(gl.TEXTURE0 + UNITS[name]);\n			gl.bindTexture(gl.TEXTURE_2D, textures[name].texture);\n		});\n		programs.forEach((made) => {\n			gl.useProgram(made.program);\n			samplers.forEach((name) => gl.uniform1i(made.spot(name), UNITS[name]));\n		});\n	}\n	function four(window) {\n		return [\n			window.left,\n			window.right,\n			window.low,\n			window.high\n		];\n	}\n	function createGateRenderer(gl, pictures, plateName) {\n		const programs = buildPrograms(gl);\n		bindPictures({\n			gl,\n			programs\n		}, pictures);\n		const [plateAcross, plateUp] = GATE_DRAWN.plateGrid[plateName];\n		const full = gridMesh(gl, 1, 1);\n		const plate = gridMesh(gl, plateAcross, plateUp);\n		const leaf = gridMesh(gl, GATE_DRAWN.leafGrid[0], GATE_DRAWN.leafGrid[1]);\n		const passage = gridMesh(gl, GATE_DRAWN.passageGrid[0], GATE_DRAWN.passageGrid[1]);\n		const embers = seedMesh(gl, GATE_DRAWN.embers, 71, false);\n		const dust = seedMesh(gl, GATE_DRAWN.dust, 402, false);\n		const puffs = seedMesh(gl, GATE_DRAWN.puffs, 977, false);\n		const rain = seedMesh(gl, GATE_DRAWN.rain, 1311, true);\n		const copy = frameCopy(gl, GATE_DRAWN.frameUnit);\n		let size = [1, 1];\n		let view = gateView(1, 1);\n		const begin = (name, moment) => {\n			const made = programs.get(name);\n			if (made === void 0) throw new Error(`The gate has no ${name} program`);\n			const { pose } = moment;\n			gl.useProgram(made.program);\n			gl.uniformMatrix4fv(made.spot(\"u_lens\"), false, gateLens(view.window));\n			gl.uniform3f(made.spot(\"u_camera\"), pose.across, pose.eye, GATE_EYE.z + pose.up);\n			gl.uniform4f(made.spot(\"u_window\"), ...four(GATE_WINDOWS[plateName]));\n			gl.uniform4f(made.spot(\"u_doorWindow\"), ...four(GATE_WINDOWS.door));\n			gl.uniform4f(made.spot(\"u_passageWindow\"), ...four(GATE_WINDOWS.passage));\n			gl.uniform1f(made.spot(\"u_passageEye\"), -6);\n			gl.uniform4f(made.spot(\"u_view\"), ...four(view.window));\n			gl.uniform2f(made.spot(\"u_size\"), size[0], size[1]);\n			gl.uniform1f(made.spot(\"u_time\"), moment.time);\n			gl.uniform1f(made.spot(\"u_ring\"), pose.ring);\n			gl.uniform1f(made.spot(\"u_angle\"), pose.angle);\n			gl.uniform1f(made.spot(\"u_glow\"), pose.glow);\n			gl.uniform1f(made.spot(\"u_fill\"), moment.fill);\n			gl.uniform1f(made.spot(\"u_flash\"), moment.flash);\n			gl.uniform1f(made.spot(\"u_seam\"), pose.seam);\n			gl.uniform1f(made.spot(\"u_dawn\"), pose.dawn);\n			gl.uniform1f(made.spot(\"u_fire\"), moment.fire);\n			gl.uniform1f(made.spot(\"u_bolt\"), moment.bolt);\n			gl.uniform1f(made.spot(\"u_clear\"), pose.clear);\n			gl.uniform1f(made.spot(\"u_mist\"), pose.mist);\n			gl.uniform1f(made.spot(\"u_thin\"), moment.mistAlone ?? -1);\n			gl.uniform1f(made.spot(\"u_waited\"), Math.max(0, (moment.sincePart ?? 0) - GATE_MOTION.cross.takes.mist));\n			gl.uniform3f(made.spot(\"u_mistColour\"), ...moment.mistColour);\n			return made;\n		};\n		const faces = (mesh) => {\n			gl.bindVertexArray(mesh.array);\n			gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_INT, 0);\n		};\n		const inDepth = (tested) => {\n			if (tested) gl.enable(gl.DEPTH_TEST);\n			else gl.disable(gl.DEPTH_TEST);\n		};\n		const drawDoors = (moment) => {\n			const leaves = begin(\"leaf\", moment);\n			[-1, 1].forEach((side) => {\n				gl.uniform1f(leaves.spot(\"u_side\"), side);\n				faces(leaf);\n			});\n			inDepth(false);\n			const bars = begin(\"bar\", moment);\n			[{\n				side: -1,\n				name: \"low\",\n				slide: moment.pose.low\n			}, {\n				side: 1,\n				name: \"high\",\n				slide: moment.pose.high\n			}].forEach(({ side, name, slide }) => {\n				gl.uniform1f(bars.spot(\"u_side\"), side);\n				gl.uniform1f(bars.spot(\"u_slide\"), slide * GATE_DRAWN.slide);\n				gl.uniform4fv(bars.spot(\"u_bar\"), GATE_DRAWN.bars[name]);\n				gl.uniform4fv(bars.spot(\"u_barCell\"), GATE_DRAWN.barCells[name]);\n				faces(full);\n			});\n			inDepth(true);\n		};\n		const drawPosts = (name, moment) => {\n			const posts = begin(name, moment);\n			GATE_DRAWN.posts.forEach((x) => {\n				gl.uniform2f(posts.spot(\"u_post\"), x, GATE_DRAWN.post);\n				faces(full);\n			});\n		};\n		const drawMotes = (moment, kind, mesh, since) => {\n			const motes = begin(\"mote\", moment);\n			gl.uniform1i(motes.spot(\"u_kind\"), kind);\n			gl.uniform1f(motes.spot(\"u_since\"), since);\n			gl.uniform1f(motes.spot(\"u_scale\"), size[0] * -GATE_EYE.y / (view.window.right - view.window.left));\n			gl.bindVertexArray(mesh.array);\n			gl.drawArrays(gl.POINTS, 0, mesh.count);\n		};\n		const drawRush = (moment) => {\n			if (moment.pose.rush < GATE_DRAWN.rushFrom) return;\n			copy.take();\n			const rush = begin(\"rush\", moment);\n			gl.uniform1f(rush.spot(\"u_rush\"), moment.pose.rush);\n			gl.uniform1i(rush.spot(\"u_frame\"), GATE_DRAWN.frameUnit);\n			gl.disable(gl.BLEND);\n			faces(full);\n			gl.enable(gl.BLEND);\n		};\n		const drawAir = (moment) => {\n			if (moment.pose.dawn > GATE_DRAWN.shaftFrom && moment.pose.clear < 1) {\n				begin(\"shaft\", moment);\n				faces(full);\n			}\n			drawPosts(\"flame\", moment);\n			drawMotes(moment, 0, embers, 0);\n			if (moment.sinceRelease !== null) drawMotes(moment, 1, dust, moment.sinceRelease);\n			if (moment.sincePart !== null) drawMotes(moment, 2, puffs, moment.sincePart);\n			begin(\"rain\", moment);\n			gl.bindVertexArray(rain.array);\n			gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, rain.count);\n		};\n		gl.disable(gl.CULL_FACE);\n		gl.enable(gl.BLEND);\n		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);\n		gl.depthFunc(gl.LEQUAL);\n		gl.clearColor(0, 0, 0, 0);\n		return {\n			resize(width, height) {\n				size = [width, height];\n				view = gateView(width, height);\n				copy.resize(width, height);\n				gl.viewport(0, 0, width, height);\n			},\n			draw(moment) {\n				gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);\n				const programFor = (name) => begin(name, moment);\n				inDepth(false);\n				if (moment.mistAlone === null) {\n					programFor(\"sky\");\n					faces(full);\n					programFor(\"beyond\");\n					faces(full);\n					inDepth(true);\n					programFor(\"passage\");\n					faces(passage);\n					drawDoors(moment);\n					const front = programFor(\"plate\");\n					gl.uniform2f(front.spot(\"u_depthRange\"), ...GATE_DRAWN.depth);\n					faces(plate);\n					gl.depthMask(false);\n					drawPosts(\"post\", moment);\n					drawAir(moment);\n					gl.depthMask(true);\n					inDepth(false);\n					drawRush(moment);\n				}\n				if (moment.pose.mist > 0) {\n					programFor(\"mist\");\n					faces(full);\n				}\n				gl.bindVertexArray(null);\n			}\n		};\n	}\n	// src/title-gate/sharpness.ts\n	const GATE_SHARPNESS = {\n		scales: [\n			1,\n			.8,\n			.64,\n			.5\n		],\n		slowMs: 24,\n		slowFrames: 24,\n		fastFrames: 150,\n		hitch: 3,\n		longestMs: 100,\n		blend: .08,\n		helped: .85,\n		tries: 2,\n		givesUp: 2\n	};\n	function createGateSharpness() {\n		const last = GATE_SHARPNESS.scales.length - 1;\n		let level = 0;\n		let sharpest = 0;\n		let slow = 0;\n		let fast = 0;\n		let mean = 0;\n		let raised = false;\n		let failed = 0;\n		let trial = null;\n		const go = (next) => {\n			const moved = next !== level;\n			level = next;\n			slow = 0;\n			fast = 0;\n			return moved;\n		};\n		const lower = () => {\n			if (raised) sharpest = Math.min(last, level + 1);\n			raised = false;\n			if (trial === null || mean < trial.mean * GATE_SHARPNESS.helped) trial = {\n				level,\n				mean\n			};\n			if (level - trial.level < GATE_SHARPNESS.tries && level < last) return go(level + 1);\n			const back = trial.level;\n			trial = null;\n			if (back !== level) failed += 1;\n			return go(back);\n		};\n		const higher = () => {\n			trial = null;\n			raised = level > sharpest;\n			return go(Math.max(sharpest, level - 1));\n		};\n		return {\n			scale: () => GATE_SHARPNESS.scales[level] ?? 1,\n			frame(stepMs) {\n				const step = Math.min(stepMs, GATE_SHARPNESS.longestMs);\n				const late = step > GATE_SHARPNESS.slowMs;\n				mean = mean === 0 ? step : mean + (step - mean) * GATE_SHARPNESS.blend;\n				slow = late ? slow + 1 : Math.max(0, slow - 1);\n				fast = late ? Math.max(0, fast - GATE_SHARPNESS.fastFrames / GATE_SHARPNESS.hitch) : fast + 1;\n				if (slow > GATE_SHARPNESS.slowFrames) return failed < GATE_SHARPNESS.givesUp ? lower() : go(level);\n				if (fast > GATE_SHARPNESS.fastFrames) return higher();\n				return false;\n			}\n		};\n	}\n	// src/title-gate/live.ts\n	const GATE_LIVE = { context: {\n		alpha: true,\n		antialias: true,\n		depth: true,\n		premultipliedAlpha: true,\n		powerPreference: \"high-performance\",\n		preserveDrawingBuffer: false\n	} };\n	async function loadPicture(url) {\n		const answer = await fetch(url);\n		if (!answer.ok) throw new Error(`The gate picture ${url} answered ${answer.status}`);\n		return createImageBitmap(await answer.blob(), {\n			imageOrientation: \"flipY\",\n			premultiplyAlpha: \"none\",\n			colorSpaceConversion: \"none\"\n		});\n	}\n	async function loadPictures(urls) {\n		const load = (name) => loadPicture(urls[name]);\n		const [plate, shares, depth, sky, far, posts, doors, relief, bars, passage] = await Promise.all([\n			load(\"plate\"),\n			load(\"shares\"),\n			load(\"depth\"),\n			load(\"sky\"),\n			load(\"far\"),\n			load(\"posts\"),\n			load(\"doors\"),\n			load(\"relief\"),\n			load(\"bars\"),\n			load(\"passage\")\n		]);\n		return {\n			plate,\n			shares,\n			depth,\n			sky,\n			far,\n			posts,\n			doors,\n			relief,\n			bars,\n			passage\n		};\n	}\n	function createGateLive(parts) {\n		let player = null;\n		let resize = null;\n		let waiting = [];\n		const apply = (order) => {\n			if (player === null || resize === null) {\n				waiting = [...waiting, order];\n				return;\n			}\n			if (order.kind === \"size\") resize(order.width, order.height);\n			else player.order(order);\n		};\n		const run = (canvas, renderer, width, height) => {\n			let wanted = [width, height];\n			let sharpness = createGateSharpness();\n			let last = null;\n			const fit = () => {\n				canvas.width = Math.max(1, Math.round(wanted[0] * sharpness.scale()));\n				canvas.height = Math.max(1, Math.round(wanted[1] * sharpness.scale()));\n				renderer.resize(canvas.width, canvas.height);\n			};\n			fit();\n			resize = (nextWidth, nextHeight) => {\n				wanted = [nextWidth, nextHeight];\n				sharpness = createGateSharpness();\n				fit();\n			};\n			const made = createGatePlayer({\n				draw: (moment) => renderer.draw(moment),\n				say: parts.say,\n				chance: Math.random\n			});\n			player = made;\n			const ordered = waiting;\n			waiting = [];\n			ordered.forEach(apply);\n			const frame = (at) => {\n				const step = last === null ? 0 : at - last;\n				last = at;\n				if (step > 0 && sharpness.frame(step)) fit();\n				made.frame(step / 1e3);\n				parts.nextFrame(frame);\n			};\n			parts.nextFrame(frame);\n		};\n		const start = async (order) => {\n			const gl = order.canvas.getContext(\"webgl2\", GATE_LIVE.context);\n			if (gl === null) throw new Error(\"The gate has no WebGL 2\");\n			order.canvas.addEventListener(\"webglcontextlost\", () => parts.say(\"failed\"));\n			const pictures = await loadPictures(order.urls);\n			run(order.canvas, createGateRenderer(gl, pictures, order.plate), order.width, order.height);\n		};\n		return { hear(message) {\n			if (message.kind !== \"start\") {\n				apply(message);\n				return;\n			}\n			start(message).catch(() => parts.say(\"failed\"));\n		} };\n	}\n	// src/title-gate/gate-worker.ts\n	const live = createGateLive({\n		say: (beat) => self.postMessage(beat, {}),\n		nextFrame: (draw) => void self.requestAnimationFrame(draw)\n	});\n	self.addEventListener(\"message\", (event) => live.hear(event.data));\n})();\n";
	var blob = typeof self !== "undefined" && self.Blob && new Blob(["(self.URL || self.webkitURL).revokeObjectURL(self.location.href);", jsContent], { type: "text/javascript;charset=utf-8" });
	function WorkerWrapper(options) {
		let objURL;
		try {
			objURL = blob && (self.URL || self.webkitURL).createObjectURL(blob);
			if (!objURL) throw "";
			const worker = new Worker(objURL, { name: options?.name });
			worker.addEventListener("error", () => {
				(self.URL || self.webkitURL).revokeObjectURL(objURL);
			});
			return worker;
		} catch (e) {
			return new Worker("data:text/javascript;charset=utf-8," + encodeURIComponent(jsContent), { name: options?.name });
		}
	}
	// src/title-gate/gate-worker-launch-offline.ts
	function launchGateWorker() {
		return new WorkerWrapper();
	}
	// ../../../../../tmp/lsgate/pictures.ts
	function gateUrls(plate) {
		const imgs = window.__lsGateImgs ?? {};
		const pick = (name) => imgs[name] ?? "";
		return {
			plate: pick(plate),
			shares: pick(`${plate}-shares`),
			depth: pick(`${plate}-depth`),
			sky: pick("sky"),
			far: pick("far"),
			posts: pick("posts"),
			doors: pick("doors"),
			relief: pick("relief"),
			bars: pick("bars"),
			passage: pick("passage")
		};
	}
	// src/title-gate/wire.ts
	var GATE_WIRE = { canvasClass: "gate-live" };
	function openGateWire(root, plate, size) {
		const canvas = document.createElement("canvas");
		if (typeof canvas.transferControlToOffscreen !== "function") return null;
		const worker = launchGateWorker();
		const post = (message, moved) => worker.postMessage(message, [...moved]);
		canvas.className = GATE_WIRE.canvasClass;
		root.prepend(canvas);
		const surface = canvas.transferControlToOffscreen();
		post({
			kind: "start",
			canvas: surface,
			...size,
			plate,
			urls: gateUrls(plate)
		}, [surface]);
		return {
			send: (order) => post(order, []),
			listen(heard, broke) {
				worker.addEventListener("message", (event) => heard(event.data));
				worker.addEventListener("error", broke);
			},
			close() {
				worker.terminate();
				canvas.remove();
			}
		};
	}
	// src/title-gate.ts
	var TITLE_GATE = {
		strainWithinMs: 2600,
		passWithinMs: 5200,
		clearWithinMs: 3600,
		turnWithinMs: 400,
		backWithinMs: 3400,
		standWithinMs: 2500,
		awayMs: 2e3,
		goneClass: "gone",
		awayClass: "away",
		liveClass: "live",
		marks: {
			opening: "opening",
			clear: "clear",
			misty: "misty"
		},
		stillQuery: "(prefers-reduced-motion: reduce)"
	};
	var LOBBY_WAY = {
		ending: "lobby",
		colour: [
			0,
			0,
			0
		]
	};
	function createTitleGate(parts) {
		let attention = {
			hovered: false,
			focused: false
		};
		let passing = false;
		let backing = false;
		const lean = () => parts.send({
			kind: "attend",
			held: attention.hovered || attention.focused
		});
		const settle = () => {
			parts.mark("opening", false);
			parts.mark("misty", false);
			if (backing) return;
			parts.mark("clear", false);
			parts.send({ kind: "rest" });
			lean();
		};
		const passFor = (way) => {
			const drawn = parts.live();
			if (!drawn) return {
				drawn,
				opened: Promise.resolve(),
				cross(through) {
					through();
					return Promise.resolve();
				},
				clear: () => Promise.resolve()
			};
			parts.send({
				kind: "press",
				ending: way.ending,
				colour: way.colour
			});
			return {
				drawn,
				opened: parts.heard("strained", TITLE_GATE.strainWithinMs).then(() => void 0),
				async cross(through) {
					parts.mark("clear", true);
					if (way.ending === "mist") parts.mark("misty", true);
					const passed = parts.heard("passed", TITLE_GATE.passWithinMs);
					parts.heard("passing", TITLE_GATE.passWithinMs).then(through);
					parts.send({ kind: "part" });
					await passed;
				},
				async clear() {
					const cleared = parts.heard("settled", TITLE_GATE.clearWithinMs);
					parts.send({ kind: "thin" });
					await cleared;
					parts.mark("misty", false);
				}
			};
		};
		return {
			attend(change) {
				attention = {
					...attention,
					...change
				};
				if (!passing && !parts.left()) lean();
			},
			async through(go, way) {
				if (passing) return;
				passing = true;
				parts.mark("opening", true);
				try {
					await go(passFor(way));
				} finally {
					passing = false;
					if (!parts.left()) settle();
				}
			},
			async back(show) {
				backing = true;
				try {
					await parts.stand();
					if (!parts.live()) {
						show();
						return;
					}
					const turned = parts.heard("turned", TITLE_GATE.turnWithinMs);
					parts.send({ kind: "back" });
					parts.mark("clear", true);
					await turned;
					const settled = parts.heard("settled", TITLE_GATE.backWithinMs);
					show();
					await settled;
				} finally {
					backing = false;
					parts.mark("clear", false);
					lean();
				}
			},
			returned(now) {
				attention = now;
				settle();
			},
			moving: () => passing || backing
		};
	}
	function createGateStage(parts) {
		let away = false;
		let cancel = null;
		return {
			left() {
				cancel?.();
				cancel = parts.timers.after(TITLE_GATE.awayMs, () => {
					cancel = null;
					away = true;
					parts.put(true);
				});
			},
			returned() {
				cancel?.();
				cancel = null;
				if (!away) return;
				away = false;
				parts.put(false);
			}
		};
	}
	function still() {
		return window.matchMedia(TITLE_GATE.stillQuery).matches;
	}
	function mountTitleGate(root, title, enter, timers) {
		const left = () => title.classList.contains(TITLE_GATE.goneClass);
		const host = createGateHost({
			timers,
			show: (live) => void root.classList.toggle(TITLE_GATE.liveClass, live),
			wire: (plate, size) => openGateWire(root, plate, size),
			size: () => ({
				width: window.innerWidth,
				height: window.innerHeight,
				ratio: window.devicePixelRatio
			})
		});
		const raise = () => {
			if (!still()) host.start();
		};
		const heard = { play: () => void 0 };
		const sound = createGateSound({
			timers,
			play: (action) => heard.play(action)
		});
		const stage = createGateStage({
			put(away) {
				root.classList.toggle(TITLE_GATE.awayClass, away);
				if (away) host.stop();
				else raise();
			},
			timers
		});
		const gate = createTitleGate({
			live: () => host.live() && !still(),
			send(order) {
				host.send(order);
				sound.follow(order);
			},
			heard: (beat, withinMs) => host.heard(beat, withinMs),
			mark: (mark, on) => void title.classList.toggle(TITLE_GATE.marks[mark], on),
			async stand() {
				stage.returned();
				await host.heard("drawn", TITLE_GATE.standWithinMs);
			},
			left
		});
		enter.addEventListener("pointerenter", () => gate.attend({ hovered: true }));
		enter.addEventListener("pointerleave", () => gate.attend({ hovered: false }));
		enter.addEventListener("focus", () => gate.attend({ focused: enter.matches(":focus-visible") }));
		enter.addEventListener("blur", () => gate.attend({ focused: false }));
		window.addEventListener("resize", () => host.fit());
		watchRatio({
			ratio: () => window.devicePixelRatio,
			query: (media) => window.matchMedia(media)
		}, () => host.fit());
		let gone = left();
		if (gone) stage.left();
		else raise();
		new MutationObserver(() => {
			const now = left();
			if (now === gone) return;
			gone = now;
			if (now) {
				if (!gate.moving()) stage.left();
				return;
			}
			stage.returned();
			gate.returned({
				hovered: enter.matches(":hover"),
				focused: enter.matches(":focus-visible")
			});
		}).observe(title, {
			attributes: true,
			attributeFilter: ["class"]
		});
		return {
			...gate,
			fill: (share) => host.fill(share),
			voice(play) {
				heard.play = play;
			},
			async through(go, way) {
				try {
					await gate.through(go, way);
				} finally {
					if (left() && !gate.moving()) stage.left();
				}
			}
		};
	}
	// src/browser-timers.ts
	function createBrowserTimers() {
		return { after: (ms, task) => {
			const handle = window.setTimeout(task, ms);
			return () => {
				window.clearTimeout(handle);
			};
		} };
	}
	// src/ls-gate-entry.ts
	window.__lsOrigGate = {
		mount(root, title, enter) {
			return mountTitleGate(root, title, enter, createBrowserTimers());
		},
		lobbyWay: LOBBY_WAY
	};
})();
