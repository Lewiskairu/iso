# Admin Access - Quick Guide

## ✅ Your Account Has Been Updated!

Your user account (`lewis@gmail.com`) has been updated to ADMIN role.

## Next Steps:

1. **Sign out** of your current session (if you're logged in)

2. **Sign in again** at: http://localhost:3000/auth/signin

3. **Access the admin dashboard** at: http://localhost:3000/admin

## Admin Features Available:

- **Dashboard**: `/admin` - Overview and quick actions
- **ISO Standards**: `/admin/standards` - Manage ISO standards and clauses
- **Users**: `/admin/users` - Manage user accounts and roles
- **Products**: `/admin/products` - Manage marketplace products
- **Leads**: `/admin/leads` - View certification request leads
- **Analytics**: `/admin/analytics` - View system analytics

## Important Notes:

- **Sign out and sign in again** is required for the role change to take effect (this refreshes your session token)
- The middleware protects admin routes - only ADMIN role users can access `/admin/*` paths
- If you need to change another user to admin, see `CREATE_ADMIN_POSTGRESQL.md`

---

**Ready to go!** Sign out, sign in, and navigate to `/admin` 🎉

