import { NextFunction, Request, RequestHandler, Response } from 'express';
import { AnyZodObject, ZodEffects, ZodError } from 'zod';
import { ApiError } from '../utils/ApiError';

type ValidatableSchema = AnyZodObject | ZodEffects<AnyZodObject>;

interface ValidationTarget {
  body?: ValidatableSchema;
  query?: ValidatableSchema;
  params?: ValidatableSchema;
}

export function validate(target: ValidationTarget): RequestHandler {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if (target.params) {
        req.params = (await target.params.parseAsync(req.params)) as Request['params'];
      }
      if (target.query) {
        req.query = (await target.query.parseAsync(req.query)) as Request['query'];
      }
      if (target.body) {
        req.body = await target.body.parseAsync(req.body);
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const formatted = error.issues.map((issue) => ({
          field: issue.path.join('.') || 'request',
          message: issue.message,
        }));
        next(
          new ApiError(
            400,
            formatted[0]?.message ?? 'Validation failed.',
            'VALIDATION_ERROR',
            formatted
          )
        );
        return;
      }
      next(error);
    }
  };
}
