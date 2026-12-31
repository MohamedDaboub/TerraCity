import { mkdirSync, copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { adEnv } from './ad-env.mjs';
const { app } = adEnv('production');
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const versionName = pkg.version.replace('-patch.', '.');
if (!/^\d+\.\d+\.\d+(?:\.[1-9]\d*)?$/.test(versionName) || !Number.isSafeInteger(pkg.versionCode) || pkg.versionCode < 1)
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
  .replace(/versionName\s+"[^"]+"/, 'versionName "' + versionName + '"');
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
      registration + '\n        super.onCreate(savedInstanceState);',
    ),
  );
}
copyFileSync('scripts/TerraClock.java', java + 'TerraClock.java');
// Install the same artwork after every fresh Capacitor generation, including CI.
const res = 'android/app/src/main/res';
mkdirSync(res + '/drawable-nodpi', { recursive: true });
copyFileSync('public/terracity/logo.png', res + '/drawable-nodpi/terracity_logo.png');
const adaptiveIcon = `<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@color/terra_navy"/>
  <foreground><inset android:drawable="@drawable/terracity_logo" android:inset="20%"/></foreground>
</adaptive-icon>`;
writeFileSync(
  res + '/values/terra_colors.xml',
  '<resources><color name="terra_navy">#021E40</color></resources>',
);
for (const name of ['ic_launcher', 'ic_launcher_round']) {
  writeFileSync(res + '/mipmap-anydpi-v26/' + name + '.xml', adaptiveIcon);
}
const styles = res + '/values/styles.xml';
writeFileSync(
  styles,
  readFileSync(styles, 'utf8').replace(
    '<item name="android:background">@drawable/splash</item>',
    `<item name="android:background">@color/terra_navy</item>
        <item name="windowSplashScreenBackground">@color/terra_navy</item>
        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher</item>`,
  ),
);
cap('sync', 'android');
