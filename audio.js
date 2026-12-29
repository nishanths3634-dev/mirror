globalThis.MirrorAudio = (() => {
  function createGameAudio({ AudioContextConstructor, getGameState }) {
    let audioContext = null;
    let masterAudioGain = null;
    let mirrorHumGain = null;
    let mirrorHumActive = false;
    let audioMuted = false;
    let audioUnavailable = !AudioContextConstructor;
    let nextHeartbeatTime = 0;

    function activateGameAudio() {
      if (audioUnavailable || !AudioContextConstructor) {
        audioUnavailable = true;
        return false;
      }

      if (audioContext === null) {
        try {
          audioContext = new AudioContextConstructor();
        } catch (error) {
          audioUnavailable = true;
          console.error("Unable to initialize game audio.", error);
          return false;
        }

        masterAudioGain = audioContext.createGain();
        masterAudioGain.gain.value = audioMuted ? 0 : 0.28;
        masterAudioGain.connect(audioContext.destination);

        const ambienceFilter = audioContext.createBiquadFilter();
        ambienceFilter.type = "lowpass";
        ambienceFilter.frequency.value = 150;
        const ambienceGain = audioContext.createGain();
        ambienceGain.gain.value = 0.16;
        ambienceFilter.connect(ambienceGain);
        ambienceGain.connect(masterAudioGain);

        const drone = audioContext.createOscillator();
        drone.type = "sine";
        drone.frequency.value = 43;
        drone.connect(ambienceFilter);
        drone.start();

        const undertone = audioContext.createOscillator();
        undertone.type = "triangle";
        undertone.frequency.value = 46.3;
        undertone.connect(ambienceFilter);
        undertone.start();

        const droneLfo = audioContext.createOscillator();
        const lfoDepth = audioContext.createGain();
        droneLfo.frequency.value = 0.12;
        lfoDepth.gain.value = 1.4;
        droneLfo.connect(lfoDepth);
        lfoDepth.connect(drone.frequency);
        droneLfo.start();

        const humFilter = audioContext.createBiquadFilter();
        humFilter.type = "lowpass";
        humFilter.frequency.value = 520;
        mirrorHumGain = audioContext.createGain();
        mirrorHumGain.gain.value = 0.0001;
        humFilter.connect(mirrorHumGain);
        mirrorHumGain.connect(masterAudioGain);

        const mirrorHum = audioContext.createOscillator();
        mirrorHum.type = "triangle";
        mirrorHum.frequency.value = 148;
        mirrorHum.connect(humFilter);
        mirrorHum.start();

        const mirrorOvertone = audioContext.createOscillator();
        mirrorOvertone.type = "sine";
        mirrorOvertone.frequency.value = 221;
        mirrorOvertone.connect(humFilter);
        mirrorOvertone.start();
      }

      if (audioContext.state === "suspended") {
        const resumePromise = audioContext.resume();
        if (resumePromise && typeof resumePromise.catch === "function") {
          resumePromise.catch((error) => {
            audioUnavailable = true;
            console.error("Unable to resume game audio.", error);
          });
        }
      }

      syncMirrorHum();
      return true;
    }

    function syncMirrorHum() {
      if (!audioContext || !mirrorHumGain || audioUnavailable) {
        return;
      }

      const { handheldMirrorRaised, tutorialActive, hasExited, hasTimedOut } = getGameState();
      const shouldHum = handheldMirrorRaised &&
        !tutorialActive &&
        !audioMuted &&
        !hasExited &&
        !hasTimedOut;
      if (shouldHum === mirrorHumActive) {
        return;
      }

      mirrorHumActive = shouldHum;
      const now = audioContext.currentTime;
      mirrorHumGain.gain.cancelScheduledValues(now);
      mirrorHumGain.gain.setTargetAtTime(shouldHum ? 0.045 : 0.0001, now, 0.12);
    }

    function playGameTone(startFrequency, endFrequency, duration, waveform, volume, delay = 0) {
      if (!audioContext || audioMuted || audioUnavailable || audioContext.state === "closed") {
        return;
      }

      const startTime = audioContext.currentTime + delay;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = waveform;
      oscillator.frequency.setValueAtTime(startFrequency, startTime);
      oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startTime + duration);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      oscillator.connect(gain);
      gain.connect(masterAudioGain);
      oscillator.start(startTime);
      oscillator.stop(startTime + duration + 0.02);
    }

    function playGameSound(sound) {
      switch (sound) {
        case "mirror":
          playGameTone(250, 74, 0.28, "triangle", 0.055);
          break;
        case "banish":
          playGameTone(480, 92, 0.3, "sine", 0.09);
          playGameTone(760, 190, 0.22, "triangle", 0.045, 0.035);
          break;
        case "decoy":
          playGameTone(165, 470, 0.24, "sawtooth", 0.055);
          break;
        case "shard":
          playGameTone(680, 1120, 0.16, "sine", 0.05);
          break;
        case "time":
          playGameTone(420, 860, 0.24, "triangle", 0.06);
          break;
        case "switch":
          playGameTone(260, 510, 0.14, "square", 0.035);
          break;
        case "switch-complete":
          playGameTone(420, 760, 0.24, "triangle", 0.055);
          playGameTone(620, 980, 0.28, "sine", 0.045, 0.1);
          break;
        case "switch-reset":
          playGameTone(230, 58, 0.3, "sawtooth", 0.06);
          break;
        case "lever":
          playGameTone(190, 480, 0.2, "square", 0.04);
          break;
        case "impact":
          playGameTone(78, 36, 0.18, "sine", 0.12);
          break;
        case "exit":
          playGameTone(360, 72, 0.42, "sine", 0.1);
          break;
        case "restart":
          playGameTone(110, 220, 0.24, "triangle", 0.045);
          break;
        default:
          break;
      }
    }

    function updateGameAudio() {
      if (!audioContext) {
        return;
      }

      const { playerThreatened, remainingTime, tutorialActive, hasExited, hasTimedOut } = getGameState();
      syncMirrorHum();
      if (audioUnavailable || audioMuted || tutorialActive || hasExited || hasTimedOut) {
        return;
      }

      const now = audioContext.currentTime;
      if (!playerThreatened && remainingTime > 20) {
        nextHeartbeatTime = now + 0.2;
        return;
      }

      if (now >= nextHeartbeatTime) {
        const interval = playerThreatened ? 0.52 : 0.82;
        const volume = playerThreatened ? 0.12 : 0.075;
        playGameTone(58, 37, 0.14, "sine", volume);
        playGameTone(47, 31, 0.17, "sine", volume * 0.8, 0.18);
        nextHeartbeatTime = now + interval;
      }
    }

    function toggleGameAudio() {
      if (!activateGameAudio()) {
        return;
      }

      audioMuted = !audioMuted;
      const now = audioContext.currentTime;
      masterAudioGain.gain.cancelScheduledValues(now);
      masterAudioGain.gain.setTargetAtTime(audioMuted ? 0 : 0.28, now, 0.035);
      syncMirrorHum();
    }

    return {
      activateGameAudio,
      syncMirrorHum,
      playGameSound,
      updateGameAudio,
      toggleGameAudio,
      getStatus: () => ({ unavailable: audioUnavailable, muted: audioMuted }),
      reset: () => { nextHeartbeatTime = 0; },
    };
  }

  return { createGameAudio };
})();
