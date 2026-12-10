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
    content, count = re.subn(r"minSdkVersion\\s*=\\s*\\d+", "minSdkVersion = 26", content, count=1)
    if count == 0:
        raise SystemExit("Could not locate minSdkVersion in android/variables.gradle")
    variables.write_text(content)
print("Health Connect manifest permissions and Android minSdkVersion 26 configured")
