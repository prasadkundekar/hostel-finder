import nodemailer from 'nodemailer';
import env from '../config/env.js';
import logger from '../utils/logger.js';

let transporter = null;
const testOutbox = [];

const getTransporter = () => {
  if (transporter) return transporter;

  if (env.smtp.enabled) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      ...(env.smtp.user
        ? {
            auth: {
              user: env.smtp.user,
              pass: env.smtp.pass,
            },
          }
        : {}),
    });
  } else {
    transporter = nodemailer.createTransport({
      jsonTransport: true,
    });
  }

  return transporter;
};

export const getTestOutbox = () => (env.isTest ? testOutbox : []);
export const clearTestOutbox = () => {
  if (env.isTest) {
    testOutbox.length = 0;
  }
};

const sendEmail = async ({ to, subject, text, html, meta = {} }) => {
  const client = getTransporter();
  const info = await client.sendMail({
    from: env.smtp.from,
    to,
    subject,
    text,
    html,
  });

  if (env.isTest) {
    testOutbox.push({ to, subject, text, html, ...meta });
  }

  // Never log tokens, reset links, or sensitive email body contents
  logger.info('Transactional email dispatched', {
    template: meta.template || 'generic',
    transport: env.smtp.enabled ? 'smtp' : 'json_sandbox',
    messageId: info.messageId,
  });

  return info;
};

export const sendVerificationEmail = async ({ to, name, token }) => {
  const verifyUrl = `${env.clientUrl.replace(/\/$/, '')}/verify-email?token=${encodeURIComponent(token)}`;
  const safeName = name || 'there';

  return sendEmail({
    to,
    subject: 'Verify your HostelHub email address',
    text: `Hi ${safeName},\n\nPlease verify your HostelHub email address by opening this link (valid for 24 hours):\n${verifyUrl}\n\nIf you did not create this account, you can ignore this email.`,
    html: `<p>Hi ${safeName},</p><p>Please verify your HostelHub email address by clicking the link below (valid for 24 hours):</p><p><a href="${verifyUrl}">Verify Email Address</a></p><p>If you did not create this account, you can ignore this email.</p>`,
    meta: { template: 'email_verification', token: env.isTest ? token : undefined },
  });
};

export const sendPasswordResetEmail = async ({ to, name, token }) => {
  const resetUrl = `${env.clientUrl.replace(/\/$/, '')}/reset-password?token=${encodeURIComponent(token)}`;
  const safeName = name || 'there';

  return sendEmail({
    to,
    subject: 'Reset your HostelHub password',
    text: `Hi ${safeName},\n\nYou requested a password reset. Open this link within 15 minutes to set a new password:\n${resetUrl}\n\nIf you did not request this, please ignore this email.`,
    html: `<p>Hi ${safeName},</p><p>You requested a password reset. Click the link below within 15 minutes to set a new password:</p><p><a href="${resetUrl}">Reset Password</a></p><p>If you did not request this, please ignore this email.</p>`,
    meta: { template: 'password_reset', token: env.isTest ? token : undefined },
  });
};

