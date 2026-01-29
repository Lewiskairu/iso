# How to Create an Admin User (PostgreSQL)

## Method 1: Update Existing User to Admin (Easiest)

### Step 1: Create a Regular Account

1. Go to your application: http://localhost:3000
2. Click "Sign Up" or go to: http://localhost:3000/auth/signup
3. Create an account with your email and password
4. **Note your email address** - you'll need it in the next step

### Step 2: Update Role to ADMIN in PostgreSQL

Connect to PostgreSQL and update your user's role:

```bash
sudo -u postgres psql -d iso_compliance_hub
```

Then run this SQL command (replace `your-email@example.com` with your actual email):

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your-email@example.com';
\q
```

### Step 3: Sign Out and Sign In Again

1. Sign out of your account in the browser
2. Sign in again at: http://localhost:3000/auth/signin
3. You should now have admin access!
4. Go to: http://localhost:3000/admin

---

## Method 2: Create Admin User Directly in Database

If you want to create an admin user directly in the database:

### Step 1: Hash a Password

Generate a bcrypt hash for your password:

```bash
cd /opt/lampp/htdocs/iso
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('your-password-here', 12).then(hash => console.log('Hashed password:', hash));"
```

Copy the hashed password output.

### Step 2: Insert Admin User

Connect to PostgreSQL:

```bash
sudo -u postgres psql -d iso_compliance_hub
```

Then insert the admin user (replace values):

```sql
INSERT INTO users (id, email, password, name, role, "createdAt", "updatedAt")
VALUES (
  gen_random_uuid()::text,
  'admin@example.com',
  'paste-hashed-password-here',
  'Admin User',
  'ADMIN',
  NOW(),
  NOW()
);
\q
```

### Step 3: Sign In

1. Go to: http://localhost:3000/auth/signin
2. Sign in with the email and password you just created
3. You'll have admin access automatically
4. Go to: http://localhost:3000/admin

---

## Accessing the Admin Section

Once you have an ADMIN role account:

1. **Sign in** at: http://localhost:3000/auth/signin
2. **Go to admin dashboard**: http://localhost:3000/admin

The admin section includes:
- **ISO Standards Management** (`/admin/standards`)
- **User Management** (`/admin/users`)
- **Products Management** (`/admin/products`)
- **Leads Management** (`/admin/leads`)
- **Analytics** (`/admin/analytics`)

---

## Quick One-Liner Command

To quickly update an existing user to admin (replace the email):

```bash
sudo -u postgres psql -d iso_compliance_hub -c "UPDATE users SET role = 'ADMIN' WHERE email = 'your-email@example.com';"
```

---

## Verify Admin Status

Check if a user is an admin:

```bash
sudo -u postgres psql -d iso_compliance_hub -c "SELECT email, role FROM users WHERE role = 'ADMIN';"
```

