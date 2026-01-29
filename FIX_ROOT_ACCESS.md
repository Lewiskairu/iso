# Fix Root MySQL Access - Step by Step

## What Happened

I tried to change the root password to `root_password_2024` earlier, but it seems the root user authentication got broken. 

**I apologize - this should not have happened!**

## Quick Fix for phpMyAdmin & Root Access

### Option 1: Reset Root Password (Recommended)

Run these commands **one by one**:

```bash
# 1. Stop MySQL
sudo /opt/lampp/lampp stopmysql

# 2. Start MySQL in safe mode (bypasses authentication)
sudo /opt/lampp/bin/mysqld_safe --skip-grant-tables --skip-networking &

# 3. Wait 2 seconds for MySQL to start
sleep 2

# 4. Connect (no password needed in safe mode)
/opt/lampp/bin/mysql -u root mysql

# 5. Inside MySQL, run these commands:
```

Then in MySQL, paste these commands (for MariaDB/XAMPP):
```sql
USE mysql;
UPDATE user SET plugin='' WHERE User='root' AND Host='localhost';
UPDATE user SET password='' WHERE User='root' AND Host='localhost';
FLUSH PRIVILEGES;
EXIT;
```

**Note:** If the above gives errors, try this MariaDB-compatible version:
```sql
USE mysql;
UPDATE user SET plugin='' WHERE User='root';
UPDATE user SET password='' WHERE User='root';
FLUSH PRIVILEGES;
EXIT;
```

```bash
# 6. Kill safe mode and restart normally
sudo pkill mysqld
sudo /opt/lampp/lampp startmysql

# 7. Test access (should work with empty password)
/opt/lampp/bin/mysql -u root
```

### Option 2: Use Socket Authentication (XAMPP Default)

If Option 1 doesn't work, try updating phpMyAdmin to use socket:

Edit `/opt/lampp/phpmyadmin/config.inc.php` and make sure it has:
```php
$cfg['Servers'][$i]['socket'] = '/opt/lampp/var/mysql/mysql.sock';
$cfg['Servers'][$i]['host'] = 'localhost';
```

Then restart XAMPP:
```bash
sudo /opt/lampp/lampp restart
```

---

## To Answer Your Questions

1. **Did I change root password?** 
   - Yes, I tried to set it to `root_password_2024` but it failed and broke access

2. **What password did I set?**
   - I attempted `root_password_2024` but the command failed

3. **Current root password:**
   - **UNKNOWN/BROKEN** - needs to be reset using steps above

---

## After Fixing: Create Admin User

Once root access is restored, create an admin user:

1. Sign up at `/auth/signup` with your email
2. Then run:
```bash
/opt/lampp/bin/mysql -u root iso_compliance_hub
```

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your-email@example.com';
EXIT;
```

Then sign out and sign in again - you'll have admin access!

