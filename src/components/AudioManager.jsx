import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Defined Synth Presets (No external files!)
const PRESETS = {
    base: { type: 'sine', freq: 50, vol: 0.1 }, // Deep sub
    tomorrowland: { type: 'sawtooth', freq: 65, detune: 10, vol: 0.15 }, // Gritty bass
    'navy-pier': { type: 'sine', freq: 200, lfo: 0.5, vol: 0.1 }, // Wavy tone
    'msi-chicago': { type: 'square', freq: 110, filter: 800, vol: 0.05 }, // Sci-fi digitial
    phone: { type: 'triangle', freq: 300, noise: true, vol: 0.08 }, // Lo-fi dusty
    kikk: { type: 'sawtooth', freq: 800, lfo: 4, vol: 0.05 }, // Glitchy high
    kennedy: { type: 'triangle', freq: 100, chord: [100, 150, 200], vol: 0.1 }, // Orchestralish chord
    opera: { type: 'sine', freq: 440, vibrato: 5, vol: 0.1 } // Pure tone
};

const AudioManager = () => {
    const audioCtxRef = useRef(null);
    const nodesRef = useRef({}); // Stores oscillators/gains

    useEffect(() => {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtxRef.current = new AudioContext();
        const ctx = audioCtxRef.current;

        // --- SYNTHESIS ENGINE ---
        const createSynth = (id, preset) => {
            const masterGain = ctx.createGain();
            masterGain.gain.value = 0; // Start silent
            masterGain.connect(ctx.destination);

            let oscillators = [];

            if (preset.chord) {
                // Polyphonic
                preset.chord.forEach(f => {
                    const osc = ctx.createOscillator();
                    osc.type = preset.type;
                    osc.frequency.value = f;
                    osc.connect(masterGain);
                    osc.start();
                    oscillators.push(osc);
                });
            } else {
                // Monophonic
                const osc = ctx.createOscillator();
                osc.type = preset.type || 'sine';
                osc.frequency.value = preset.freq || 440;
                if (preset.detune) osc.detune.value = preset.detune;

                // LFO logic can be added here for 'navy-pier'
                if (preset.lfo) {
                    const lfo = ctx.createOscillator();
                    lfo.frequency.value = preset.lfo;
                    const lfoGain = ctx.createGain();
                    lfoGain.gain.value = 50; // Depth
                    lfo.connect(lfoGain);
                    lfoGain.connect(osc.frequency);
                    lfo.start();
                }

                osc.connect(masterGain);
                osc.start();
                oscillators.push(osc);
            }

            nodesRef.current[id] = { gain: masterGain, oscs: oscillators };
        };

        // Initialize Synths
        Object.entries(PRESETS).forEach(([id, preset]) => createSynth(id, preset));


        // --- INTERACTION & ANIMATION ---

        const resumeAudio = () => {
            if (ctx.state === 'suspended') {
                ctx.resume();
                // Fade in base
                if (nodesRef.current.base) {
                    gsap.to(nodesRef.current.base.gain.gain, { value: PRESETS.base.vol, duration: 2 });
                }
            }
        };

        window.addEventListener('click', resumeAudio, { once: true });
        window.addEventListener('scroll', resumeAudio, { once: true });

        const setupScrollTriggers = () => {
            const titles = document.querySelectorAll('.title');
            titles.forEach((title) => {
                const id = title.getAttribute('img-title');
                if (nodesRef.current[id]) {
                    const targetVol = PRESETS[id]?.vol || 0.1;

                    ScrollTrigger.create({
                        trigger: title,
                        start: "top center+=100",
                        end: "bottom center-=100",
                        onEnter: () => gsap.to(nodesRef.current[id].gain.gain, { value: targetVol, duration: 1 }),
                        onLeave: () => gsap.to(nodesRef.current[id].gain.gain, { value: 0, duration: 1 }),
                        onEnterBack: () => gsap.to(nodesRef.current[id].gain.gain, { value: targetVol, duration: 1 }),
                        onLeaveBack: () => gsap.to(nodesRef.current[id].gain.gain, { value: 0, duration: 1 }),
                    });
                }
            });
        };

        setTimeout(setupScrollTriggers, 1000);

        return () => {
            window.removeEventListener('click', resumeAudio);
            window.removeEventListener('scroll', resumeAudio);
            if (ctx) ctx.close();
            ScrollTrigger.getAll().forEach(st => st.kill());
        };
    }, []);

    return null;
};

export default AudioManager;
