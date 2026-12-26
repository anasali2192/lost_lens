CREATE TABLE IF NOT EXISTS ll_users (
 id text PRIMARY KEY, org text NOT NULL, name text NOT NULL, email text NOT NULL,
 digest text NOT NULL, role text NOT NULL CHECK(role IN ('Student','Staff','Admin')),
 verification text NOT NULL CHECK(verification IN ('Pending','Verified','Rejected')),
 active integer NOT NULL DEFAULT 1 CHECK(active IN (0,1)), UNIQUE(org,email), UNIQUE(org,id)
);
CREATE TABLE IF NOT EXISTS ll_posts (
 id text PRIMARY KEY, org text NOT NULL, author text NOT NULL,
 kind text NOT NULL CHECK(kind IN ('Lost','Found')), building text NOT NULL,
 room text NOT NULL, day text NOT NULL, approx text, category text NOT NULL,
 description text NOT NULL, photo text, created bigint NOT NULL,
 status text NOT NULL CHECK(status IN ('Open','Reserved','Closed','Deleted')),
 FOREIGN KEY(org,author) REFERENCES ll_users(org,id), UNIQUE(org,id)
);
CREATE TABLE IF NOT EXISTS ll_claims (
 id text PRIMARY KEY, org text NOT NULL, post text NOT NULL, claimant text NOT NULL,
 proof text NOT NULL, message text NOT NULL, created bigint NOT NULL, flag text NOT NULL,
 status text NOT NULL CHECK(status IN ('Pending','Approved','Rejected','Collected')),
 FOREIGN KEY(org,post) REFERENCES ll_posts(org,id), FOREIGN KEY(org,claimant) REFERENCES ll_users(org,id)
);
CREATE UNIQUE INDEX IF NOT EXISTS ll_active_claim ON ll_claims(org,post,claimant) WHERE status IN ('Pending','Approved');
CREATE UNIQUE INDEX IF NOT EXISTS ll_winner ON ll_claims(org,post) WHERE status IN ('Approved','Collected');
CREATE INDEX IF NOT EXISTS ll_feed ON ll_posts(org,kind,status,created);
CREATE INDEX IF NOT EXISTS ll_history ON ll_claims(org,claimant,created);
CREATE INDEX IF NOT EXISTS ll_author ON ll_posts(org,author);
