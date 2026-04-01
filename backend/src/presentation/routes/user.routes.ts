import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { z } from 'zod';

const GetUserSchema = z.object({
  id: z.string(),
});

export const createUserRouter = (userController: UserController) => {
  const router = Router();

  router.get('/:id', userController.getUserHandler);

  return router;
};

export default createUserRouter;
