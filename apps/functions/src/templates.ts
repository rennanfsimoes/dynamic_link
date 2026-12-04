import { Request, Response } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';
import { logger, MemoryOption } from 'firebase-functions';
import { onRequest } from 'firebase-functions/v2/https';
import { getFirebase } from './firebase';
import {
  HasuraActionBody,
  HasuraDbEventBody,
  HasuraDbOneOffScheduledEventBody,
} from './hasura';
import { SystemRole } from './models';

type CloudFunctionOptions = {
  memory?: MemoryOption;
  secrets?: string[];
  callerRoles?: SystemRole[];
};

export function createAuthenticatedFunction<T>(
  callback: (
    body: T,
    user: DecodedIdToken,
    customClaims?: {
      [key: string]: any;
    }
  ) => unknown,
  options?: CloudFunctionOptions
) {
  const firebase = getFirebase();
  const memory = options?.memory ?? '256MiB';
  const secrets = [
    ...new Set(['HASURA_GRAPHQL_ADMIN_SECRET', ...(options?.secrets ?? [])]),
  ];
  const roles = options?.callerRoles;

  return onRequest(
    {
      memory,
      secrets,
      // cors: ['https://family-places-mvp.web.app', 'http://localhost:4200'],
    },
    async (req, res) => {
      try {
        const auth = req.headers.authorization;
        if (!auth) {
          res.status(401).send();
          return;
        }
        const token = auth.replace(/^Bearer /g, '');
        const user = await firebase.auth().verifyIdToken(token);
        if (!user) {
          res.status(401).send();
          return;
        }
        const userData = await firebase.auth().getUser(user.uid);
        if (
          roles &&
          !roles.includes(
            userData.customClaims?.['hasura']?.['role'] as SystemRole
          )
        ) {
          res.status(401).send();
          return;
        }
        const result = await callback(req.body, user, userData.customClaims);
        res.status(200).json(result ?? {});
      } catch (error: any) {
        logger.error('action function error');
        logger.error(error);
        return cloudFunctionErrorHandler(res, error, error.message);
      }
    }
  );
}

export function createActionFunction<TIn>(
  callback: (arg: HasuraActionBody<TIn>) => unknown,
  options?: CloudFunctionOptions
) {
  const firebase = getFirebase();
  const memory = options?.memory ?? '256MiB';
  const secrets = [
    ...new Set(['HASURA_GRAPHQL_ADMIN_SECRET', ...(options?.secrets ?? [])]),
  ];
  const roles = options?.callerRoles;

  return onRequest(
    {
      memory,
      secrets,
      // cors: ['https://family-places-mvp.web.app', 'http://localhost:4200'],
    },
    async (req: Request, res: Response) => {
      try {
        logger.info('createActionFunction headers', { headers: req.headers });
        logger.info('createActionFunction body', { body: req.body });
        const body = req.body as HasuraActionBody<TIn>;
        const auth = req.headers.authorization;
        if (!auth) {
          res.status(401).send();
          return;
        }
        const token = auth.replace(/^Bearer /g, '');
        const user = await firebase.auth().verifyIdToken(token);
        if (!user || user.uid !== body.session_variables['x-hasura-user-id']) {
          res.status(401).send();
          return;
        }
        const userData = await firebase.auth().getUser(user.uid);
        body.userToken = user;

        if (
          (userData.customClaims?.['hasura']?.['role'] ?? 'user') !==
            body.session_variables['x-hasura-role'] ||
          (roles &&
            !roles.includes(
              body.session_variables['x-hasura-role'] as SystemRole
            ))
        ) {
          res.status(401).send();
          return;
        }
        // req['user'] = userData;
        // if (roles?.length && !roles.includes(req.body.session_variables['x-hasura-role'])) {
        //   res.status(401).send();
        //   // const user = await firebase.auth().getUser();
        //   // return user.customClaims?.['hasura'] as HasuraCustomClaim;
        // }
        const result = await callback(body);
        res.status(200).json(result ?? {});
      } catch (error: any) {
        logger.error('action function error');
        logger.error(error);
        return cloudFunctionErrorHandler(res, error, error.message);
      }
    }
  );
}

export function createEventFunction<T, TRet = void>(
  callback: (payload: HasuraDbEventBody<T>) => TRet,
  options?: CloudFunctionOptions
) {
  const memory = options?.memory ?? '256MiB';
  const secrets = [
    ...new Set(['HASURA_GRAPHQL_ADMIN_SECRET', ...(options?.secrets ?? [])]),
  ];

  return onRequest({ memory, secrets }, async (req: Request, res: Response) => {
    try {
      const result = await callback(req.body as HasuraDbEventBody<T>);
      res.status(200).json(result ?? {});
    } catch (error: any) {
      logger.error('event function error');
      logger.error(error);
      return cloudFunctionErrorHandler(res, error, error.message);
    }
  });
}

export function createOneOffScheduledEventFunction<TIn>(
  callback: (arg: HasuraDbOneOffScheduledEventBody<TIn>) => unknown,
  options?: CloudFunctionOptions
) {
  const memory = options?.memory ?? '256MiB';
  const secrets = [
    ...new Set(['HASURA_GRAPHQL_ADMIN_SECRET', ...(options?.secrets ?? [])]),
  ];

  return onRequest({ memory, secrets }, async (req: Request, res: Response) => {
    try {
      const result = await callback(
        req.body as HasuraDbOneOffScheduledEventBody<TIn>
      );
      res.status(200).json(result ?? {});
    } catch (error: any) {
      logger.error('one off scheduled function error');
      logger.error(error);
      return cloudFunctionErrorHandler(res, error, error.message);
    }
  });
}

export class ApiError extends Error {
  constructor(public code: number, message: string) {
    super(message);
  }
}

function cloudFunctionErrorHandler(
  response: Response,
  err: any,
  message?: string
) {
  const errMsg = `${message ?? err['message'] ?? 'No message.'}`;

  logger.error(message, { err });
  if (err instanceof ApiError) {
    response.status(err.code).json({
      success: false,
      extensions: { ...err, code: err.code },
      message: errMsg,
    });
  } else {
    response.status(500).json({
      success: false,
      extensions: { ...err, code: 500 },
      message: errMsg,
    });
  }
}
