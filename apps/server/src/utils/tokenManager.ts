import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { UserRole } from '@bhan-mindmatrix/shared';
import { RefreshToken, AuditLog } from '../models';

export interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  profileId?: string;
  jti?: string;
}

export class TokenManager {
  private static hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  public static signAccessToken(payload: TokenPayload): string {
    const signOptions: jwt.SignOptions = {
      expiresIn: config.jwt.expiresIn
    };
    return jwt.sign(payload, config.jwt.secret, signOptions);
  }

  public static async issueTokenPair(payload: TokenPayload, familyId?: string): Promise<{ accessToken: string; refreshToken: string }> {
    const jti = crypto.randomUUID();
    const tokenFamily = familyId || crypto.randomUUID();

    const accessOptions: jwt.SignOptions = {
      expiresIn: config.jwt.expiresIn
    };
    const accessToken = jwt.sign(
      { ...payload, jti },
      config.jwt.secret,
      accessOptions
    );

    const refreshOptions: jwt.SignOptions = {
      expiresIn: config.jwt.refreshExpiresIn
    };
    const refreshToken = jwt.sign(
      { userId: payload.userId, familyId: tokenFamily, jti },
      config.jwt.refreshSecret,
      refreshOptions
    );

    const tokenHash = this.hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await RefreshToken.create({
      tokenHash,
      userId: payload.userId,
      familyId: tokenFamily,
      isRevoked: false,
      expiresAt
    });

    return { accessToken, refreshToken };
  }

  public static async rotateRefreshToken(
    oldRefreshToken: string,
    ipAddress: string
  ): Promise<{ accessToken: string; refreshToken: string; payload: TokenPayload }> {
    let decoded: any;
    try {
      decoded = jwt.verify(oldRefreshToken, config.jwt.refreshSecret);
    } catch (err) {
      throw new Error('REFRESH_TOKEN_EXPIRED');
    }

    const oldHash = this.hashToken(oldRefreshToken);
    const tokenDoc = await RefreshToken.findOne({ tokenHash: oldHash });

    // REUSE DETECTION: If token record is missing or already revoked, potential theft!
    if (!tokenDoc || tokenDoc.isRevoked) {
      if (decoded.familyId) {
        // Invalidate the ENTIRE token family for this compromised session
        await RefreshToken.updateMany({ familyId: decoded.familyId }, { isRevoked: true });
        
        await AuditLog.create({
          actorId: decoded.userId,
          action: 'SECURITY_ALERT_REFRESH_TOKEN_REUSE',
          targetResource: 'RefreshToken',
          ipAddress,
          status: 'blocked',
          details: { familyId: decoded.familyId, detectedAt: new Date() }
        });
      }
      throw new Error('REFRESH_TOKEN_REUSE_DETECTED');
    }

    // Invalidate old refresh token
    tokenDoc.isRevoked = true;
    await tokenDoc.save();

    // Issue new pair in the same family
    const userPayload: TokenPayload = {
      userId: decoded.userId,
      email: decoded.email || '',
      role: decoded.role || 'student'
    };

    const newTokens = await this.issueTokenPair(userPayload, decoded.familyId);

    return {
      accessToken: newTokens.accessToken,
      refreshToken: newTokens.refreshToken,
      payload: userPayload
    };
  }

  public static async revokeToken(refreshTokenString: string): Promise<void> {
    const hash = this.hashToken(refreshTokenString);
    await RefreshToken.updateOne({ tokenHash: hash }, { isRevoked: true });
  }

  public static async revokeAllUserTokens(userId: string): Promise<void> {
    await RefreshToken.updateMany({ userId }, { isRevoked: true });
  }
}
