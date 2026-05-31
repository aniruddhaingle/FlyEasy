const sendSuccess = (res, data, statusCode = 200, meta = {}) => {
  res.status(statusCode).json({
    success: true,
    ...meta,
    data,
  });
};

const sendList = (res, data, meta = {}) => {
  sendSuccess(res, data, 200, {
    count: data.length,
    ...meta,
  });
};

module.exports = {
  sendSuccess,
  sendList,
};
