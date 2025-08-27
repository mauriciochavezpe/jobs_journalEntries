import express from 'express';

const app = express();
// Middlewares
app.use(express.json());
// app.use(morgan('dev'));

export default app;
