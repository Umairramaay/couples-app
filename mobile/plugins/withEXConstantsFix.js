const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const MARKER = '# [expo-constants-space-fix]';

// `bash -l -c "$PODS_TARGET_SRCROOT/..."` fails when the project path contains
// spaces because bash -c treats its argument as a command *string* and
// word-splits on spaces, so it tries to execute ".../Project" as a binary.
// Removing -c makes bash treat the argument as a *filename* — no word-split.
const RUBY_PATCH = `
  ${MARKER}
  begin
    installer.pods_project.targets.each do |_t|
      next unless _t.name == 'EXConstants'
      _t.build_phases.each do |_p|
        next unless _p.respond_to?(:shell_script)
        next unless _p.shell_script.include?('get-app-config-ios.sh')
        _p.shell_script = _p.shell_script.gsub(
          'bash -l -c "$PODS_TARGET_SRCROOT',
          'bash -l "$PODS_TARGET_SRCROOT'
        )
      end
    end
    installer.pods_project.save
  rescue => _e
    puts '[expo-constants-space-fix] ' + _e.message
  end
`;

module.exports = (config) =>
  withDangerousMod(config, [
    'ios',
    (cfg) => {
      const podfilePath = path.join(cfg.modRequest.platformProjectRoot, 'Podfile');
      let podfile = fs.readFileSync(podfilePath, 'utf-8');

      if (podfile.includes(MARKER)) {
        return cfg;
      }

      podfile = podfile.replace(
        'post_install do |installer|',
        `post_install do |installer|\n${RUBY_PATCH}`
      );

      fs.writeFileSync(podfilePath, podfile);
      return cfg;
    },
  ]);
