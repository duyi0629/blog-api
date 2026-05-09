const Post = require('../models/Post');

const getTrend = async (ctx) => {
  try {
    const days = Math.min(30, Math.max(1, parseInt(ctx.query.days) || 7));
    
    const now = new Date();
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);
    
    const posts = await Post.find({
      createdAt: { $gte: startDate },
    }).select('viewCount createdAt');
    
    const dailyStats = {};
    
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      dailyStats[dateStr] = 0;
    }
    
    posts.forEach(post => {
      const dateStr = post.createdAt.toISOString().split('T')[0];
      if (dailyStats.hasOwnProperty(dateStr)) {
        dailyStats[dateStr] += post.viewCount || 0;
      }
    });
    
    const trend = Object.keys(dailyStats)
      .sort()
      .map(date => ({
        date,
        pv: dailyStats[date],
      }));
    
    ctx.body = { trend };
  } catch (err) {
    ctx.throw(500, 'Failed to fetch analytics trend');
  }
};

const getTopPosts = async (ctx) => {
  try {
    const limit = Math.min(20, Math.max(1, parseInt(ctx.query.limit) || 5));
    
    const posts = await Post.find({})
      .select('title viewCount')
      .sort({ viewCount: -1 })
      .limit(limit);
    
    const topPosts = posts.map(post => ({
      _id: post._id,
      title: post.title,
      viewCount: post.viewCount || 0,
    }));
    
    ctx.body = { topPosts };
  } catch (err) {
    ctx.throw(500, 'Failed to fetch top posts');
  }
};

module.exports = {
  getTrend,
  getTopPosts,
};
