/**
 * Logger estruturado simples.
 * Emite linhas JSON em produção (facilita ingestão por ferramentas como Datadog/Loki).
 * Emite texto legível em desenvolvimento.
 * Preparado para substituição por winston/pino sem alterações de chamadas.
 */

const isProduction = process.env.NODE_ENV === "production";

function formatEntry(level, message, meta) {
  const timestamp = new Date().toISOString();
  if (isProduction) {
    return JSON.stringify({ timestamp, level, message, ...meta });
  }
  const prefix = { info: "ℹ️ ", warn: "⚠️ ", error: "❌", debug: "🔍" }[level] ?? "   ";
  const metaStr = meta && Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : "";
  return `[${timestamp}] ${prefix} ${message}${metaStr}`;
}

export const logger = {
  info(message, meta = {}) {
    console.log(formatEntry("info", message, meta));
  },
  warn(message, meta = {}) {
    console.warn(formatEntry("warn", message, meta));
  },
  error(message, meta = {}) {
    console.error(formatEntry("error", message, meta));
  },
  debug(message, meta = {}) {
    if (process.env.NODE_ENV !== "production") {
      console.debug(formatEntry("debug", message, meta));
    }
  },
};

/** Compatibilidade com chamadas legadas: logError(message, error) */
export function logError(message, error) {
  logger.error(message, { error: error?.message ?? String(error) });
}
