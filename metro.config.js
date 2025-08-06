const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Completely disable file watching to avoid EMFILE errors
config.watchFolders = [];
config.maxWorkers = 1;

// Disable all file watching features
config.resolver.symlinks = false;
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

// Use minimal configuration
config.transformer.minifierConfig = {
  keep_fnames: true,
  mangle: {
    keep_fnames: true,
  },
};

module.exports = config; 