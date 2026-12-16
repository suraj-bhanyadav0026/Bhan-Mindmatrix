import jwt from 'jsonwebtoken';
import { config } from '../config';
import { UserRole } from '@bhan-mindmatrix/shared';

export interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  profileId?: string;
}

export const signAccessToken = (payload: TokenPayload): string => {
  const options: jwt.SignOptions = {
    expiresIn: config.jwt.expiresIn
  };
  return jwt.sign(payload, config.jwt.secret, options);
};

export const signRefreshToken = (payload: TokenPayload): string => {
  const options: jwt.SignOptions = {
    expiresIn: config.jwt.refreshExpiresIn
  };
  return jwt.sign(payload, config.jwt.refreshSecret, options);
};

export const verifyAccessToken = (token: string): TokenPayload => {
  return jwt.verify(token, config.jwt.secret) as TokenPayload;
};

export const verifyRefreshToken = (token: string): TokenPayload => {
  return jwt.verify(token, config.jwt.refreshSecret) as TokenPayload;
};
