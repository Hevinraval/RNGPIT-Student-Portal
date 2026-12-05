const mongoose = require('mongoose');
const Notice = require('../models/Notice');

const matchSchemaEnum = (fieldName, incomingValue, fallback) => {
  const allowed = Notice.schema.path(fieldName)?.enumValues || [];
  if (!allowed.length) return incomingValue || fallback;
  if (!incomingValue) return allowed[0];

  const clean = incomingValue.trim().toLowerCase();
  const singular = clean.endsWith('s') ? clean.slice(0, -1) : clean;

  const exactMatch = allowed.find(
    (v) => v.toLowerCase() === clean || v.toLowerCase() === singular
  );
  return exactMatch || allowed[0];
};

// GET /notices/all & GET /notices
const getAllNotices = async (req, res) => {
  try {
    const notices = await Notice.find()
      .populate('postedBy', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      notices,
    });
  } catch (error) {
    console.error('Error fetching notices:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve notices.',
    });
  }
};

// POST /notices/add & POST /notices
const addNotice = async (req, res) => {
  try {
    const { title, content, description, message, category, priority, targetAudience } = req.body;
    const noticeBody = (content || description || message || '').trim();

    if (!title || !noticeBody) {
      return res.status(400).json({
        success: false,
        message: 'Both title and notice content are required.',
      });
    }

    const posterId =
      req.user?._id && mongoose.Types.ObjectId.isValid(req.user._id)
        ? req.user._id
        : new mongoose.Types.ObjectId();

    const notice = await Notice.create({
      title: title.trim(),
      content: noticeBody,
      description: noticeBody,
      category: matchSchemaEnum('category', category, 'General'),
      priority: matchSchemaEnum('priority', priority, 'Medium'),
      targetAudience: matchSchemaEnum('targetAudience', targetAudience, 'All'),
      postedBy: posterId,
    });

    res.status(201).json({
      success: true,
      message: 'Notice published successfully.',
      notice,
    });
  } catch (error) {
    console.error('Error adding notice:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to add notice.',
    });
  }
};

// PUT /notices/update/:id
const updateNotice = async (req, res) => {
  try {
    const updatePayload = { ...req.body };
    const bodyText = updatePayload.content || updatePayload.description || updatePayload.message;
    if (bodyText) {
      updatePayload.content = bodyText;
      updatePayload.description = bodyText;
    }

    const updatedNotice = await Notice.findByIdAndUpdate(
      req.params.id,
      updatePayload,
      { new: true, runValidators: true }
    );

    if (!updatedNotice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Notice updated successfully.',
      notice: updatedNotice,
    });
  } catch (error) {
    console.error('Error updating notice:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update notice.',
    });
  }
};

// DELETE /notices/delete/:id
const deleteNotice = async (req, res) => {
  try {
    const deletedNotice = await Notice.findByIdAndDelete(req.params.id);

    if (!deletedNotice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Notice deleted successfully.',
    });
  } catch (error) {
    console.error('Error deleting notice:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete notice.',
    });
  }
};

module.exports = {
  getAllNotices,
  addNotice,
  createNotice: addNotice,
  updateNotice,
  deleteNotice,
};