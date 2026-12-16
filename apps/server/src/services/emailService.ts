import { config } from '../config';

export interface EmailDeliveryResult {
  dispatched: boolean;
  mode: 'webhook' | 'disabled' | 'error';
  reason?: string;
}

export interface EmailServiceStatus {
  configured: boolean;
  mode: 'webhook' | 'disabled';
  smtpVarsDetectedWithoutDriver: boolean;
  note: string;
}

/**
 * Outbound Email Delivery Abstraction.
 * Uses a configured HTTPS transactional email webhook when provided; never fabricates delivery when unconfigured.
 */
export class EmailService {
  public static getStatus(): EmailServiceStatus {
    const hasWebhook = Boolean(config.email.webhookUrl);
    const hasSmtpVars = Boolean(process.env.SMTP_HOST || process.env.SMTP_USER);

    if (hasWebhook) {
      return {
        configured: true,
        mode: 'webhook',
        smtpVarsDetectedWithoutDriver: hasSmtpVars,
        note: 'Outbound transactional email webhook configured.'
      };
    }

    return {
      configured: false,
      mode: 'disabled',
      smtpVarsDetectedWithoutDriver: hasSmtpVars,
      note: hasSmtpVars
        ? 'SMTP variables detected, but no SMTP driver or EMAIL_WEBHOOK_URL relay is configured.'
        : 'Outbound email transport (EMAIL_WEBHOOK_URL) is not configured.'
    };
  }

  private static async sendPayload(payload: {
    to: string;
    subject: string;
    text: string;
    template: 'password_reset' | 'guardian_consent';
    metadata?: Record<string, any>;
  }): Promise<EmailDeliveryResult> {
    if (!config.email.webhookUrl) {
      return {
        dispatched: false,
        mode: 'disabled',
        reason: 'Outbound email transport is not configured.'
      };
    }

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      if (config.email.webhookBearerToken) {
        headers.Authorization = `Bearer ${config.email.webhookBearerToken}`;
      }

      const response = await fetch(config.email.webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          from: config.email.fromAddress,
          ...payload
        }),
        signal: AbortSignal.timeout(5000)
      });

      if (!response.ok) {
        return {
          dispatched: false,
          mode: 'error',
          reason: `Email relay responded with HTTP ${response.status}.`
        };
      }

      return {
        dispatched: true,
        mode: 'webhook'
      };
    } catch (err: any) {
      return {
        dispatched: false,
        mode: 'error',
        reason: err?.message || 'Outbound email request failed.'
      };
    }
  }

  public static async sendPasswordResetEmail(
    recipientEmail: string,
    resetToken: string
  ): Promise<EmailDeliveryResult> {
    const resetUrl = `${config.clientOrigin}/forgot-password?token=${encodeURIComponent(resetToken)}`;
    return EmailService.sendPayload({
      to: recipientEmail,
      subject: 'BHAN MINDMATRIX — Password Reset Request',
      text: `Use the following 15-minute verification link to reset your password: ${resetUrl}`,
      template: 'password_reset',
      metadata: { expiresMinutes: 15, resetUrl }
    });
  }

  public static async sendGuardianConsentEmail(
    guardianEmail: string,
    studentEmail: string,
    verificationToken: string
  ): Promise<EmailDeliveryResult> {
    const verifyUrl = `${config.clientOrigin}/consent/verify?token=${encodeURIComponent(verificationToken)}`;
    return EmailService.sendPayload({
      to: guardianEmail,
      subject: 'BHAN MINDMATRIX — Guardian Consent Verification Required',
      text: `Guardian consent was requested for student account (${studentEmail}). Verify at: ${verifyUrl}`,
      template: 'guardian_consent',
      metadata: { expiresHours: 72, verifyUrl, studentEmail }
    });
  }
}
