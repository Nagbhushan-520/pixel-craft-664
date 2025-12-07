const UserSettings = require('../models/UserSettings');
const User = require('../models/User');
const mongoose = require('mongoose');

const getSettings = async (req, res) => {
  try {
    // Get user ID from authenticated user
    const userId = req.user?.userId || req.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Validate userId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    // Find user settings
    let userSettings = await UserSettings.findOne({ userId: new mongoose.Types.ObjectId(userId) });
    
    // If no settings exist, create default settings
    if (!userSettings) {
      const defaultSettings = UserSettings.getDefaultSettings();
      userSettings = new UserSettings({
        userId: new mongoose.Types.ObjectId(userId),
        ...defaultSettings
      });
      
      await userSettings.save();
    }

    // Get user basic info to include in response
    const user = await User.findById(userId).select('firstName lastName email role createdAt');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prepare response data
    const responseData = {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        memberSince: user.createdAt
      },
      settings: userSettings.toJSON()
    };

    // Remove sensitive data from response
    if (responseData.settings.security) {
      // Don't expose full trusted devices list, just count
      const trustedDevicesCount = responseData.settings.security.trustedDevices?.length || 0;
      responseData.settings.security.trustedDevicesCount = trustedDevicesCount;
      delete responseData.settings.security.trustedDevices;
    }

    // Return success response
    res.status(200).json({
      success: true,
      message: 'Settings retrieved successfully',
      data: responseData
    });

  } catch (error) {
    console.error('Get settings error:', error);

    // Handle specific errors
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    // Handle other errors
    res.status(500).json({
      success: false,
      message: 'Internal server error occurred while retrieving settings'
    });
  }
};

const updateSettings = async (req, res) => {
  try {
    // Get user ID from authenticated user
    const userId = req.user?.userId || req.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Validate userId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    const updateData = req.body;

    // Validate update data structure
    if (!updateData || typeof updateData !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Invalid update data'
      });
    }

    // Find existing settings or create new ones
    let userSettings = await UserSettings.findOne({ userId: new mongoose.Types.ObjectId(userId) });
    
    if (!userSettings) {
      const defaultSettings = UserSettings.getDefaultSettings();
      userSettings = new UserSettings({
        userId: new mongoose.Types.ObjectId(userId),
        ...defaultSettings
      });
    }

    // Update settings with deep merge for nested objects
    const updateSettingsRecursive = (target, source) => {
      for (const key in source) {
        if (source[key] !== null && typeof source[key] === 'object' && !Array.isArray(source[key])) {
          if (!target[key] || typeof target[key] !== 'object') {
            target[key] = {};
          }
          updateSettingsRecursive(target[key], source[key]);
        } else {
          target[key] = source[key];
        }
      }
    };

    updateSettingsRecursive(userSettings, updateData);

    // Save updated settings
    const savedSettings = await userSettings.save();

    // Prepare response (exclude sensitive data)
    const responseSettings = savedSettings.toJSON();
    if (responseSettings.security) {
      const trustedDevicesCount = responseSettings.security.trustedDevices?.length || 0;
      responseSettings.security.trustedDevicesCount = trustedDevicesCount;
      delete responseSettings.security.trustedDevices;
    }

    // Return success response
    res.status(200).json({
      success: true,
      message: 'Settings updated successfully',
      data: {
        settings: responseSettings
      }
    });

  } catch (error) {
    console.error('Update settings error:', error);

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    // Handle cast errors
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid data format'
      });
    }

    // Handle other errors
    res.status(500).json({
      success: false,
      message: 'Internal server error occurred while updating settings'
    });
  }
};

const resetSettings = async (req, res) => {
  try {
    // Get user ID from authenticated user
    const userId = req.user?.userId || req.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Find and reset settings to defaults
    let userSettings = await UserSettings.findOne({ userId: new mongoose.Types.ObjectId(userId) });
    
    if (!userSettings) {
      // Create new settings with defaults
      const defaultSettings = UserSettings.getDefaultSettings();
      userSettings = new UserSettings({
        userId: new mongoose.Types.ObjectId(userId),
        ...defaultSettings
      });
    } else {
      // Reset existing settings to defaults
      userSettings.resetToDefaults();
    }

    const savedSettings = await userSettings.save();

    // Return success response
    res.status(200).json({
      success: true,
      message: 'Settings reset to defaults successfully',
      data: {
        settings: savedSettings.toJSON()
      }
    });

  } catch (error) {
    console.error('Reset settings error:', error);
    
    res.status(500).json({
      success: false,
      message: 'Internal server error occurred while resetting settings'
    });
  }
};

module.exports = {
  getSettings,
  updateSettings,
  resetSettings
};