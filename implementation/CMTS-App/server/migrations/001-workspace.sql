CREATE TABLE metadata (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL) STRICT;

CREATE TABLE companies (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
) STRICT;

CREATE TABLE users (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  email TEXT GENERATED ALWAYS AS (json_extract(payload, '$.email')) STORED NOT NULL COLLATE NOCASE UNIQUE,
  role TEXT GENERATED ALWAYS AS (json_extract(payload, '$.role')) STORED NOT NULL CHECK(role IN ('administrator','manager','head','member','viewer'))
) STRICT;

CREATE TABLE departments (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  companyId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.companyId'), '')) STORED NOT NULL,
  code TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.code'), '')) STORED NOT NULL,
  FOREIGN KEY(companyId) REFERENCES companies(id),
  UNIQUE(companyId,code COLLATE NOCASE),
  UNIQUE(id,companyId)
) STRICT;

CREATE TABLE projects (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  companyId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.companyId'), '')) STORED NOT NULL,
  managerId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.managerId'), '')) STORED NOT NULL,
  code TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.code'), '')) STORED NOT NULL,
  FOREIGN KEY(companyId) REFERENCES companies(id),
  FOREIGN KEY(managerId,companyId) REFERENCES company_users(userId,companyId),
  UNIQUE(companyId,code COLLATE NOCASE),
  UNIQUE(id,companyId)
) STRICT;

CREATE TABLE project_departments (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  companyId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.companyId'), '')) STORED NOT NULL,
  projectId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.projectId'), '')) STORED NOT NULL,
  departmentId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.departmentId'), '')) STORED NOT NULL,
  FOREIGN KEY(projectId,companyId) REFERENCES projects(id,companyId),
  FOREIGN KEY(departmentId,companyId) REFERENCES departments(id,companyId),
  UNIQUE(projectId,departmentId),
  UNIQUE(projectId,departmentId,companyId)
) STRICT;

CREATE TABLE company_users (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  companyId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.companyId'), '')) STORED NOT NULL,
  userId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.userId'), '')) STORED NOT NULL,
  FOREIGN KEY(companyId) REFERENCES companies(id),
  FOREIGN KEY(userId) REFERENCES users(id),
  UNIQUE(userId,companyId)
) STRICT;

CREATE TABLE project_users (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  companyId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.companyId'), '')) STORED NOT NULL,
  projectId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.projectId'), '')) STORED NOT NULL,
  userId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.userId'), '')) STORED NOT NULL,
  FOREIGN KEY(projectId,companyId) REFERENCES projects(id,companyId),
  FOREIGN KEY(userId,companyId) REFERENCES company_users(userId,companyId),
  UNIQUE(userId,projectId)
) STRICT;

CREATE TABLE memberships (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  companyId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.companyId'), '')) STORED NOT NULL,
  projectId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.projectId'), '')) STORED NOT NULL,
  departmentId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.departmentId'), '')) STORED NOT NULL,
  userId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.userId'), '')) STORED NOT NULL,
  FOREIGN KEY(projectId,departmentId,companyId) REFERENCES project_departments(projectId,departmentId,companyId),
  FOREIGN KEY(userId,companyId) REFERENCES company_users(userId,companyId),
  UNIQUE(userId,projectId,departmentId)
) STRICT;

CREATE TABLE access_grants (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  companyId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.companyId'), '')) STORED NOT NULL,
  projectId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.projectId'), '')) STORED NOT NULL,
  departmentId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.departmentId'), '')) STORED NOT NULL,
  userId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.userId'), '')) STORED NOT NULL,
  FOREIGN KEY(projectId,departmentId,companyId) REFERENCES project_departments(projectId,departmentId,companyId),
  FOREIGN KEY(userId,companyId) REFERENCES company_users(userId,companyId),
  UNIQUE(userId,projectId,departmentId)
) STRICT;

CREATE TABLE credentials (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(id) REFERENCES users(id)
) STRICT;

CREATE TABLE sessions (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  userId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.userId'), '')) STORED NOT NULL,
  expires INTEGER GENERATED ALWAYS AS (json_extract(payload, '$.expires')) STORED NOT NULL CHECK(expires > 0),
  FOREIGN KEY(userId) REFERENCES users(id)
) STRICT;

CREATE TABLE meetings (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  projectId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.projectId'), '')) STORED NOT NULL,
  departmentId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.departmentId'), '')) STORED NOT NULL,
  authorId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.authorId'), '')) STORED NOT NULL,
  parentId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.parentId'), '')) STORED,
  FOREIGN KEY(projectId,departmentId) REFERENCES project_departments(projectId,departmentId),
  FOREIGN KEY(authorId) REFERENCES users(id),
  FOREIGN KEY(parentId,projectId,departmentId) REFERENCES tasks(id,projectId,departmentId),
  UNIQUE(id,projectId)
) STRICT;

CREATE TABLE proposals (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  meetingId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.meetingId'), '')) STORED NOT NULL,
  projectId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.projectId'), '')) STORED NOT NULL,
  departmentId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.departmentId'), '')) STORED,
  ownerId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.ownerId'), '')) STORED,
  FOREIGN KEY(meetingId,projectId) REFERENCES meetings(id,projectId),
  FOREIGN KEY(projectId,departmentId) REFERENCES project_departments(projectId,departmentId),
  FOREIGN KEY(ownerId) REFERENCES users(id)
) STRICT;

CREATE TABLE tasks (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  projectId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.projectId'), '')) STORED NOT NULL,
  departmentId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.departmentId'), '')) STORED NOT NULL,
  meetingId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.meetingId'), '')) STORED,
  parentId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.parentId'), '')) STORED,
  ownerId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.ownerId'), '')) STORED,
  confirmedBy TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.confirmedBy'), '')) STORED,
  progress REAL GENERATED ALWAYS AS (json_extract(payload, '$.progress')) STORED NOT NULL CHECK(progress BETWEEN 0 AND 100),
  FOREIGN KEY(projectId,departmentId) REFERENCES project_departments(projectId,departmentId),
  FOREIGN KEY(meetingId,projectId) REFERENCES meetings(id,projectId),
  FOREIGN KEY(parentId,projectId,departmentId) REFERENCES tasks(id,projectId,departmentId),
  FOREIGN KEY(ownerId) REFERENCES users(id),
  FOREIGN KEY(confirmedBy) REFERENCES users(id),
  CHECK(parentId IS NULL OR parentId <> id),
  UNIQUE(id,projectId,departmentId)
) STRICT;

CREATE TABLE materials (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  projectId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.projectId'), '')) STORED NOT NULL,
  departmentId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.departmentId'), '')) STORED NOT NULL,
  taskId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.taskId'), '')) STORED NOT NULL,
  FOREIGN KEY(taskId,projectId,departmentId) REFERENCES tasks(id,projectId,departmentId)
) STRICT;

CREATE TABLE material_transactions (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  materialId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.materialId'), '')) STORED NOT NULL,
  quantity REAL GENERATED ALWAYS AS (json_extract(payload, '$.quantity')) STORED NOT NULL CHECK(quantity > 0),
  FOREIGN KEY(materialId) REFERENCES materials(id)
) STRICT;

CREATE TABLE workers (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  companyId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.companyId'), '')) STORED NOT NULL,
  departmentId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.departmentId'), '')) STORED NOT NULL,
  FOREIGN KEY(departmentId,companyId) REFERENCES departments(id,companyId),
  UNIQUE(id,companyId,departmentId)
) STRICT;

CREATE TABLE assignments (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  companyId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.companyId'), '')) STORED NOT NULL,
  projectId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.projectId'), '')) STORED NOT NULL,
  departmentId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.departmentId'), '')) STORED NOT NULL,
  workerId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.workerId'), '')) STORED NOT NULL,
  taskId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.taskId'), '')) STORED NOT NULL,
  FOREIGN KEY(projectId,departmentId,companyId) REFERENCES project_departments(projectId,departmentId,companyId),
  FOREIGN KEY(taskId,projectId,departmentId) REFERENCES tasks(id,projectId,departmentId),
  FOREIGN KEY(workerId,companyId,departmentId) REFERENCES workers(id,companyId,departmentId)
) STRICT;

CREATE TABLE budget_lines (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  projectId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.projectId'), '')) STORED NOT NULL,
  departmentId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.departmentId'), '')) STORED NOT NULL,
  taskId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.taskId'), '')) STORED NOT NULL,
  FOREIGN KEY(taskId,projectId,departmentId) REFERENCES tasks(id,projectId,departmentId)
) STRICT;

CREATE TABLE reports (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  projectId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.projectId'), '')) STORED NOT NULL,
  departmentId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.departmentId'), '')) STORED NOT NULL,
  authorId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.authorId'), '')) STORED NOT NULL,
  recipientId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.recipientId'), '')) STORED,
  FOREIGN KEY(projectId,departmentId) REFERENCES project_departments(projectId,departmentId),
  FOREIGN KEY(authorId) REFERENCES users(id),
  FOREIGN KEY(recipientId) REFERENCES users(id)
) STRICT;

CREATE TABLE report_history (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reportId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.reportId'), '')) STORED NOT NULL,
  authorId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.authorId'), '')) STORED NOT NULL,
  FOREIGN KEY(reportId) REFERENCES reports(id),
  FOREIGN KEY(authorId) REFERENCES users(id)
) STRICT;

CREATE TABLE report_comments (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reportId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.reportId'), '')) STORED NOT NULL,
  authorId TEXT GENERATED ALWAYS AS (nullif(json_extract(payload, '$.authorId'), '')) STORED NOT NULL,
  FOREIGN KEY(reportId) REFERENCES reports(id),
  FOREIGN KEY(authorId) REFERENCES users(id)
) STRICT;

CREATE INDEX sessions_expiry ON sessions(expires);
CREATE INDEX meeting_scope ON meetings(projectId,departmentId);
CREATE INDEX proposal_meeting ON proposals(meetingId);
CREATE INDEX task_scope ON tasks(projectId,departmentId);
CREATE INDEX task_parent ON tasks(parentId);
CREATE INDEX transactions_material ON material_transactions(materialId);
CREATE INDEX assignments_worker ON assignments(workerId);
CREATE INDEX report_scope ON reports(projectId,departmentId);
CREATE INDEX history_report ON report_history(reportId);
CREATE INDEX comment_report ON report_comments(reportId);
