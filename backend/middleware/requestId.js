import crypto from 'crypto';

const VALID_REQUEST_ID = /^[a-zA-Z0-9_-]{8,64}$/;

const requestId = (req, res, next) => {
  const incoming = req.headers['x-request-id'];
  const id = typeof incoming === 'string' && VALID_REQUEST_ID.test(incoming)
    ? incoming
    : crypto.randomUUID();

  req.id = id;
  res.setHeader('X-Request-Id', id);
  next();
};

export default requestId;

