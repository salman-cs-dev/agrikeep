module.exports = {
  success: (res, message = "Success", code = 200, data) => {
    const response = { success: true, message };
    if (data !== null && data !== undefined) {
      response.data = data;
    }
    return res.status(code).json(response);
  },
  error: (message, code = 500) => {
    throw {
      message,
      code,
    };
  },
  fail: (res, message = "Failed", code = 500, data) => {
    const response = { success: false, message };
    if (data !== null && data !== undefined) {
      response.data = data;
    }
    return res.status(code).json(response);
  },
};
