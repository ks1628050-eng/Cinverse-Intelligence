import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cineverse_intelligence',
  jwtSecret: process.env.JWT_SECRET || 'cineverse-dev-secret-change-in-production-32chars',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  llmProvider: (process.env.LLM_PROVIDER || 'none').toLowerCase(),
  llmApiKey: process.env.LLM_API_KEY || '',
  llmModel: process.env.LLM_MODEL || '',
  aiGatewayApiKey: process.env.AI_GATEWAY_API_KEY || '',
  aiGatewayModel: process.env.AI_GATEWAY_MODEL || 'google/gemini-3.8-flash',
  vercelOidcToken: process.env.VERCEL_OIDC_TOKEN || '',
};

export function isAiGatewayConfigured() {
  return Boolean(env.aiGatewayApiKey || env.vercelOidcToken);
}

export function isLiveLlmConfigured() {
  return Boolean(
    isAiGatewayConfigured() ||
      (env.llmApiKey && (env.llmProvider === 'openai' || env.llmProvider === 'gemini'))
  );
}
