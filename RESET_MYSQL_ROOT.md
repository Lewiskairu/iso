# Reset MySQL Root Access for XAMPP

## The Issue

Root MySQL access appears to be broken. Here's how to fix it in XAMPP.

## Solution: Reset MySQL Root Password in XAMPP

### Step 1: Stop MySQL

```bash
sudo /opt/lampp/lampp stopmysql
```

### Step 2: Start MySQL in Safe Mode (Skip Grant Tables)

This allows you to reset the password:

```bash
sudo /opt/lampp/bin/mysqld_safe --skip-grant-tables --skip-networking &
```

### Step 3: Connect to MySQL (No Password Needed in Safe Mode)

```bash
/opt/lampp/bin/mysql -u root
```

### Step 4: Reset Root Password

Once connected, run these commands:

```sql
USE mysql;
UPDATE user SET authentication_string='' WHERE User='root';
UPDATE user SET plugin='' WHERE User='root';
FLUSH PRIVILEGES;
EXIT;
```

### Step 5: Restart MySQL Normally

```bash
# Kill the safe mode process
sudo pkill mysqld

# Start MySQL normally
sudo /opt/lampp/lampp startmysql
```

### Step 6: Test Access

```bash
/opt/lampp/bin/mysql -u root
```

Should work without password now!

---

## Alternative: Use XAMPP's Built-in Reset Script

XAMPP might have a reset script. Check:

```bash
ls /opt/lampp/bin/mysql_reset*
```

Or check XAMPP documentation for reset procedures.

---

## For phpMyAdmin

After resetting root access, phpMyAdmin should work with:
- Username: `root`
- Password: (leave blank/empty)

Or update phpMyAdmin config to use socket authentication (which is what XAMPP normally uses).


