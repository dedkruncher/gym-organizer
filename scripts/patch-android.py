import pathlib
import re
p = pathlib.Path("android/app/src/main/AndroidManifest.xml")
s = p.read_text()
permissions = """    <uses-permission android:name="android.permission.health.READ_STEPS" />
    <uses-permission android:name="android.permission.health.READ_HEART_RATE" />
    <uses-permission android:name="android.permission.health.READ_ACTIVE_CALORIES_BURNED" />
    <uses-permission android:name="android.permission.health.READ_WEIGHT" />
    <uses-permission android:name="android.permission.health.READ_RESTING_HEART_RATE" />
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

# Apply the same orange biceps mark to the native Android launcher icon.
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
    <path android:fillColor="#FFFF861F" android:pathData="M22,91c-5,-5 -5,-13 0,-18l15,-15c-2,-9 1,-19 8,-26l12,-12c5,-5 13,-5 18,0l7,7 11,2c8,2 13,9 11,17l-2,8 -9,9 -7,19c-4,11 -14,19 -26,20l-24,2c-5,0 -10,-4 -14,-13z" />
    <path android:fillColor="#FF080808" android:pathData="M49,58c4,-7 13,-12 22,-12 6,0 12,3 16,7l-7,8c-5,-4 -11,-4 -16,0l-7,7c-3,3 -8,3 -11,0 -3,-3 -2,-7 3,-10z" />
    <path android:fillColor="#FFFFB16E" android:pathData="M81,22l8,-8 10,2 7,9 -4,9 -11,-3z M27,88l14,-14 8,8 -14,15z" />
</vector>
""")
colors = res / "values" / "ic_launcher_background.xml"
colors.parent.mkdir(parents=True, exist_ok=True)
colors.write_text("""<resources><color name="ic_launcher_background">#080808</color></resources>""")

print("Health Connect permissions, Android minSdkVersion 26 and orange launcher icon configured")
