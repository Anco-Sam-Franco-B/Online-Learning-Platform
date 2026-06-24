const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const courseRoutes = require('./courseRoutes');
const lessonRoutes = require('./lessonRoutes');
const enrollmentRoutes = require('./enrollmentRoutes');
const categoryRoutes = require('./categoryRoutes');
const examRoutes = require('./examRoutes');
const assignmentRoutes = require('./assignmentRoutes');
const attendanceRoutes = require('./attendanceRoutes');
const paymentRoutes = require('./paymentRoutes');
const certificateRoutes = require('./certificateRoutes');
const notificationRoutes = require('./notificationRoutes');
const messageRoutes = require('./messageRoutes');
const announcementRoutes = require('./announcementRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const quizRoutes = require('./quizRoutes');
const forumRoutes = require('./forumRoutes');
const timetableRoutes = require('./timetableRoutes');
const settingsRoutes = require('./settingsRoutes');
const questionBankRoutes = require('./questionBankRoutes');
const liveClassRoutes = require('./liveClassRoutes');
const calendarRoutes = require('./calendarRoutes');
const analyticsRoutes = require('./analyticsRoutes');

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/courses', courseRoutes);
router.use('/lessons', lessonRoutes);
router.use('/enrollments', enrollmentRoutes);
router.use('/categories', categoryRoutes);
router.use('/exams', examRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/payments', paymentRoutes);
router.use('/certificates', certificateRoutes);
router.use('/notifications', notificationRoutes);
router.use('/messages', messageRoutes);
router.use('/announcements', announcementRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/quizzes', quizRoutes);
router.use('/forum', forumRoutes);
router.use('/timetable', timetableRoutes);
router.use('/settings', settingsRoutes);
router.use('/question-bank', questionBankRoutes);
router.use('/live-classes', liveClassRoutes);
router.use('/calendar', calendarRoutes);
router.use('/analytics', analyticsRoutes);

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'API is running', timestamp: new Date().toISOString() });
});

module.exports = router;
