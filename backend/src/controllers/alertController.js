import { ApiError } from '../utils/errorHandler.js';
import {
  fetchAlertsForUser,
  markAlertRead,
  markAllAlertsRead
} from '../services/alertService.js';

export const getAlerts = async (req, res, next) => {
  try {
    const alerts = await fetchAlertsForUser(req.user._id);
    res.json({ alerts });
  } catch (error) {
    console.error("GET ALERTS ERROR →", error);
    next(error);
  }
};

export const dismissAlert = async (req, res, next) => {
  try {
    const { id } = req.body;

    if (!id) {
      throw new ApiError(400, 'Alert id is required');
    }

    const alert = await markAlertRead(req.user._id, id);

    if (!alert) {
      throw new ApiError(404, 'Alert not found');
    }

    res.json({ alert });
  } catch (error) {
    console.error("DISMISS ALERT ERROR →", error);
    next(error);
  }
};

export const dismissAllAlerts = async (req, res, next) => {
  try {
    await markAllAlertsRead(req.user._id);
    const alerts = await fetchAlertsForUser(req.user._id);

    res.json({ alerts });
  } catch (error) {
    console.error("DISMISS ALL ALERTS ERROR →", error);
    next(error);
  }
};
