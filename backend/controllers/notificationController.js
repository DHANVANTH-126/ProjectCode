const { Notification } = require('../models');

const getNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20, unread_only } = req.query;
    const offset = (page - 1) * limit;

    let where = { user_id: req.user.id };
    if (unread_only === 'true') where.read_status = false;

    const { count, rows } = await Notification.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    const unreadCount = await Notification.count({
      where: { user_id: req.user.id, read_status: false },
    });

    res.json({
      notifications: rows,
      total: count,
      unread_count: unreadCount,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit),
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Failed to fetch notifications.' });
  }
};

const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findOne({
      where: { id, user_id: req.user.id },
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found.' });
    }

    notification.read_status = true;
    await notification.save();

    res.json({ message: 'Notification marked as read.' });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ error: 'Failed to update notification.' });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    await Notification.update(
      { read_status: true },
      { where: { user_id: req.user.id, read_status: false } }
    );

    res.json({ message: 'All notifications marked as read.' });
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({ error: 'Failed to update notifications.' });
  }
};

module.exports = { getNotifications, markAsRead, markAllAsRead };
