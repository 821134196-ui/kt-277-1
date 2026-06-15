import express from 'express';
import cors from 'cors';
import flowsRouter from './routes/flows';
import statsRouter from './routes/stats';
import { error } from './utils/response';

const app = express();
const PORT = process.env.PORT || 3005;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ code: 0, message: 'ok', timestamp: Date.now() });
});

app.use('/api/flows', flowsRouter);
app.use('/api/stats', statsRouter);

app.use((_req, res) => {
  res.status(404).json(error('Not Found', 404));
});

app.listen(PORT, () => {
  console.log(`Flow service is running on port ${PORT}`);
});

export default app;
