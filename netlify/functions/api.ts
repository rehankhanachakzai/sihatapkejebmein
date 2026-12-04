import serverless from 'serverless-http';
import type { Handler, HandlerResponse } from '@netlify/functions';
import { createApiApp } from '../../server';

const app = createApiApp({ mountRootPaths: true });
const serverlessHandler = serverless(app);

export const handler: Handler = async (event, context) => {
  const response = await serverlessHandler(event, context);
  return response as HandlerResponse;
};
