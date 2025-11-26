import Alert from '../models/Alert.js';

export const createAlert = async ({ userId, productId, type = 'INFO', message, oldPrice, newPrice }) => {
  if (!userId || !message) return null;

  return Alert.create({
    user: userId,
    product: productId,
    type,
    message,
    oldPrice,
    newPrice
  });
};

export const fetchAlertsForUser = (userId) =>
  Alert.find({ user: userId }).sort({ createdAt: -1 });

export const markAlertRead = (userId, alertId) =>
  Alert.findOneAndUpdate(
    { _id: alertId, user: userId },
    { status: 'read' },
    { new: true }
  );

export const markAllAlertsRead = (userId) =>
  Alert.updateMany(
    { user: userId, status: 'unread' },
    { status: 'read' }
  );
