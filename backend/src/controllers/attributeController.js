import asyncHandler from 'express-async-handler';
import Attribute from '../models/Attribute.js';

export const getAttributes = asyncHandler(async (req, res) => {
  const attrs = await Attribute.find({}).sort({ createdAt: -1 });
  res.json(attrs);
});

export const createAttribute = asyncHandler(async (req, res) => {
  const { name, code, type, options } = req.body;
  if (!name || !code) {
    res.status(400);
    throw new Error('Name and code are required');
  }

  const attr = await Attribute.create({
    name,
    code: code.toLowerCase(),
    type: type || 'text',
    options: Array.isArray(options) ? options : [],
  });

  res.status(201).json(attr);
});

export const updateAttribute = asyncHandler(async (req, res) => {
  const attr = await Attribute.findById(req.params.id);
  if (!attr) {
    res.status(404);
    throw new Error('Attribute not found');
  }

  const { name, code, type, options, isActive } = req.body;
  if (name) attr.name = name;
  if (code) attr.code = code.toLowerCase();
  if (type) attr.type = type;
  if (options) attr.options = options;
  if (isActive !== undefined) attr.isActive = isActive;

  await attr.save();
  res.json(attr);
});

export const deleteAttribute = asyncHandler(async (req, res) => {
  const attr = await Attribute.findById(req.params.id);
  if (!attr) {
    res.status(404);
    throw new Error('Attribute not found');
  }
  await attr.deleteOne();
  res.json({ message: 'Attribute removed' });
});
