-- Optional practice data: run AFTER schema.sql in the application's database/schema.
-- These are fictional application logins, not PostgreSQL or master credentials.
-- Customer logins: sample.ava and sample.noah both use SampleBank2026!
-- Employee login: sample.employee uses PostmanStaff123!
-- Demo passwords are stored below only as salted Argon2id hashes.
-- Existing PBKDF2 sample passwords require recreation or a reset before use.
-- Re-running preserves existing sample logins, accounts, passwords, and balances.
BEGIN;
SET LOCAL lock_timeout = '10s';
LOCK TABLE bank_users, bank_accounts, bank_account_owners IN SHARE ROW EXCLUSIVE MODE;

DO $seed$
DECLARE
    sample_user_id BIGINT;
BEGIN
    -- Refuse a username collision rather than modifying an unrelated customer.
    IF EXISTS (
        SELECT 1 FROM bank_users u
        JOIN (VALUES
            ('sample.ava', 'Ava', 'Morgan', 'ava.sample@example.com', 'CUSTOMER'),
            ('sample.noah', 'Noah', 'Reed', 'noah.sample@example.com', 'CUSTOMER'),
            ('sample.employee', 'Demo', 'Employee', 'sample.employee@example.com', 'EMPLOYEE')
        ) AS expected(username, first_name, last_name, email, role) ON expected.username = u.username
        WHERE u.role <> expected.role OR u.first_name <> expected.first_name
           OR u.last_name <> expected.last_name OR u.email <> expected.email
    ) THEN
        RAISE EXCEPTION 'Sample username collision: no sample data was changed.';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM bank_users WHERE username = 'sample.ava') THEN
        INSERT INTO bank_users (username, password_hash, first_name, last_name, email, role)
        VALUES ('sample.ava',
            '$argon2id$v=19$m=19456,t=2,p=1$gznG/TZ3p8elt2CN8M8D0w$AsBoCCaM3TYpVkfqvpIqKTVcJkB6onNF+Bb2P02wBbo',
            'Ava', 'Morgan', 'ava.sample@example.com', 'CUSTOMER')
        RETURNING id INTO sample_user_id;

        WITH created_accounts AS (
            INSERT INTO bank_accounts (user_id, balance, status)
            VALUES (sample_user_id, 1250.00, 'APPROVED'), (sample_user_id, 0.00, 'PENDING')
            RETURNING id
        )
        INSERT INTO bank_account_owners (account_id, user_id)
        SELECT id, sample_user_id FROM created_accounts;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM bank_users WHERE username = 'sample.noah') THEN
        INSERT INTO bank_users (username, password_hash, first_name, last_name, email, role)
        VALUES ('sample.noah',
            '$argon2id$v=19$m=19456,t=2,p=1$qvGGeA8Y+4sLaRfRjeUKUg$rlCfIuQxElE0B6IgUwTcrfgipOdcrZ3vmBGsWBz/4G4',
            'Noah', 'Reed', 'noah.sample@example.com', 'CUSTOMER')
        RETURNING id INTO sample_user_id;

        WITH created_accounts AS (
            INSERT INTO bank_accounts (user_id, balance, status)
            VALUES (sample_user_id, 500.00, 'APPROVED'), (sample_user_id, 0.00, 'DENIED')
            RETURNING id
        )
        INSERT INTO bank_account_owners (account_id, user_id)
        SELECT id, sample_user_id FROM created_accounts;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM bank_users WHERE username = 'sample.employee') THEN
        INSERT INTO bank_users (username, password_hash, first_name, last_name, email, role)
        VALUES ('sample.employee',
            '$argon2id$v=19$m=19456,t=2,p=1$aamAxoE2rP2F4UzsXOlBsQ$/oofGsrJX+ieuUeuZ7BxfxveR3p0T7NqGmwWp219HY0',
            'Demo', 'Employee', 'sample.employee@example.com', 'EMPLOYEE');
    END IF;

    RAISE NOTICE 'Sample customers and employee ready: sample.ava, sample.noah, and sample.employee. Existing sample balances preserved.';
END;
$seed$;
COMMIT;

-- Show generated IDs; do not assume that IDs start at 1.
SELECT u.username, a.id AS account_id, a.status, a.balance
FROM bank_users u JOIN bank_accounts a ON a.user_id = u.id
WHERE u.username IN ('sample.ava', 'sample.noah')
ORDER BY u.username, a.id;
