// WRAP ASYNC ROUTE HANDLERS TO FORWARD REJECTED PROMISES TO EXPRESS
const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve().then(() => handler(req, res, next)).catch(next);

module.exports = asyncRoute;