"use client";

import { isBirthdayMode } from "@/lib/birthday";
import { isChristmasMode } from "@/lib/christmas";
import { useCallback, useEffect, useRef, useState } from "react";
import { Music, Pause } from "lucide-react";

/**
 * A generative music box: a gentle pentatonic melody that never
 * repeats exactly, played through a generated hall reverb.
 * No audio files, no copyright — just WebAudio oscillators
 * shaped to sound like a little wind-up music box.
 */

// C major pentatonic across two octaves, as MIDI notes.
const BIRTHDAY_MELODY = [67, 67, 69, 67, 72, 71, 0, 67, 67, 69, 67, 74, 72, 0, 67, 67, 79, 76, 72, 71, 69, 0, 77, 77, 76, 72, 74, 72, 0, 0];
// Jingle Bells (public domain), as MIDI notes.
const CHRISTMAS_MELODY = [76, 76, 76, 0, 76, 76, 76, 0, 76, 79, 72, 74, 76, 0, 0, 0, 77, 77, 77, 77, 77, 76, 76, 76, 76, 74, 74, 76, 74, 0, 79, 0];
const SCALE = [72, 74, 76, 79, 81, 84, 86, 88, 91];
// Soft chord roots that drift underneath (C – Am – F – G).
const CHORDS = [
	[48, 55, 64],
	[45, 52, 60],
	[41, 48, 57],
	[43, 50, 59],
];

function midiToFreq(midi: number) {
	return 440 * Math.pow(2, (midi - 69) / 12);
}

export function MusicBox() {
	const [playing, setPlaying] = useState(false);
	const contextRef = useRef<AudioContext | null>(null);
	const timerRef = useRef<number | null>(null);
	const stepRef = useRef(0);
	const noteIndexRef = useRef(4);

	const stop = useCallback(() => {
		if (timerRef.current) window.clearInterval(timerRef.current);
		timerRef.current = null;
		void contextRef.current?.close();
		contextRef.current = null;
		setPlaying(false);
	}, []);

	useEffect(() => stop, [stop]);

	const start = useCallback(() => {
		const ctx = new AudioContext();
		contextRef.current = ctx;

		const master = ctx.createGain();
		master.gain.value = 0.9;
		master.connect(ctx.destination);

		// Generated impulse response: two seconds of decaying noise.
		const reverb = ctx.createConvolver();
		const length = ctx.sampleRate * 2.4;
		const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
		for (let channel = 0; channel < 2; channel++) {
			const data = impulse.getChannelData(channel);
			for (let i = 0; i < length; i++) {
				data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.6);
			}
		}
		reverb.buffer = impulse;
		const wet = ctx.createGain();
		wet.gain.value = 0.45;
		reverb.connect(wet).connect(master);

		const pluck = (midi: number, gainValue: number, decay: number) => {
			const now = ctx.currentTime;
			const osc = ctx.createOscillator();
			osc.type = "sine";
			osc.frequency.value = midiToFreq(midi);
			const harmonic = ctx.createOscillator();
			harmonic.type = "sine";
			harmonic.frequency.value = midiToFreq(midi) * 3;
			const gain = ctx.createGain();
			gain.gain.setValueAtTime(0, now);
			gain.gain.linearRampToValueAtTime(gainValue, now + 0.008);
			gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
			const harmonicGain = ctx.createGain();
			harmonicGain.gain.value = 0.18;
			osc.connect(gain);
			harmonic.connect(harmonicGain).connect(gain);
			gain.connect(master);
			gain.connect(reverb);
			osc.start(now);
			harmonic.start(now);
			osc.stop(now + decay + 0.1);
			harmonic.stop(now + decay + 0.1);
		};

		const birthday = isBirthdayMode();
		const christmas = isChristmasMode();
		const tick = () => {
			const step = stepRef.current++;
			if (birthday || christmas) {
				const melody = birthday ? BIRTHDAY_MELODY : CHRISTMAS_MELODY;
				const note = melody[step % melody.length];
				if (note) pluck(note + 12, 0.16, 2.2);
				if (step % 8 === 0) {
					const chord = CHORDS[Math.floor(step / 8) % CHORDS.length];
					for (const n of chord) pluck(n + 12, 0.04, 3.2);
				}
				return;
			}
			// A soft chord at the start of every bar of eight steps.
			if (step % 8 === 0) {
				const chord = CHORDS[Math.floor(step / 8) % CHORDS.length];
				for (const note of chord) pluck(note + 12, 0.05, 3.2);
			}
			// Melody: a random walk on the pentatonic scale, with rests.
			if (Math.random() < 0.82) {
				const move = [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)];
				noteIndexRef.current = Math.min(
					SCALE.length - 1,
					Math.max(0, noteIndexRef.current + move)
				);
				pluck(SCALE[noteIndexRef.current], 0.16, 1.9);
				// Occasional sparkle an octave up.
				if (Math.random() < 0.16) {
					window.setTimeout(() => pluck(SCALE[noteIndexRef.current] + 12, 0.05, 1.4), 190);
				}
			}
		};

		tick();
		timerRef.current = window.setInterval(tick, 460);
		setPlaying(true);
	}, []);

	return (
		<button
			aria-pressed={playing}
			className="group inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium tracking-wider text-white/90 backdrop-blur transition hover:border-white/50 hover:bg-white/15 active:scale-95"
			onClick={playing ? stop : start}
			type="button"
		>
			{playing ? (
				<Pause className="size-4" />
			) : (
				<Music className="size-4 transition group-hover:rotate-12" />
			)}
			{playing ? "让八音盒停一会儿" : "打开我们的八音盒"}
			{playing ? (
				<span className="flex items-end gap-0.5" aria-hidden="true">
					{[0, 1, 2].map((bar) => (
						<span
							className="w-0.5 animate-pulse rounded-full bg-rose-300"
							key={bar}
							style={{ height: 6 + bar * 3, animationDelay: `${bar * 0.18}s` }}
						/>
					))}
				</span>
			) : null}
		</button>
	);
}
