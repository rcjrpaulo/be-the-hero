const express = require('express');
const cors = require('cors');
const { errors } = require('celebrate');
const routes = require('./routes');
const app = express();

// Does not advertise the server technology in every response.
app.disable('x-powered-by');

app.use(cors({ exposedHeaders: ['X-Total-Count'] }));
app.use(express.json());
app.use(routes);
app.use(errors());

module.exports = app;
