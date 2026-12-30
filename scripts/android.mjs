import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { adEnv } from './ad-env.mjs';
const { app } = adEnv('production');
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
if (!/^\d+\.\d+\.\d+$/.test(pkg.version) || !Number.isSafeInteger(pkg.versionCode) || pkg.versionCode < 1)
  throw Error('Version Android invalide.');
const cap = (...args) =>
  execFileSync(process.execPath, ['node_modules/@capacitor/cli/bin/capacitor', ...args], {
    stdio: 'inherit',
  });
if (!existsSync('android')) cap('add', 'android');
// Keep the Java namespace intact. A distinct install ID preserves the old debug app and its saves.
const editions = {
  original: ['com.terracity.idle', 'TerraCity Idle'],
  release: ['com.terracity.idle.stable', 'TerraCity Stable'],
  debug: ['com.terracity.idle.dev', 'TerraCity Dev'],
};
const [applicationId, label] = editions[process.env.TERRA_EDITION || 'original'];
const strings = 'android/app/src/main/res/values/strings.xml';
const resources = readFileSync(strings, 'utf8')
  .replace(/(<string name="(?:app_name|title_activity_main)">)[^<]+/g, '$1' + label)
  .replace(/(<string name="(?:package_name|custom_url_scheme)">)[^<]+/g, '$1' + applicationId);
writeFileSync(strings, resources);
const file = 'android/app/src/main/AndroidManifest.xml';
let xml = readFileSync(file, 'utf8');
const id = app;
const tag = `<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${id}" />`;
const pattern = /<meta-data\s+android:name="com\.google\.android\.gms\.ads\.APPLICATION_ID"[^>]*\/>/;
xml = pattern.test(xml)
  ? xml.replace(pattern, tag)
  : xml.replace('</application>', tag + '\n    </application>');
writeFileSync(file, xml);
const gradle = 'android/app/build.gradle';
let config = readFileSync(gradle, 'utf8');
if (!/versionCode\s+\d+/.test(config) || !/versionName\s+"[^"]+"/.test(config))
  throw Error('Version Gradle introuvable.');
config = config
  .replace(/applicationId\s+"[^"]+"/, 'applicationId "' + applicationId + '"')
  .replace(/versionCode\s+\d+/, 'versionCode ' + pkg.versionCode)
  .replace(/versionName\s+"[^"]+"/, 'versionName "' + pkg.version + '"');
writeFileSync(gradle, config);
// Horloge monotone du téléphone, disponible même après une fermeture du jeu.
const java = 'android/app/src/main/java/com/terracity/idle/';
const activity = java + 'MainActivity.java';
const main = readFileSync(activity, 'utf8');
const registration = 'registerPlugin(TerraClock.class);';
if (!main.includes(registration)) {
  if (!main.includes('super.onCreate(savedInstanceState);')) throw Error('MainActivity incompatible.');
  writeFileSync(
    activity,
    main.replace(
      'super.onCreate(savedInstanceState);',
      registration + '\n        super.onCreate(savedInstanceState);'
    )
  );
}
copyFileSync('scripts/TerraClock.java', java + 'TerraClock.java');
cap('sync', 'android');
