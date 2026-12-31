import { Router } from 'express';
import adminRoutes from './admin.routes';
import healthRoutes from './health.routes';
import supportRoutes from './support.routes';

const router = Router();

router.use('/health', healthRoutes);
router.use('/admin', adminRoutes);
router.use('/v1/support', supportRoutes);

export default router;
