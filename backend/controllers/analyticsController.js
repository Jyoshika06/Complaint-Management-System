const Complaint = require('../models/Complaint');
const User = require('../models/User');
const Feedback = require('../models/Feedback');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Admin analytics overview
// @route   GET /api/analytics/overview
// @access  Private/Admin
const getOverview = asyncHandler(async (req, res) => {
  const [
    totalComplaints,
    statusCounts,
    categoryCounts,
    priorityCounts,
    totalUsers,
    totalAgents,
    avgRatingResult,
    recentComplaints
  ] = await Promise.all([
    Complaint.countDocuments(),
    Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Complaint.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    Complaint.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
    User.countDocuments({ role: 'USER' }),
    User.countDocuments({ role: 'AGENT' }),
    Feedback.aggregate([{ $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }]),
    Complaint.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name').populate('agent', 'name')
  ]);

  // Average resolution time in hours, for resolved complaints
  const resolutionTimeResult = await Complaint.aggregate([
    { $match: { resolvedAt: { $ne: null } } },
    {
      $project: {
        diffHours: { $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60] }
      }
    },
    { $group: { _id: null, avgHours: { $avg: '$diffHours' } } }
  ]);

  // Complaints created per day for last 14 days (trend chart)
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
  const dailyTrend = await Complaint.aggregate([
    { $match: { createdAt: { $gte: fourteenDaysAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const toMap = (arr) => arr.reduce((acc, cur) => ({ ...acc, [cur._id]: cur.count }), {});

  res.json({
    success: true,
    overview: {
      totalComplaints,
      totalUsers,
      totalAgents,
      avgRating: avgRatingResult[0]?.avgRating ? Number(avgRatingResult[0].avgRating.toFixed(2)) : null,
      feedbackCount: avgRatingResult[0]?.count || 0,
      avgResolutionHours: resolutionTimeResult[0]?.avgHours
        ? Number(resolutionTimeResult[0].avgHours.toFixed(1))
        : null,
      statusCounts: toMap(statusCounts),
      categoryCounts: toMap(categoryCounts),
      priorityCounts: toMap(priorityCounts),
      dailyTrend: dailyTrend.map((d) => ({ date: d._id, count: d.count })),
      recentComplaints
    }
  });
});

// @desc    Agent performance leaderboard (admin)
// @route   GET /api/analytics/agent-performance
// @access  Private/Admin
const getAgentPerformance = asyncHandler(async (req, res) => {
  const performance = await User.aggregate([
    { $match: { role: 'AGENT' } },
    {
      $lookup: {
        from: 'complaints',
        localField: '_id',
        foreignField: 'agent',
        as: 'complaints'
      }
    },
    {
      $lookup: {
        from: 'feedbacks',
        localField: '_id',
        foreignField: 'agent',
        as: 'feedback'
      }
    },
    {
      $project: {
        name: 1,
        email: 1,
        department: 1,
        totalAssigned: { $size: '$complaints' },
        resolved: {
          $size: {
            $filter: {
              input: '$complaints',
              as: 'c',
              cond: { $in: ['$$c.status', ['RESOLVED', 'CLOSED']] }
            }
          }
        },
        active: {
          $size: {
            $filter: {
              input: '$complaints',
              as: 'c',
              cond: { $in: ['$$c.status', ['ASSIGNED', 'IN_PROGRESS']] }
            }
          }
        },
        avgRating: { $avg: '$feedback.rating' }
      }
    },
    { $sort: { resolved: -1 } }
  ]);

  res.json({ success: true, performance });
});

module.exports = { getOverview, getAgentPerformance };
