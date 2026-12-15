import type { AuthTokenPayload } from './utils/crypto';

export interface AppBindings extends Env {
  JWT_SECRET: string;
  EMAIL_USER?: string;
  EMAIL_PASS?: string;
  RESEND_API_KEY?: string;
  BREVO_API_KEY?: string;
  CLIENT_URL?: string;
  PUBLIC_APP_URL?: string;
  TIMESHEET_EMAIL_CC?: string;
}

export type AppVariables = {
  user: AuthTokenPayload;
};

export interface AppHonoEnv {
  Bindings: AppBindings;
  Variables: AppVariables;
}
