-- Update passwords to hashed versions
USE keyhub;

-- Update admin user password (123456 -> hashed)
UPDATE users SET password = '$2a$12$qjeY2LzwvYHJyH6I9Ejw6.qlU5iS3LlQMrssAX8FMjLR6vM7CZVp.' WHERE username = 'admin';

-- Update trucnguyen user password (123456 -> hashed)
UPDATE users SET password = '$2a$12$qjeY2LzwvYHJyH6I9Ejw6.qlU5iS3LlQMrssAX8FMjLR6vM7CZVp.' WHERE username = 'trucnguyen';

-- Verify the updates
SELECT id, username, email, full_name, LEFT(password, 20) as password_preview FROM users;
