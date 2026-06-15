import express from 'express';
import cors from 'cors';
import slotsRouter from './routes/slots';
import appointmentsRouter from './routes/appointments';
import collectorsRouter from './routes/collectors';
import { error } from './utils/response';

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ code: 0, message: 'ok', timestamp: Date.now() });
});

app.use('/api/slots', slotsRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/collectors', collectorsRouter);

app.use((_req, res) => {
  res.status(404).json(error('Not Found', 404));
});

app.listen(PORT, () => {
  console.log(`Booking service is running on port ${PORT}`);
});

export default app;
