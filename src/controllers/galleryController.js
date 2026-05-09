const CarouselItem = require('../models/CarouselItem');

const list = async (ctx) => {
  const page = Math.max(1, parseInt(ctx.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(ctx.query.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = { isEnabled: true };

  const [items, total] = await Promise.all([
    CarouselItem.find(filter)
      .sort({ sortOrder: 1 })
      .skip(skip)
      .limit(limit),
    CarouselItem.countDocuments(filter),
  ]);

  ctx.body = {
    items,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getById = async (ctx) => {
  const item = await CarouselItem.findById(ctx.params.id);
  if (!item) {
    ctx.throw(404, 'Carousel item not found');
  }
  ctx.body = { item };
};

const create = async (ctx) => {
  const data = ctx.request.body;

  const item = await CarouselItem.create(data);

  ctx.status = 201;
  ctx.body = { item };
};

const update = async (ctx) => {
  const item = await CarouselItem.findByIdAndUpdate(
    ctx.params.id,
    ctx.request.body,
    { new: true, runValidators: true }
  );

  if (!item) {
    ctx.throw(404, 'Carousel item not found');
  }
  ctx.body = { item };
};

const remove = async (ctx) => {
  const item = await CarouselItem.findByIdAndDelete(ctx.params.id);
  if (!item) {
    ctx.throw(404, 'Carousel item not found');
  }
  ctx.status = 204;
};

module.exports = { list, getById, create, update, remove };
