export function errorHandler(err, req, res, _next) {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || 'Lỗi hệ thống',
  });
}