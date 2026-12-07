export const sendSuccess = (res, { statusCode = 200, message, data = {}, meta } = {}) => {
  const payload = {
    success: true,
    ...(message ? { message } : {}),
    ...data,
    ...(meta ? { meta } : {}),
    ...(res.req?.id ? { requestId: res.req.id } : {}),
  };

  return res.status(statusCode).json(payload);
};

export default sendSuccess;

