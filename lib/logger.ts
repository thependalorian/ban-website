// Minimal structured logger. Use this instead of console.* in app/server code.
// Never log secrets or PII. Extend with a transport (pino, etc.) when needed.

type Level = "debug" | "info" | "warn" | "error";

const enabled: Record<Level, boolean> = {
  debug: process.env.NODE_ENV !== "production",
  info: true,
  warn: true,
  error: true,
};

function emit(level: Level, message: string, meta?: Record<string, unknown>) {
  if (!enabled[level]) return;
  const entry = { level, message, time: new Date().toISOString(), ...meta };
  // Single sink so we can swap transports later without touching call sites.
  const line = JSON.stringify(entry);
  if (level === "error") process.stderr.write(line + "\n");
  else process.stdout.write(line + "\n");
}

export const logger = {
  debug: (m: string, meta?: Record<string, unknown>) => emit("debug", m, meta),
  info: (m: string, meta?: Record<string, unknown>) => emit("info", m, meta),
  warn: (m: string, meta?: Record<string, unknown>) => emit("warn", m, meta),
  error: (m: string, meta?: Record<string, unknown>) => emit("error", m, meta),
};
