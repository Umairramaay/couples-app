const { withPodfileProperties } = require('@expo/config-plugins');

// CocoaPods 1.16+ requires a `source` attribute on all podspecs, which the
// React-Core-prebuilt pod does not provide. Disabling prebuilt RN core forces
// a build from source and avoids the validation error.
module.exports = (config) =>
  withPodfileProperties(config, (props) => {
    props.modResults['ios.buildReactNativeFromSource'] = 'true';
    props.modResults['EXPO_USE_PRECOMPILED_MODULES'] = 'false';
    return props;
  });
