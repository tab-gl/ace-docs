/**
 * Microphone level meter for the voice orb.
 *
 * `getUserMedia` resolves asynchronously — often after the permission prompt — so a
 * meter that is stopped while the request is still open would otherwise attach a
 * live stream afterwards and leave the microphone recording for the rest of the
 * session. Every start takes a generation number; `stop()` bumps it, and a start
 * that finds its generation stale closes what it opened and returns false.
 */
export function createMicMeter({ onLevel = () => {}, env = typeof window === "undefined" ? null : window } = {}) {
  let meter = null;
  let generation = 0;
  let active = false;

  function release(current) {
    if (!current) return;
    if (current.frame) cancelAnimationFrame(current.frame);
    current.stream?.getTracks?.().forEach((track) => track.stop());
    const closing = current.ctx?.close?.();
    closing?.catch?.(() => {});
  }

  function start() {
    if (!env?.navigator?.mediaDevices?.getUserMedia) return Promise.resolve(false);
    const Ctx = env.AudioContext || env.webkitAudioContext;
    if (!Ctx) return Promise.resolve(false);

    const mine = ++generation;
    return (async () => {
      let stream = null;
      let ctx = null;
      try {
        stream = await env.navigator.mediaDevices.getUserMedia({ audio: true });
        ctx = new Ctx();

        // Stopped while the request was in flight: close everything and bail.
        if (mine !== generation) {
          stream.getTracks?.().forEach((track) => track.stop());
          const closing = ctx.close?.();
          closing?.catch?.(() => {});
          return false;
        }

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.65;
        ctx.createMediaStreamSource(stream).connect(analyser);
        const data = new Uint8Array(analyser.fftSize);

        meter = { ctx, stream, analyser, data, frame: 0 };
        active = true;

        const tick = () => {
          if (!meter || meter.generation !== mine) return;
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (let index = 0; index < data.length; index += 1) {
            const value = (data[index] - 128) / 128;
            sum += value * value;
          }
          // Speech lands around 0.03–0.25 RMS; map it onto 0..1.
          const rms = Math.sqrt(sum / data.length);
          onLevel(Math.min(1, rms * 4.5));
          meter.frame = requestAnimationFrame(tick);
        };
        meter.generation = mine;
        tick();
        return true;
      } catch {
        stream?.getTracks?.().forEach((track) => track.stop());
        const closing = ctx?.close?.();
        closing?.catch?.(() => {});
        return false;
      }
    })();
  }

  function stop() {
    generation += 1;
    active = false;
    release(meter);
    meter = null;
    onLevel(0);
  }

  return {
    start,
    stop,
    get isActive() {
      return active;
    }
  };
}
