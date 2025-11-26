import { COLOR_PALETTE } from '../config/constants.js';

const baseStyles = `
  font-family: 'Segoe UI', Helvetica, Arial, sans-serif;
  background: linear-gradient(135deg, ${COLOR_PALETTE.primaryDarkRed}, ${COLOR_PALETTE.vibrantPinkishRed});
  color: #fff;
  padding: 24px;
`;

const cardStyles = `
  background: ${COLOR_PALETTE.deepRose};
  border-radius: 16px;
  padding: 18px;
  box-shadow: 0 12px 25px rgba(0,0,0,0.25);
`;

const sticker = (label) => `<span style="display:inline-block;padding:6px 12px;border-radius:999px;background:${COLOR_PALETTE.coolSkyBlue};color:${COLOR_PALETTE.primaryDarkRed};font-weight:700;font-size:14px;margin-bottom:8px;">${label}</span>`;

export const buildPriceDropEmail = ({ user, product, currentPrice }) => {
  const subject = `💥 Price dropped for ${product.title}`;
  const html = `
    <div style="${baseStyles}">
      ${sticker('PRICE DROPPED!')}
      <div style="${cardStyles}">
        <h1 style="margin:0 0 12px;font-size:24px;">Hi ${user.name},</h1>
        <p style="margin:0 0 12px;font-size:16px;">Your tracked item just hit ₹${currentPrice}. That's at or below your target price of ₹${product.targetPrice}!</p>
        <p style="margin:0 0 18px;">${product.title}</p>
        <a href="${product.url}" style="display:inline-block;background:${COLOR_PALETTE.coolSkyBlue};color:${COLOR_PALETTE.primaryDarkRed};padding:12px 18px;border-radius:12px;font-weight:700;text-decoration:none;">Shop Best Deal →</a>
      </div>
    </div>
  `;
  return { subject, html };
};

export const buildFakeSaleEmail = ({ user, product }) => {
  const subject = `🚨 Fake sale suspected for ${product.title}`;
  const html = `
    <div style="${baseStyles}">
      ${sticker('FAKE SALE?')}
      <div style="${cardStyles}">
        <h1 style="margin:0 0 12px;font-size:24px;">Heads up ${user.name}!</h1>
        <p style="margin:0 0 12px;">We detected a suspicious spike in the price of <strong>${product.title}</strong> before the current discount.</p>
        <p style="margin:0 0 18px;">Consider waiting for a genuine drop before buying.</p>
        <a href="${product.url}" style="display:inline-block;background:${COLOR_PALETTE.coolSkyBlue};color:${COLOR_PALETTE.primaryDarkRed};padding:12px 18px;border-radius:12px;font-weight:700;text-decoration:none;">Review Price History</a>
      </div>
    </div>
  `;
  return { subject, html };
};
