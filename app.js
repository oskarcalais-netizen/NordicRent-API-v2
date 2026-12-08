const express = require('express');
const path = require('node:path');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const { ApiError } = require('./src/utils/ApiError');
const errorHandler = require('./src/middleware/errorHandler');

function createApp(deps) {
  const app = express();

  // 1. PARSE JSON BODY WITH 16KB LIMIT (RETURNS 413 IF EXCEEDED)
  app.use(express.json({ limit: '16kb' }));

  // 2. MOUNT SWAGGER UI BEFORE STATIC AND 404 FALLBACK
  const openapiDocument = YAML.load(path.join(__dirname, 'docs', 'openapi.yaml'));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapiDocument));

  // 3. SERVE STATIC FRONTEND ON SAME ORIGIN
  app.use(express.static(path.join(__dirname, 'public')));

  // 4. MOUNT ALL 15 API ROUTES UNDER /api
  app.use('/api', deps.healthRouter);
  app.use('/api', deps.lookupRouter);
  app.use('/api', deps.equipmentRouter);
  app.use('/api', deps.bookingRouter);
  app.use('/api', deps.reportRouter);

  // 5. FALLBACK 404 FOR UNKNOWN ROUTES
  app.use((_req, _res, next) => {
    next(new ApiError(404, 'NOT_FOUND', 'Route not found'));
  });

  // 6. CENTRALIZED FOUR-ARGUMENT ERROR HANDLER
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };