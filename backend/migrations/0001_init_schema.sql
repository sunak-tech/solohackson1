-- Migration number: 0001 	 2025-09-07T03:11:17.062Z
-- migrations/<timestamp>_init_schema.sql

-- users テーブル
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, -- Better AuthのUser IDに対応
    email TEXT UNIQUE NOT NULL,
    email_verified BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- user_profiles テーブル
CREATE TABLE IF NOT EXISTS user_profiles (
    user_id TEXT PRIMARY KEY,
    nickname TEXT,
    faculty TEXT, -- 学部
    department TEXT, -- 学科
    hobbies TEXT, -- 趣味 (カンマ区切りなど)
    circles TEXT, -- 所属サークル (カンマ区切りなど)
    self_introduction TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- lectures テーブル
CREATE TABLE IF NOT EXISTS lectures (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    instructor TEXT,
    period TEXT, -- 例: 月1, 火3
    room TEXT,
    -- 他のシラバス情報など
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- timetable_entries テーブル
CREATE TABLE IF NOT EXISTS timetable_entries (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    lecture_id TEXT NOT NULL,
    -- 例: year, semesterなど、必要に応じて
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (lecture_id) REFERENCES lectures(id) ON DELETE CASCADE,
    UNIQUE (user_id, lecture_id) -- 同じ講義を重複登録できないように
);

-- reviews テーブル
CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    lecture_id TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (lecture_id) REFERENCES lectures(id) ON DELETE CASCADE,
    UNIQUE (user_id, lecture_id) -- ユーザーは同じ講義に一度しかレビューできない
);

-- friendships テーブル
CREATE TABLE IF NOT EXISTS friendships (
    id TEXT PRIMARY KEY,
    user1_id TEXT NOT NULL,
    user2_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending', -- pending, accepted, rejected
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user1_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (user2_id) REFERENCES users(id) ON DELETE CASCADE,
    CHECK (user1_id < user2_id), -- 重複防止のため、常にuser1_id < user2_id となるようにソートして保存
    UNIQUE (user1_id, user2_id)
);