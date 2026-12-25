import type { Request, Response, NextFunction } from 'express';
import type { ApiResponse, CurrentUser } from '@peoplepay360/shared';
import { LoginRequestSchema } from './auth.schemas.js';
import * as authService from './auth.service.js';
import { AppError } from '../../errors/app-error.js';
import { env } from '../../config/env.js';

const demos = [
  ['admin', 'Administrator', 'ADMIN'],
  ['hr.manager', 'HR Manager', 'HR_MANAGER'],
  ['payroll.manager', 'Payroll Manager', 'HR_PAYROLL_MANAGER'],
  ['payroll.user', 'Payroll User', 'HR_PAYROLL_USER'],
  ['employee', 'Employee · Kabir', 'EMPLOYEE'],
  ['employee2', 'Employee 2 · Neha', 'EMPLOYEE'],
].map(([id, label, role]) => ({ email: id + '@peoplepay360.dev', label, role }));

export function demoAccounts(_req: Request, res: Response) {
  res.set('Cache-Control', 'no-store').json({
    data: env.DEMO_MODE === 'true' ? demos : [], error: null,
  });
}

export async function demoLogin(req: Request, res: Response<ApiResponse<CurrentUser>>, next: NextFunction) {
  const demo = demos.find(account => account.email === req.body?.email);
  if (env.DEMO_MODE !== 'true' || !demo || !req.is('application/json')) {
    return next(new AppError(403, 'DEMO_UNAVAILABLE', 'Demo login unavailable'));
  }
  try {
    const user = await authService.login(demo.email, env.DEV_SEED_PASSWORD ?? 'PeoplePay360DevPass!');
    if (user.role !== demo.role) {
      throw new AppError(403, 'DEMO_UNAVAILABLE', 'Demo role has changed');
    }
    startSession(req, res, next, user);
  } catch (error) {
    next(error);
  }
}

export async function login(
  req: Request,
  res: Response<ApiResponse<CurrentUser>>,
  next: NextFunction
): Promise<void> {
  try {
    const parseResult = LoginRequestSchema.safeParse(req.body);
    if (!parseResult.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Validation failed', parseResult.error.format());
    }

    const { email, password } = parseResult.data;
    const safeUser = await authService.login(email, password);

    startSession(req, res, next, safeUser);
  } catch (error) {
    next(error);
  }
}

function startSession(req: Request, res: Response<ApiResponse<CurrentUser>>, next: NextFunction, safeUser: CurrentUser) {
  // Regenerate session to prevent session fixation
  req.session.regenerate((regenErr) => {
    if (regenErr) {
      return next(regenErr);
    }

    req.session.userId = safeUser.id;

    req.session.save((saveErr) => {
      if (saveErr) {
        return next(saveErr);
      }

      res.status(200).json({
        data: safeUser,
        error: null,
      });
    });
  });
}

export function me(
  req: Request,
  res: Response<ApiResponse<CurrentUser>>,
  next: NextFunction
): void {
  try {
    if (!req.user) {
      throw new AppError(401, 'UNAUTHENTICATED', 'Authentication required');
    }

    res.status(200).json({
      data: req.user,
      error: null,
    });
  } catch (error) {
    next(error);
  }
}

export function logout(
  req: Request,
  res: Response<ApiResponse<{ success: boolean }>>,
  next: NextFunction
): void {
  try {
    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          return next(err);
        }
        res.clearCookie('connect.sid', { path: '/' });
        res.status(200).json({
          data: { success: true },
          error: null,
        });
      });
    } else {
      res.clearCookie('connect.sid', { path: '/' });
      res.status(200).json({
        data: { success: true },
        error: null,
      });
    }
  } catch (error) {
    next(error);
  }
}
