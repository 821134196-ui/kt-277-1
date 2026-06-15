import express from 'express';
import cors from 'cors';
import settlementRoutes from './routes/settlementRoutes';
import invoiceRoutes from './routes/invoiceRoutes';
import type { ApiResponse } from '@recycle/api-contracts';

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3004;

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  const response: ApiResponse = {
    code: 200,
    message: 'Settlement service is running',
    data: {
      service: 'backend-settlement',
      status: 'healthy',
      timestamp: new Date().toISOString(),
    },
    timestamp: Date.now(),
  };
  res.json(response);
});

app.use('/api/settlements', settlementRoutes);
app.use('/api/invoices', invoiceRoutes);

app.use((_req, res) => {
  const response: ApiResponse = {
    code: 404,
    message: 'Not found',
    timestamp: Date.now(),
  };
  res.status(404).json(response);
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  const response: ApiResponse = {
    code: 500,
    message: 'Internal server error',
    timestamp: Date.now(),
  };
  res.status(500).json(response);
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Settlement service running on port ${PORT}`);
  });
}

export default app;
