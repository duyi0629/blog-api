const Settings = require('../models/Settings');

const getSettings = async (ctx) => {
  try {
    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = await Settings.create({});
    }
    
    ctx.body = { settings };
  } catch (err) {
    ctx.throw(500, 'Failed to fetch settings');
  }
};

const updateSettings = async (ctx) => {
  try {
    const { siteTitle, siteDescription, logoUrl, footerCopyright, socialLinks } = ctx.request.body;
    
    const settings = await Settings.findOneAndUpdate(
      {},
      {
        siteTitle,
        siteDescription,
        logoUrl,
        footerCopyright,
        socialLinks,
      },
      { upsert: true, new: true, runValidators: true }
    );
    
    ctx.body = { settings };
  } catch (err) {
    if (err.name === 'ValidationError') {
      ctx.throw(400, err.message);
    }
    ctx.throw(500, 'Failed to update settings');
  }
};

module.exports = {
  getSettings,
  updateSettings,
};
