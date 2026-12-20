# Database migrations

Each feature that changes the database adds **one numbered file** here.
The number is the feature number, so files never clash between members.

| File | Feature | Owner |
|---|---|---|
| `02_user_roles.sql` | 2 - JWT authentication | Ahmed |
| `04_booking_history.sql` | 4 - Cancellation with booking history | Omar |
| `09_wishlist.sql` | 9 - Wishlist | Omar |

## How to run

Back up first, then run every file you have not run yet, in number order:

```powershell
mysqldump -u root -p travelgo > travelgo_backup.sql
```

```powershell
mysql -u root -p travelgo < database/migrations/02_user_roles.sql
```

(In MySQL Workbench: File > Open SQL Script > Execute.)

Run each file **once**. Running it again stops at the first
"Duplicate column" or "Table already exists" error, and nothing is changed twice.

## Rules for new migrations

- Name: `<feature number>_<short_name>.sql`
- Only `ALTER TABLE ... ADD`, `CREATE TABLE`, `CREATE INDEX` and small `UPDATE`s.
- Never `DROP` a table or column that another feature uses.
- Add your file to the table above in the same pull request.
