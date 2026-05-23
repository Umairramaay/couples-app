const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

// The "Bundle React Native code and images" build phase ends with a backtick
// expansion that fetches the path to react-native-xcode.sh and executes it
// directly, e.g.:
//
//   `"$NODE_BINARY" --print "require('path')...+ '/scripts/react-native-xcode.sh'"`
//
// When the project path contains spaces, bash word-splits the unquoted result
// and tries to execute ".../Project" as a binary → "No such file or directory".
//
// Fix: capture the path in a variable first, then execute it quoted.
//
// These strings match the raw pbxproj encoding (\" = backslash+quote, \n = backslash+n).

const BROKEN = `\`\\"$NODE_BINARY\\" --print \\"require('path').dirname(require.resolve('react-native/package.json')) + '/scripts/react-native-xcode.sh'\\"\`\\n\\n"`;

const FIXED = `RN_SCRIPT=\`\\"$NODE_BINARY\\" --print \\"require('path').dirname(require.resolve('react-native/package.json')) + '/scripts/react-native-xcode.sh'\\"\`\\n\\"$RN_SCRIPT\\"\\n\\n"`;

module.exports = (config) =>
  withDangerousMod(config, [
    'ios',
    (cfg) => {
      const pbxprojPath = path.join(
        cfg.modRequest.platformProjectRoot,
        `${cfg.modRequest.projectName}.xcodeproj`,
        'project.pbxproj'
      );

      let pbxproj = fs.readFileSync(pbxprojPath, 'utf-8');

      if (pbxproj.includes('RN_SCRIPT=')) {
        return cfg; // already patched
      }

      if (!pbxproj.includes(BROKEN)) {
        console.warn('[withBundleScriptFix] Target string not found — skipping patch');
        return cfg;
      }

      pbxproj = pbxproj.replace(BROKEN, FIXED);
      fs.writeFileSync(pbxprojPath, pbxproj);
      return cfg;
    },
  ]);
