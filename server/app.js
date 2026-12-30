const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { clientUrls } = require('./config/env');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

app.use(helmet());
// Unlisted origins get no CORS headers, so browsers block them.
app.use(cors({ origin: clientUrls }));
app.use(express.json({ limit: '20kb' }));

app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
