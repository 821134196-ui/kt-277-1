import express from 'express';
import cors from 'cors';
import pointsRouter from './routes/points';
import mallRouter from './routes/mall';
import donationRouter from './routes/donation';
import { error } from './utils/response';

const app = express();
const PORT = process.env.PORT || 3006;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ code: 0, message: 'ok', timestamp: Date.now() });
});

app.use('/api/points', pointsRouter);
app.use('/api/mall', mallRouter);
app.use('/api/donation', donationRouter);

app.use((_req, res) => {
  res.status(404).json(error('Not Found', 404));
});

app.listen(PORT, () => {
  console.log(`Points service is running on port ${PORT}`);
});

export default app;
