-- user_idには、移行しなかったFirebaseの利用者のIDも残るため、外部キーにしない。
CREATE TABLE timelines (
  id TEXT NOT NULL PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  version TEXT NOT NULL CHECK (version IN ('v1', 'v2')),
  created_at TEXT NOT NULL
);
CREATE INDEX timelines_created_at_idx ON timelines (created_at DESC, id);
CREATE INDEX timelines_user_id_idx ON timelines (user_id, created_at DESC, id);
