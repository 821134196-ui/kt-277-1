import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import categoriesRouter from './routes/categories';
import valuationRouter from './routes/valuation';
import rulesRouter from './routes/rules';
import { error } from './utils/response';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'valuation-service',
    timestamp: Date.now()
  });
});

app.use('/api/categories', categoriesRouter);
app.use('/api/valuation', valuationRouter);
app.use('/api/rules', rulesRouter);

app.use((req: Request, res: Response) => {
  res.status(404).json(error('接口不存在', 404));
});

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('[Server Error]', err);
  res.status(500).json(error('服务器内部错误', 500));
});

export default app;
