import { Router } from 'express';
import healthRoutes from './health.routes';
import supportRoutes from './support.routes';

const router = Router();

router.use('/health', healthRoutes);
router.use('/v1/support', supportRoutes);

export default router;
