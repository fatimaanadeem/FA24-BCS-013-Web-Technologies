// Prints method, URL, status code and time taken for every request
module.exports = (req, res, next) => {
  const start = Date.now();
  // 'finish' fires after the response has been sent, so the status is final
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${Date.now() - start} ms`);
  });
  next();
};
