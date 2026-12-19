import { Router } from 'express';
import healthRouter from './health.ts';
import authRouter from './auth.ts';
import analyzeRouter from './analyze.ts';
import askRouter from './ask.ts';
import challengeRouter from './challenge.ts';
import storyRouter from './story.ts';
import extractRecordsRouter from './extractRecords.ts';
import { requireAuth } from '../services/authService.ts';

const apiRouter = Router();

apiRouter.use(healthRouter);
apiRouter.use(authRouter);
apiRouter.use(requireAuth, analyzeRouter);
apiRouter.use(requireAuth, askRouter);
apiRouter.use(requireAuth, challengeRouter);
apiRouter.use(requireAuth, storyRouter);
apiRouter.use(requireAuth, extractRecordsRouter);

export default apiRouter;
