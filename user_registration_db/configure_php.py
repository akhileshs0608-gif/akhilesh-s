import os
import shutil
import subprocess

php_dir = r"C:\Users\deepa\AppData\Local\Microsoft\WinGet\Packages\PHP.PHP.8.3_Microsoft.Winget.Source_8wekyb3d8bbwe"
src = os.path.join(php_dir, "php.ini-development")
dst = os.path.join(php_dir, "php.ini")

if not os.path.exists(dst):
    shutil.copyfile(src, dst)

with open(dst, "r", encoding="utf-8") as f:
    text = f.read()

# Enable extension_dir and extensions
text = text.replace(';extension_dir = "ext"', 'extension_dir = "ext"')
text = text.replace(';extension=pdo_mysql', 'extension=pdo_mysql')
text = text.replace(';extension=mysqli', 'extension=mysqli')

with open(dst, "w", encoding="utf-8") as f:
    f.write(text)

print("php.ini updated!")

# Verify
php_exe = os.path.join(php_dir, "php.exe")
result = subprocess.run([php_exe, "-m"], capture_output=True, text=True)
if "pdo_mysql" in result.stdout:
    print("SUCCESS: pdo_mysql is enabled!")
else:
    print("pdo_mysql not found in modules, stdout:", result.stdout)
