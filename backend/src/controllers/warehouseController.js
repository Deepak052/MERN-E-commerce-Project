import asyncHandler from 'express-async-handler';
import Warehouse from '../models/Warehouse.js';

export const getWarehouses = asyncHandler(async (req, res) => {
  const warehouses = await Warehouse.find({}).sort({ createdAt: -1 });
  res.json(warehouses);
});

export const createWarehouse = asyncHandler(async (req, res) => {
  const { name, code, address, contactEmail } = req.body;
  if (!name || !code || !address) {
    res.status(400);
    throw new Error('Name, code and address are required');
  }

  const warehouse = await Warehouse.create({
    name,
    code: code.toLowerCase(),
    address,
    contactEmail,
  });

  res.status(201).json(warehouse);
});

export const updateWarehouse = asyncHandler(async (req, res) => {
  const warehouse = await Warehouse.findById(req.params.id);
  if (!warehouse) {
    res.status(404);
    throw new Error('Warehouse not found');
  }

  const { name, code, address, contactEmail, isActive } = req.body;
  if (name) warehouse.name = name;
  if (code) warehouse.code = code.toLowerCase();
  if (address) warehouse.address = address;
  if (contactEmail) warehouse.contactEmail = contactEmail;
  if (isActive !== undefined) warehouse.isActive = isActive;

  await warehouse.save();
  res.json(warehouse);
});

export const deleteWarehouse = asyncHandler(async (req, res) => {
  const warehouse = await Warehouse.findById(req.params.id);
  if (!warehouse) {
    res.status(404);
    throw new Error('Warehouse not found');
  }
  await warehouse.deleteOne();
  res.json({ message: 'Warehouse removed' });
});
