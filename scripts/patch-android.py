import pathlib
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
print("Health Connect manifest permissions configured")
