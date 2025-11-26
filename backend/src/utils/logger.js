import dayjs from 'dayjs';

const formatMessage = (level, message, meta) => {
  const timestamp = dayjs().format('YYYY-MM-DD HH:mm:ss');
  const base = `[${timestamp}] [${level}] ${message}`;
  if (!meta) return base;
  if (meta instanceof Error) {
    return `${base} :: ${meta.message}\n${meta.stack}`;
  }
  return `${base} :: ${JSON.stringify(meta)}`;
};

const logger = {
  info: (message, meta) => console.log(formatMessage('INFO', message, meta)),
  warn: (message, meta) => console.warn(formatMessage('WARN', message, meta)),
  error: (message, meta) => console.error(formatMessage('ERROR', message, meta))
};

export default logger;
