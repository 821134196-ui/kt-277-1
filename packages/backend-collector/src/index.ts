import express from 'express';
import cors from 'cors';
import orderRoutes from './routes/orders';
import { initMockData } from './data/mockData';
import { ApiResponse } from '@recycle/api-contracts';

const app = express();
const PORT = 3003;

app.use(cors());
app.use(express.json());

app.use('/api/collector', orderRoutes);

app.get('/health', (_req, res) => {
  const response: ApiResponse<{ status: string; service: string }> = {
    code: 0,
    message: 'ok',
    data: {
      status: 'running',
      service: 'backend-collector',
    },
    timestamp: Date.now(),
  };
  res.json(response);
});

app.use((_req, res) => {
  const response: ApiResponse<null> = {
    code: 404,
    message: 'Not Found',
    data: null,
    timestamp: Date.now(),
  };
  res.status(404).json(response);
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const response: ApiResponse<null> = {
    code: 500,
    message: err.message || 'Internal Server Error',
    data: null,
    timestamp: Date.now(),
  };
  res.status(500).json(response);
});

initMockData();

app.listen(PORT, () => {
  console.log(`[backend-collector] Server is running on port ${PORT}`);
  console.log(`[backend-collector] Health check: http://localhost:${PORT}/health`);
  console.log(`[backend-collector] API base: http://localhost:${PORT}/api/collector`);
});

export default app;
