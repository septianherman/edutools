
CREATE TABLE short_links (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  original_url TEXT NOT NULL,
  short_code TEXT NOT NULL UNIQUE,
  title TEXT,
  description TEXT,
  click_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT 1,
  expires_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_short_links_user_id ON short_links(user_id);
CREATE INDEX idx_short_links_short_code ON short_links(short_code);
CREATE INDEX idx_short_links_created_at ON short_links(created_at);

CREATE TABLE short_link_clicks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  short_link_id INTEGER NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  referer TEXT,
  country TEXT,
  clicked_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_short_link_clicks_short_link_id ON short_link_clicks(short_link_id);
CREATE INDEX idx_short_link_clicks_clicked_at ON short_link_clicks(clicked_at);
