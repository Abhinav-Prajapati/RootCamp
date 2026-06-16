/**
 * Web Worker for the V86 x86 emulator. Runs the virtual machine off the main
 * thread and communicates boot/stop/serial I/O via postMessage.
 */
importScripts("vendor/libv86.js");

let emulator = null;
let isStopped = false;
let last_tick = 0;
let running_time = 0;
let last_instr_counter = 0;
let total_instructions = 0;
let statsInterval = null;
let flushInterval = null;

let serial0Buffer = "";
let serial1Buffer = "";

function formatTimestamp(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  if (totalSeconds < 60) return totalSeconds + "s";
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes < 60) {
    return minutes + "m " + String(seconds).padStart(2, '0') + "s";
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours + "h " + String(mins).padStart(2, '0') + "m " + String(seconds).padStart(2, '0') + "s";
}

function update_info() {
  if (!emulator || isStopped) return;
  let now = Date.now();
  let instruction_counter = emulator.get_instruction_counter();

  if (instruction_counter < last_instr_counter) last_instr_counter -= 0x100000000;

  let last_ips = instruction_counter - last_instr_counter;
  last_instr_counter = instruction_counter;
  total_instructions += last_ips;
  let delta_time = now - last_tick;
  if (delta_time) {
    running_time += delta_time;
    last_tick = now;
    self.postMessage({
      type: "stats",
      payload: {
        running_time: formatTimestamp(running_time),
        speed: (last_ips / 1000 / delta_time).toFixed(1),
        avg_speed: (total_instructions / 1000 / running_time).toFixed(1)
      }
    });
  }
}

function flushBuffers() {
  if (isStopped) return;
  if (serial0Buffer.length > 0) {
    self.postMessage({ type: "serial0_output", payload: serial0Buffer });
    serial0Buffer = "";
  }
  if (serial1Buffer.length > 0) {
    self.postMessage({ type: "serial1_output", payload: serial1Buffer });
    serial1Buffer = "";
  }
}

self.onmessage = function (e) {
  const { type, payload } = e.data;
  switch (type) {
    case "boot":
      isStopped = false;
      if (emulator) {
        emulator.run();
        last_tick = Date.now();
        if (!statsInterval) statsInterval = setInterval(update_info, 1000);
        if (!flushInterval) flushInterval = setInterval(flushBuffers, 16);
        return;
      }

      var config = {
        wasm_path: "vendor/v86.wasm",
        memory_size: 64 * 1024 * 1024,
        bios: { url: "vendor/seabios.bin" },
        acpi: true,
        autostart: true,
        disable_jit: false,
        uart1: true
      };

      if (payload && payload instanceof ArrayBuffer && payload.byteLength > 0) {
        config.initial_state = { buffer: payload };
      } else {
        console.error('[Worker] No valid state buffer received. Cannot boot emulator.');
        self.postMessage({ type: 'error', payload: 'No valid state buffer received. Cannot boot emulator.' });
        return;
      }

      emulator = new V86(config);

      emulator.add_listener("serial0-output-byte", function (byte) {
        serial0Buffer += String.fromCharCode(byte);
      });

      emulator.add_listener("serial1-output-byte", function (byte) {
        serial1Buffer += String.fromCharCode(byte);
      });

      emulator.add_listener("emulator-started", () => {
        last_tick = Date.now();
        statsInterval = setInterval(update_info, 1000);
        flushInterval = setInterval(flushBuffers, 16);
      });

      emulator.add_listener("emulator-stopped", () => {
        if (statsInterval) { clearInterval(statsInterval); statsInterval = null; }
        if (flushInterval) { clearInterval(flushInterval); flushInterval = null; }
        self.postMessage({
          type: "stats",
          payload: {
            running_time: formatTimestamp(running_time),
            speed: "0.0",
            avg_speed: (total_instructions / 1000 / (running_time || 1)).toFixed(1)
          }
        });
      });
      break;

    case "stop":
      isStopped = true;
      if (emulator) {
        if (statsInterval) { clearInterval(statsInterval); statsInterval = null; }
        if (flushInterval) { clearInterval(flushInterval); flushInterval = null; }
        emulator.stop();
      }
      break;

    case "serial0_input":
      if (emulator) emulator.serial0_send(payload);
      break;

    case "serial1_input":
      if (emulator) {
        for (let i = 0; i < payload.length; i++) {
          emulator.bus.send("serial1-input", payload.charCodeAt(i));
        }
      }
      break;

    case "save_state":
      if (emulator) {
        emulator.save_state().then(async (state) => {
          self.postMessage({ type: "state_saved", payload: state });
        }).catch(err => {
          console.error("Failed to save state:", err);
        });
      }
      break;

    case "load_state":
      if (emulator) {
        const was_running = emulator.is_running();
        if (was_running) {
          emulator.stop();
        }
        emulator.restore_state(payload).then(() => {
          if (was_running) {
            emulator.run();
          }
        }).catch(err => {
          console.error("Failed to restore state:", err);
          self.postMessage({
            type: "error",
            payload: "Failed to restore state. Make sure configurations match."
          });
        });
      }
      break;
  }
};