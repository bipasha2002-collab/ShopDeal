import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { PRICE_HISTORY_WINDOWS, ALERT_TYPES } from '../config/constants.js';
import { buildPriceDropEmail, buildFakeSaleEmail } from '../utils/emailTemplates.js';
import logger from '../utils/logger.js';

dotenv.config();

const {
  SMTP_HOST = 'smtp.ethereal.email',
  SMTP_PORT = 587,
  SMTP_USER = '',
  SMTP_PASS = '',
  ALERT_FROM = 'alerts@pricedroppro.com'
} = process.env;

const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: Number(SMTP_PORT),
  auth: SMTP_USER
    ? {
        user: SMTP_USER,
        pass: SMTP_PASS
      }
    : undefined
});

export const sendPriceDropAlert = async ({ user, product, currentPrice }) => {
  if (!user?.email) {
    logger.warn('Skipping alert, user missing email', { user });
    return;
  }
  const mail = buildPriceDropEmail({ user, product, currentPrice });
  await transporter.sendMail({
    from: ALERT_FROM,
    to: user.email,
    subject: mail.subject,
    html: mail.html
  });
  logger.info('Price drop alert sent', { user: user.email, product: product.title });
};

export const sendFakeSaleAlert = async ({ user, product }) => {
  if (!user?.email) return;
  const mail = buildFakeSaleEmail({ user, product });
  await transporter.sendMail({
    from: ALERT_FROM,
    to: user.email,
    subject: mail.subject,
    html: mail.html
  });
  logger.info('Fake sale alert sent', { user: user.email, product: product.title });
};

export const analyzeFakeSale = (history = []) => {
  if (history.length < PRICE_HISTORY_WINDOWS.thirtyDays) return false;
  const recentWindow = history.slice(-PRICE_HISTORY_WINDOWS.thirtyDays);
  const avgPastPrice =
    recentWindow.reduce((sum, record) => sum + (record.price || 0), 0) / recentWindow.length;
  const latestPrice = history[history.length - 1]?.price;
  const prevPrice = history[history.length - 2]?.price;
  if (!avgPastPrice || !latestPrice || !prevPrice) return false;
  return prevPrice > avgPastPrice * 1.1 && latestPrice <= avgPastPrice;
};

export const buildAlertPayload = ({ type, product }) => ({
  type,
  productId: product._id,
  title: product.title,
  currentPrice: product.currentPrice
});

export const sendTestEmailNotification = async ({ user }) => {
  if (!user?.email) {
    logger.warn('Cannot send test email without user email');
    return null;
  }
  const html = `
    <div style="font-family: 'Inter', sans-serif; background:#5A0E24; color:#fff; padding:24px; border-radius:16px;">
      <h1 style="margin-top:0;">PriceDropPro Test Alert</h1>
      <p>Hi ${user.name || 'there'}, this is a friendly confirmation that your email notifications are configured correctly.</p>
      <p>We'll keep watching your favorite products and shout when prices fall. 🎯</p>
      <p style="margin-bottom:0;">– Team PriceDropPro</p>
    </div>
  `;
  const info = await transporter.sendMail({
    from: ALERT_FROM,
    to: user.email,
    subject: '✅ PriceDropPro Email Notifications Ready',
    html
  });
  logger.info('Test email dispatched', { user: user.email, messageId: info.messageId });
  return {
    accepted: info.accepted,
    rejected: info.rejected,
    messageId: info.messageId
  };
};
