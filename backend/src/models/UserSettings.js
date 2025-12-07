const mongoose = require('mongoose');

const userSettingsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    unique: true,
    index: true
  },
  preferences: {
    theme: {
      type: String,
      enum: ['light', 'dark', 'auto'],
      default: 'light'
    },
    language: {
      type: String,
      enum: ['en', 'es', 'fr', 'de', 'it', 'pt', 'zh', 'ja', 'ko'],
      default: 'en'
    },
    timezone: {
      type: String,
      default: 'UTC'
    },
    dateFormat: {
      type: String,
      enum: ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'],
      default: 'MM/DD/YYYY'
    },
    timeFormat: {
      type: String,
      enum: ['12h', '24h'],
      default: '12h'
    }
  },
  notifications: {
    email: {
      marketing: {
        type: Boolean,
        default: false
      },
      productUpdates: {
        type: Boolean,
        default: true
      },
      securityAlerts: {
        type: Boolean,
        default: true
      },
      designShared: {
        type: Boolean,
        default: true
      },
      weeklyDigest: {
        type: Boolean,
        default: false
      }
    },
    push: {
      enabled: {
        type: Boolean,
        default: false
      },
      designComments: {
        type: Boolean,
        default: true
      },
      collaborationInvites: {
        type: Boolean,
        default: true
      }
    },
    inApp: {
      enabled: {
        type: Boolean,
        default: true
      },
      sound: {
        type: Boolean,
        default: false
      }
    }
  },
  privacy: {
    profileVisibility: {
      type: String,
      enum: ['public', 'private', 'friends'],
      default: 'public'
    },
    showEmail: {
      type: Boolean,
      default: false
    },
    showOnlineStatus: {
      type: Boolean,
      default: true
    },
    allowSearchEngineIndexing: {
      type: Boolean,
      default: true
    },
    dataProcessingConsent: {
      type: Boolean,
      default: false
    },
    marketingConsent: {
      type: Boolean,
      default: false
    }
  },
  workspace: {
    defaultCanvasSize: {
      width: {
        type: Number,
        default: 800,
        min: 100,
        max: 8000
      },
      height: {
        type: Number,
        default: 600,
        min: 100,
        max: 8000
      },
      unit: {
        type: String,
        enum: ['px', 'mm', 'cm', 'in'],
        default: 'px'
      }
    },
    gridSettings: {
      enabled: {
        type: Boolean,
        default: true
      },
      size: {
        type: Number,
        default: 20,
        min: 5,
        max: 100
      },
      color: {
        type: String,
        default: '#E5E5E5',
        match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Invalid color format']
      }
    },
    snapToGrid: {
      type: Boolean,
      default: true
    },
    showRulers: {
      type: Boolean,
      default: true
    },
    autoSave: {
      enabled: {
        type: Boolean,
        default: true
      },
      interval: {
        type: Number,
        default: 30,
        min: 10,
        max: 300
      }
    },
    shortcuts: {
      type: Map,
      of: String,
      default: new Map([
        ['copy', 'Ctrl+C'],
        ['paste', 'Ctrl+V'],
        ['undo', 'Ctrl+Z'],
        ['redo', 'Ctrl+Y'],
        ['delete', 'Delete'],
        ['selectAll', 'Ctrl+A']
      ])
    }
  },
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'pro', 'business', 'enterprise'],
      default: 'free'
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'yearly'],
      default: 'monthly'
    },
    autoRenewal: {
      type: Boolean,
      default: true
    },
    usageNotifications: {
      type: Boolean,
      default: true
    }
  },
  security: {
    twoFactorEnabled: {
      type: Boolean,
      default: false
    },
    sessionTimeout: {
      type: Number,
      default: 24,
      min: 1,
      max: 168
    },
    loginNotifications: {
      type: Boolean,
      default: true
    },
    trustedDevices: [{
      deviceId: String,
      deviceName: String,
      addedAt: {
        type: Date,
        default: Date.now
      },
      lastUsed: Date
    }]
  }
}, {
  timestamps: true
});

// Index for efficient queries
userSettingsSchema.index({ userId: 1 });

// Static method to get default settings
userSettingsSchema.statics.getDefaultSettings = function() {
  return {
    preferences: {
      theme: 'light',
      language: 'en',
      timezone: 'UTC',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h'
    },
    notifications: {
      email: {
        marketing: false,
        productUpdates: true,
        securityAlerts: true,
        designShared: true,
        weeklyDigest: false
      },
      push: {
        enabled: false,
        designComments: true,
        collaborationInvites: true
      },
      inApp: {
        enabled: true,
        sound: false
      }
    },
    privacy: {
      profileVisibility: 'public',
      showEmail: false,
      showOnlineStatus: true,
      allowSearchEngineIndexing: true,
      dataProcessingConsent: false,
      marketingConsent: false
    },
    workspace: {
      defaultCanvasSize: {
        width: 800,
        height: 600,
        unit: 'px'
      },
      gridSettings: {
        enabled: true,
        size: 20,
        color: '#E5E5E5'
      },
      snapToGrid: true,
      showRulers: true,
      autoSave: {
        enabled: true,
        interval: 30
      }
    },
    subscription: {
      plan: 'free',
      billingCycle: 'monthly',
      autoRenewal: true,
      usageNotifications: true
    },
    security: {
      twoFactorEnabled: false,
      sessionTimeout: 24,
      loginNotifications: true,
      trustedDevices: []
    }
  };
};

// Method to reset to default settings
userSettingsSchema.methods.resetToDefaults = function() {
  const defaultSettings = this.constructor.getDefaultSettings();
  Object.assign(this, defaultSettings);
  return this;
};

// Transform output
userSettingsSchema.methods.toJSON = function() {
  const settingsObject = this.toObject();
  return settingsObject;
};

module.exports = mongoose.model('UserSettings', userSettingsSchema);