-- Users table (customers, associates, admins)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL, -- bcrypt
    username VARCHAR(100),
    role VARCHAR(20) NOT NULL DEFAULT 'customer', -- 'customer', 'associate', 'admin'
    trust_score INTEGER DEFAULT 50 CHECK (trust_score >= 0 AND trust_score <= 100),
    total_points INTEGER DEFAULT 0,
    accurate_reports INTEGER DEFAULT 0,
    rejected_reports INTEGER DEFAULT 0,
    last_report_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_trust_score ON users(trust_score);

-- Stores table
CREATE TABLE stores (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    timezone VARCHAR(50) DEFAULT 'America/New_York',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Items catalog (master product list)
CREATE TABLE items (
    id SERIAL PRIMARY KEY,
    barcode VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    brand VARCHAR(100),
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_items_barcode ON items(barcode);
CREATE INDEX idx_items_name ON items(name);
CREATE INDEX idx_items_category ON items(category);

-- Store-level inventory (on-hand counts + confidence)
CREATE TABLE store_items (
    id SERIAL PRIMARY KEY,
    store_id INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    item_id INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    on_hand INTEGER DEFAULT 0,
    confidence INTEGER DEFAULT 50 CHECK (confidence >= 0 AND confidence <= 100),
    last_audit_at TIMESTAMP,
    last_customer_report_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(store_id, item_id)
);

CREATE INDEX idx_store_items_store ON store_items(store_id);
CREATE INDEX idx_store_items_item ON store_items(item_id);
CREATE INDEX idx_store_items_confidence ON store_items(confidence);
CREATE INDEX idx_store_items_on_hand ON store_items(on_hand) WHERE on_hand = 0; -- For out-of-stock queries

-- Shelf locations (optional for MVP, can be added later)
CREATE TABLE shelf_locations (
    id SERIAL PRIMARY KEY,
    store_id INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    aisle VARCHAR(50),
    section VARCHAR(50),
    shelf_level VARCHAR(20), -- 'top', 'middle', 'bottom'
    item_id INTEGER REFERENCES items(id) ON DELETE SET NULL, -- Expected item at this location
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(store_id, aisle, section, shelf_level)
);

CREATE INDEX idx_shelf_locations_store ON shelf_locations(store_id);
CREATE INDEX idx_shelf_locations_item ON shelf_locations(item_id);

-- Discrepancy reports (customer submissions)
CREATE TABLE discrepancy_reports (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    store_id INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    item_id INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    issue_type VARCHAR(50) NOT NULL, -- 'empty_shelf', 'wrong_item', 'wrong_location', 'unknown_item'
    location_id INTEGER REFERENCES shelf_locations(id) ON DELETE SET NULL,
    location_text TEXT, -- Free-form location if location_id not available
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'verified', 'rejected', 'needs_photo'
    priority INTEGER DEFAULT 50, -- Calculated: age + trust_score + item_velocity
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    verified_at TIMESTAMP,
    verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_reports_user ON discrepancy_reports(user_id);
CREATE INDEX idx_reports_store ON discrepancy_reports(store_id);
CREATE INDEX idx_reports_item ON discrepancy_reports(item_id);
CREATE INDEX idx_reports_status ON discrepancy_reports(status);
CREATE INDEX idx_reports_priority ON discrepancy_reports(priority DESC, created_at ASC) WHERE status = 'pending';
CREATE INDEX idx_reports_created ON discrepancy_reports(created_at DESC);

-- Report photos (separate table for multiple photos per report)
CREATE TABLE report_photos (
    id SERIAL PRIMARY KEY,
    report_id INTEGER NOT NULL REFERENCES discrepancy_reports(id) ON DELETE CASCADE,
    photo_url TEXT NOT NULL,
    storage_key VARCHAR(255), -- S3 key or Cloudinary public_id
    file_size INTEGER, -- bytes
    width INTEGER,
    height INTEGER,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_photos_report ON report_photos(report_id);

-- Verifications (associate actions)
CREATE TABLE verifications (
    id SERIAL PRIMARY KEY,
    report_id INTEGER NOT NULL UNIQUE REFERENCES discrepancy_reports(id) ON DELETE CASCADE,
    verified_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    decision VARCHAR(20) NOT NULL, -- 'approved', 'rejected', 'corrected'
    reason TEXT,
    corrected_location_id INTEGER REFERENCES shelf_locations(id) ON DELETE SET NULL,
    corrected_on_hand INTEGER, -- What associate found
    notes TEXT,
    verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_verifications_report ON verifications(report_id);
CREATE INDEX idx_verifications_associate ON verifications(verified_by);
CREATE INDEX idx_verifications_decision ON verifications(decision);

-- Rewards ledger (auditable transaction log)
CREATE TABLE rewards_ledger (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    report_id INTEGER NOT NULL REFERENCES discrepancy_reports(id) ON DELETE CASCADE,
    points INTEGER NOT NULL,
    reason VARCHAR(100) DEFAULT 'verified_report',
    trust_score_at_time INTEGER, -- Snapshot for audit
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_rewards_user ON rewards_ledger(user_id);
CREATE INDEX idx_rewards_report ON rewards_ledger(report_id);
CREATE INDEX idx_rewards_created ON rewards_ledger(created_at DESC);

-- Inventory audit log (tracks all on-hand changes)
CREATE TABLE inventory_audit_log (
    id SERIAL PRIMARY KEY,
    store_id INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    item_id INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    report_id INTEGER REFERENCES discrepancy_reports(id) ON DELETE SET NULL,
    old_on_hand INTEGER,
    new_on_hand INTEGER,
    old_confidence INTEGER,
    new_confidence INTEGER,
    changed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    change_reason VARCHAR(100), -- 'customer_report', 'associate_verification', 'manual_adjustment'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_store_item ON inventory_audit_log(store_id, item_id);
CREATE INDEX idx_audit_created ON inventory_audit_log(created_at DESC);
CREATE INDEX idx_audit_report ON inventory_audit_log(report_id);


