# Alternative Solutions - Database Connection Issue

The MariaDB/XAMPP authentication is not working with Node.js mysql2 driver. Here are your options:

## Option 1: Check XAMPP MySQL Configuration

The issue might be with XAMPP's MySQL/MariaDB configuration. Check:
- Is MySQL running? `/opt/lampp/lampp status`
- Is the socket file accessible?

## Option 2: Use a Different Database User Method

Try creating a user that definitely works:

```sql
/opt/lampp/bin/mysql -u root

CREATE USER 'app_user'@'%' IDENTIFIED BY 'password123';
GRANT ALL PRIVILEGES ON iso_compliance_hub.* TO 'app_user'@'%';
FLUSH PRIVILEGES;
EXIT;
```

Then update `.env`:
```
DB_USER=app_user
DB_PASSWORD=password123
```

## Option 3: Use SQLite for Development (Easiest)

For local development, SQLite is simpler - no authentication issues!

We can switch the database to SQLite temporarily just to get things working.

## Option 4: Check MariaDB Version

Your MariaDB might have authentication plugin issues. Check version:
```bash
/opt/lampp/bin/mysql -u root -e "SELECT VERSION();"
```

## Option 5: Reinstall/Reconfigure XAMPP MySQL

Sometimes XAMPP's MySQL needs to be reset. But this is more drastic.

---

**Which option would you like to try?** I recommend Option 3 (SQLite) for quick local development, or we can debug Option 2 further.


