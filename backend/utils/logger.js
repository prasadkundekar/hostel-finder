import env from '../config/env.js';

const formatLog = (level, message, meta = {}) => {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta,
  };

  if (env.isProduction) {
    return JSON.stringify(entry);
  }

  const metaString = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
  return `[${entry.timestamp}] ${level.toUpperCase()}: ${message}${metaString}`;
};

const logger = {
  info(message, meta) {
    if (!env.isTest) {
      console.log(formatLog('info', message, meta));
    }
  },
  warn(message, meta) {
    if (!env.isTest) {
      console.warn(formatLog('warn', message, meta));
    }
  },
  error(message, meta) {
    console.error(formatLog('error', message, meta));
  },
};

export default logger;
