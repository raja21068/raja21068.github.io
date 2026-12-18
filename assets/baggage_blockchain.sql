-- Baggage tracking on a shared blockchain: example database for teaching.
-- All names, codes and values are fictional sample data. Runs in SQLite:
--   sqlite3 baggage.db < baggage_blockchain.sql
PRAGMA foreign_keys = ON;

-- Who takes part. Each organisation signs its own data with its own key.
CREATE TABLE organization (
  org_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  org_type TEXT NOT NULL,          -- airport_operator | airline | ground_handler
  public_key TEXT NOT NULL
);
CREATE TABLE airport (
  airport_id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  org_id INTEGER NOT NULL REFERENCES organization(org_id)
);
-- A place where a bag is read: check-in, sorting, loading, transfer, carousel.
CREATE TABLE node (
  node_id INTEGER PRIMARY KEY,
  airport_id INTEGER NOT NULL REFERENCES airport(airport_id),
  node_type TEXT NOT NULL,
  location TEXT NOT NULL
);
CREATE TABLE flight (
  flight_id INTEGER PRIMARY KEY,
  airline_org INTEGER NOT NULL REFERENCES organization(org_id),
  flight_no TEXT NOT NULL,
  from_airport INTEGER NOT NULL REFERENCES airport(airport_id),
  to_airport INTEGER NOT NULL REFERENCES airport(airport_id),
  sched_dep TEXT NOT NULL
);
-- Passenger data is stored only as a hash.
CREATE TABLE bag (
  bag_id INTEGER PRIMARY KEY,
  tag_uid TEXT NOT NULL UNIQUE,    -- RFID tag id
  barcode TEXT NOT NULL,           -- the printed code on the same tag
  pnr_hash TEXT NOT NULL,
  weight_kg REAL,
  first_flight INTEGER NOT NULL REFERENCES flight(flight_id),
  dest_airport INTEGER NOT NULL REFERENCES airport(airport_id),
  status TEXT NOT NULL
);

-- The shared ledger.
CREATE TABLE block (
  block_no INTEGER PRIMARY KEY,
  prev_hash TEXT NOT NULL,
  merkle_root TEXT NOT NULL,
  ts TEXT NOT NULL,
  proposer_org INTEGER NOT NULL REFERENCES organization(org_id)
);
CREATE TABLE tx (
  tx_id INTEGER PRIMARY KEY,
  block_no INTEGER NOT NULL REFERENCES block(block_no),
  signer_org INTEGER NOT NULL REFERENCES organization(org_id),
  payload_hash TEXT NOT NULL,
  signature TEXT NOT NULL,
  ts TEXT NOT NULL
);

-- Every scan of a bag, tied to the transaction that proves it.
CREATE TABLE bag_event (
  event_id INTEGER PRIMARY KEY,
  bag_id INTEGER NOT NULL REFERENCES bag(bag_id),
  node_id INTEGER NOT NULL REFERENCES node(node_id),
  event_type TEXT NOT NULL,        -- CHECKIN SORT LOAD TRANSFER UNLOAD DELIVER
  read_time TEXT NOT NULL,
  image_hash TEXT,
  tx_id INTEGER NOT NULL REFERENCES tx(tx_id)
);
-- Every record gets a readable name, so any organisation can look it up.
CREATE TABLE data_name (
  name TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES bag_event(event_id),
  tx_id INTEGER NOT NULL REFERENCES tx(tx_id)
);
-- Who may read a bag's data, and until when.
CREATE TABLE access_grant (
  grant_id INTEGER PRIMARY KEY,
  bag_id INTEGER NOT NULL REFERENCES bag(bag_id),
  grantee_org INTEGER NOT NULL REFERENCES organization(org_id),
  scope TEXT NOT NULL,
  valid_until TEXT NOT NULL,
  tx_id INTEGER NOT NULL REFERENCES tx(tx_id)
);
-- Every read is recorded too, so nobody can deny having looked.
CREATE TABLE access_log (
  log_id INTEGER PRIMARY KEY,
  org_id INTEGER NOT NULL REFERENCES organization(org_id),
  bag_id INTEGER NOT NULL REFERENCES bag(bag_id),
  action TEXT NOT NULL,
  ts TEXT NOT NULL,
  tx_id INTEGER NOT NULL REFERENCES tx(tx_id)
);
-- Design idea: each airport keeps its own short chain for a bag. When the bag
-- transfers, the chains are merged under one parent (like union-find).
CREATE TABLE trace_chain (
  chain_id INTEGER PRIMARY KEY,
  bag_id INTEGER NOT NULL REFERENCES bag(bag_id),
  parent_chain INTEGER REFERENCES trace_chain(chain_id),
  airport_id INTEGER NOT NULL REFERENCES airport(airport_id),
  first_block INTEGER NOT NULL REFERENCES block(block_no)
);

-- ---------- sample data (fictional) ----------
INSERT INTO organization VALUES
 (1,'Airport A Operator','airport_operator','pk_a1f3'),
 (2,'Airport B Operator','airport_operator','pk_b27c'),
 (3,'Airport C Operator','airport_operator','pk_c9e1'),
 (4,'AirX','airline','pk_x44d'),
 (5,'GroundCo','ground_handler','pk_g08a');
INSERT INTO airport VALUES (1,'APA','Airport A',1),(2,'APB','Airport B',2),(3,'APC','Airport C',3);
INSERT INTO node VALUES
 (1,1,'check_in','Desk 12'),(2,1,'sorting','Sorter 2'),(3,1,'loading','Gate 7 ramp'),
 (4,2,'transfer','Transfer belt 1'),(5,2,'loading','Gate 3 ramp'),
 (6,3,'unloading','Stand 5'),(7,3,'carousel','Carousel 4');
INSERT INTO flight VALUES
 (1,4,'AX101',1,2,'2025-03-10 08:00'),
 (2,4,'AX202',2,3,'2025-03-10 11:30');
INSERT INTO bag VALUES
 (1,'E2801160600002','0731234567','h_9d2c',18.4,1,3,'delivered'),
 (2,'E2801160600003','0731234568','h_4b7e',22.1,1,2,'in_transit');
INSERT INTO block VALUES
 (1,'0000','m_a1','2025-03-10 06:42',1),
 (2,'h_b1','m_a2','2025-03-10 07:10',1),
 (3,'h_b2','m_a3','2025-03-10 09:55',2),
 (4,'h_b3','m_a4','2025-03-10 13:05',3);
INSERT INTO tx VALUES
 (1,1,1,'p_01','s_01','2025-03-10 06:41'),
 (2,1,5,'p_02','s_02','2025-03-10 06:41'),
 (3,2,5,'p_03','s_03','2025-03-10 07:08'),
 (4,2,1,'p_04','s_04','2025-03-10 07:09'),
 (5,3,2,'p_05','s_05','2025-03-10 09:52'),
 (6,3,2,'p_06','s_06','2025-03-10 09:54'),
 (7,4,3,'p_07','s_07','2025-03-10 13:00'),
 (8,4,3,'p_08','s_08','2025-03-10 13:04');
INSERT INTO bag_event VALUES
 (1,1,1,'CHECKIN','2025-03-10 06:41','img_7f21',1),
 (2,1,2,'SORT','2025-03-10 06:55',NULL,2),
 (3,1,3,'LOAD','2025-03-10 07:08',NULL,3),
 (4,1,4,'TRANSFER','2025-03-10 09:52','img_8a03',5),
 (5,1,5,'LOAD','2025-03-10 09:54',NULL,6),
 (6,1,6,'UNLOAD','2025-03-10 13:00',NULL,7),
 (7,1,7,'DELIVER','2025-03-10 13:04','img_b5e9',8),
 (8,2,1,'CHECKIN','2025-03-10 06:42',NULL,1);
INSERT INTO data_name VALUES
 ('/airline/AX/bag/0001/event/1',1,1),
 ('/airline/AX/bag/0001/event/4',4,5),
 ('/airline/AX/bag/0001/event/7',7,8),
 ('/airline/AX/bag/0002/event/1',8,1);
INSERT INTO access_grant VALUES
 (1,1,2,'read_events','2025-03-11 00:00',4),
 (2,1,3,'read_events','2025-03-11 00:00',4);
INSERT INTO access_log VALUES
 (1,2,1,'read','2025-03-10 09:50',5),
 (2,3,1,'read','2025-03-10 12:58',7);
INSERT INTO trace_chain VALUES
 (1,1,NULL,1,1),(2,1,1,2,3),(3,1,1,3,4);
