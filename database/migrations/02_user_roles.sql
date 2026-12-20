-- Feature 2 (Ahmed): user roles
-- Every user gets a role. Normal accounts are 'user'.
-- The token carries the role so the server knows who may do what
-- (the admin dashboard, Feature 10, uses role = 'admin').
--
--   mysql -u root -p travelgo < database/migrations/02_user_roles.sql

ALTER TABLE users
    ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'user';
