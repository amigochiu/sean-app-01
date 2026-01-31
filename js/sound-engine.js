// --- 音效引擎 Sound Engine ---
const SoundEngine = (() => {
    let audioCtx = null;
    let isMuted = false;

    const init = () => {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    };

    const playSound = (freq, type, duration, vol = 0.1, slide = 0) => {
        if (isMuted || !audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        if (slide) osc.frequency.exponentialRampToValueAtTime(slide, audioCtx.currentTime + duration);
        gain.gain.setValueAtTime(vol, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    };

    return {
        init,
        toggleMute: () => { isMuted = !isMuted; return isMuted; },
        click: () => playSound(800, 'sine', 0.05, 0.05, 1200),
        backspace: () => playSound(400, 'sine', 0.05, 0.05, 200),
        scan: () => {
            playSound(200, 'sawtooth', 0.5, 0.03, 800);
            setTimeout(() => playSound(400, 'sine', 0.2, 0.05), 100);
        },
        success: () => {
            [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
                setTimeout(() => playSound(f, 'square', 0.2, 0.03), i * 100);
            });
        },
        fail: () => {
            for(let i=0; i<3; i++) {
                setTimeout(() => {
                    playSound(160, 'sawtooth', 0.3, 0.15);
                    playSound(165, 'sawtooth', 0.3, 0.15);
                    playSound(100, 'square', 0.2, 0.1);
                }, i * 350);
            }
            setTimeout(() => playSound(80, 'sawtooth', 1.0, 0.1, 10), 1050);
        },
        alarm: () => playSound(150, 'sine', 0.3, 0.1, 100),
        boot: () => {
            for(let i=0; i<10; i++) {
                setTimeout(() => playSound(100 + Math.random()*1000, 'sine', 0.1, 0.02), i * 100);
            }
        }
    };
})();
