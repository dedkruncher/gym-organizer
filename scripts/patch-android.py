import pathlib
import re
p = pathlib.Path("android/app/src/main/AndroidManifest.xml")
s = p.read_text()
permissions = """    <uses-permission android:name="android.permission.health.READ_STEPS" />
    <uses-permission android:name="android.permission.health.READ_HEART_RATE" />
    <uses-permission android:name="android.permission.health.READ_ACTIVE_CALORIES_BURNED" />
    <uses-permission android:name="android.permission.health.READ_WEIGHT" />
    <uses-permission android:name="android.permission.health.READ_RESTING_HEART_RATE" />
    <uses-permission android:name="android.permission.health.READ_SLEEP" />
    <queries>
        <package android:name="com.google.android.apps.healthdata" />
    </queries>
"""
if "android.permission.health.READ_STEPS" not in s:
    s = s.replace("<manifest ", "<manifest ", 1)
    manifest_start = s.find("<manifest")
    end = s.find(">", manifest_start)
    s = s[:end+1] + "\n" + permissions + s[end+1:]
    p.write_text(s)

if "android.permission.health.READ_SLEEP" not in s:
    s = s.replace("</manifest>", '    <uses-permission android:name="android.permission.health.READ_SLEEP" />\n</manifest>')
    p.write_text(s)

variables = pathlib.Path("android/variables.gradle")
if variables.exists():
    content = variables.read_text()
    content, count = re.subn(r"minSdkVersion\s*=\s*\d+", "minSdkVersion = 26", content, count=1)
    if count == 0:
        raise SystemExit("Could not locate minSdkVersion in android/variables.gradle")
    variables.write_text(content)


# Register Health Connect onboarding and permission-rationale entry points.
manifest = pathlib.Path("android/app/src/main/AndroidManifest.xml")
xml = manifest.read_text()
if "android.health.connect.action.SHOW_ONBOARDING" not in xml:
    app_tag = xml.find("<application")
    app_end = xml.find(">", app_tag)
    aliases = """
        <activity-alias
            android:name=".HealthConnectLegacyOnboarding"
            android:targetActivity=".MainActivity"
            android:exported="true"
            android:permission="com.google.android.apps.healthdata.permission.START_ONBOARDING">
            <intent-filter>
                <action android:name="androidx.health.ACTION_SHOW_ONBOARDING" />
            </intent-filter>
        </activity-alias>
        <activity-alias
            android:name=".HealthConnectOnboarding"
            android:targetActivity=".MainActivity"
            android:exported="true"
            android:permission="android.permission.health.START_ONBOARDING">
            <intent-filter>
                <action android:name="android.health.connect.action.SHOW_ONBOARDING" />
            </intent-filter>
        </activity-alias>
        <activity-alias
            android:name=".HealthConnectPermissionRationale"
            android:targetActivity=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE" />
            </intent-filter>
        </activity-alias>
        <activity-alias
            android:name=".HealthConnectPermissionUsage"
            android:targetActivity=".MainActivity"
            android:exported="true"
            android:permission="android.permission.START_VIEW_PERMISSION_USAGE">
            <intent-filter>
                <action android:name="android.intent.action.VIEW_PERMISSION_USAGE" />
                <category android:name="android.intent.category.HEALTH_PERMISSIONS" />
            </intent-filter>
        </activity-alias>
"""
    if app_tag < 0 or app_end < 0:
        raise SystemExit("Could not locate application tag in AndroidManifest.xml")
    xml = xml[:app_end+1] + aliases + xml[app_end+1:]
    manifest.write_text(xml)

# Apply the same orange heart pulse mark to the native Android launcher icon.
res = pathlib.Path("android/app/src/main/res")
adaptive = res / "mipmap-anydpi-v26"
adaptive.mkdir(parents=True, exist_ok=True)
(adaptive / "ic_launcher.xml").write_text("""<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
""")
(adaptive / "ic_launcher_round.xml").write_text("""<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
""")
(adaptive / "ic_launcher_foreground.xml").write_text("""<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp"
    android:viewportWidth="128" android:viewportHeight="128">
    <path android:fillColor="#FFFF861F" android:pathData="M64,111 L18.5,68.5 C-8,43 9,10 38,12 C50,12.8 58,20.3 64,30 C70,20.3 78,12.8 90,12 C119,10 136,43 109.5,68.5 Z" />
    <path android:fillColor="#00000000" android:strokeColor="#FF000000" android:strokeWidth="8" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M18,65 L43,65 L53,45 L67,84 L80,55 L89,65 L110,65" />
</vector>
""")
colors = res / "values" / "ic_launcher_background.xml"
colors.parent.mkdir(parents=True, exist_ok=True)
colors.write_text("""<resources><color name="ic_launcher_background">#000000</color></resources>""")

print("Health Connect permissions, Android minSdkVersion 26 and orange launcher icon configured")
