-- PostgreSQL only. Use a trusted server connection. No direct browser table access.
ALTER TABLE ll_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE ll_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ll_claims ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ll_users, ll_posts, ll_claims FROM anon, authenticated;