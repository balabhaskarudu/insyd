const express = require('express');
const router = express.Router();
const User = require('../models/users');
const Content = require('../models/content');
const Notification = require('../models/notification');

module.exports = function(io) {
  // Mock Users
  router.post('/users/mock', async (req, res) => {
    await User.deleteMany({});
    const users = await User.create([
      { name: 'Alice' }, { name: 'Bob' }, { name: 'Charlie' }
    ]);
    res.json(users);
  });

  // Get All Users
  router.get('/users', async (req, res) => {
    const users = await User.find();
    res.json(users);
  });

  // Follow a user
  router.post('/users/:userId/follow', async (req, res) => {
    const { followerId } = req.body;
    await User.findByIdAndUpdate(req.params.userId, { $addToSet: { followers: followerId } });
    await User.findByIdAndUpdate(followerId, { $addToSet: { following: req.params.userId } });

    const notification = new Notification({
        recipient: req.params.userId,
        sender: followerId,
        type: 'follow'
    });
    await notification.save();
    io.emit('new_notification', notification);

    res.sendStatus(200);
  });

  // Create Content
  router.post('/content', async (req, res) => {
    const { authorId, type, title } = req.body;
    const content = new Content({ author: authorId, type, title });
    await content.save();

    const author = await User.findById(authorId);
    author.followers.forEach(async followerId => {
      const notification = new Notification({
        recipient: followerId,
        sender: authorId,
        type: 'new_content',
        content: content._id
      });
      await notification.save();
      io.emit('new_notification', notification);
    });

    res.json(content);
  });

  // Get Notifications for a user
  router.get('/notifications/:userId', async (req, res) => {
    const notifications = await Notification.find({ recipient: req.params.userId })
        .populate('sender', 'name')
        .populate('content', 'title')
        .sort({ createdAt: -1 });
    res.json(notifications);
  });

  return router;
};