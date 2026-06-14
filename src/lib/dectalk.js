if (typeof setImmediate === "undefined") {
  globalThis.setImmediate = (fn) => setTimeout(fn, 0);
}
if (typeof global === "undefined") {
  globalThis.global = { window: globalThis };
}

let tts = null;
let initPromise = null;

export async function initDECtalk() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const DECtalk = (await import("@dectalk/dectalk")).default;
    tts = await DECtalk.create();
    return tts;
  })();
  return initPromise;
}

export function speak(text) {
  if (!tts) throw new Error("DECtalk not initialized");
  const mod = tts.module;
  const result = mod.ccall("tts_speak", "number", ["string", "number"], [text, 1]);
  if (result !== 0) throw new Error(`TTS speak failed: ${result}`);
  const bufferPtr = mod._tts_get_buffer();
  const bufferLength = mod._tts_get_buffer_length();
  const buffer = new Int16Array(mod.HEAP16.buffer, bufferPtr, bufferLength);
  return new Int16Array(buffer);
}

export function reset() {
  if (tts) tts.module._tts_reset();
}
