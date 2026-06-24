-- ============================================================
-- LMS Seed Data
-- ============================================================

-- Insert Roles
INSERT INTO roles (name, description) VALUES
  ('super_admin', 'Super Administrator with full system access'),
  ('admin', 'School Administrator'),
  ('teacher', 'Teacher / Instructor'),
  ('student', 'Student / Learner'),
  ('parent', 'Parent / Guardian'),
  ('guest', 'Guest Visitor')
ON CONFLICT (name) DO NOTHING;

-- Insert Permissions
INSERT INTO permissions (name, resource, action, description) VALUES
  ('users.create', 'users', 'create', 'Create users'),
  ('users.read', 'users', 'read', 'Read users'),
  ('users.update', 'users', 'update', 'Update users'),
  ('users.delete', 'users', 'delete', 'Delete users'),
  ('courses.create', 'courses', 'create', 'Create courses'),
  ('courses.read', 'courses', 'read', 'Read courses'),
  ('courses.update', 'courses', 'update', 'Update courses'),
  ('courses.delete', 'courses', 'delete', 'Delete courses'),
  ('enrollments.create', 'enrollments', 'create', 'Create enrollments'),
  ('enrollments.read', 'enrollments', 'read', 'Read enrollments'),
  ('exams.create', 'exams', 'create', 'Create exams'),
  ('exams.read', 'exams', 'read', 'Read exams'),
  ('exams.update', 'exams', 'update', 'Update exams'),
  ('exams.delete', 'exams', 'delete', 'Delete exams'),
  ('payments.read', 'payments', 'read', 'Read payments'),
  ('payments.manage', 'payments', 'manage', 'Manage payments'),
  ('settings.read', 'settings', 'read', 'Read settings'),
  ('settings.update', 'settings', 'update', 'Update settings'),
  ('analytics.read', 'analytics', 'read', 'Read analytics'),
  ('certificates.create', 'certificates', 'create', 'Create certificates'),
  ('certificates.read', 'certificates', 'read', 'Read certificates')
ON CONFLICT (name) DO NOTHING;

-- Assign permissions to roles (simplified - super_admin gets everything)
DO $$
DECLARE
  super_admin_id UUID;
  admin_id UUID;
  teacher_id UUID;
  student_id UUID;
  perm_id UUID;
BEGIN
  SELECT id INTO super_admin_id FROM roles WHERE name = 'super_admin';
  SELECT id INTO admin_id FROM roles WHERE name = 'admin';
  SELECT id INTO teacher_id FROM roles WHERE name = 'teacher';
  SELECT id INTO student_id FROM roles WHERE name = 'student';

  -- Super Admin gets all permissions
  FOR perm_id IN SELECT id FROM permissions LOOP
    INSERT INTO role_permissions (role_id, permission_id)
    VALUES (super_admin_id, perm_id)
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- Admin gets most permissions
  FOR perm_id IN SELECT id FROM permissions WHERE name NOT LIKE 'settings.%' LOOP
    INSERT INTO role_permissions (role_id, permission_id)
    VALUES (admin_id, perm_id)
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- Teacher gets course, exam, enrollment permissions
  FOR perm_id IN SELECT id FROM permissions WHERE name IN (
    'courses.create', 'courses.read', 'courses.update',
    'enrollments.read', 'exams.create', 'exams.read', 'exams.update', 'exams.delete',
    'analytics.read', 'certificates.read'
  ) LOOP
    INSERT INTO role_permissions (role_id, permission_id)
    VALUES (teacher_id, perm_id)
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- Student gets read permissions
  FOR perm_id IN SELECT id FROM permissions WHERE name IN (
    'courses.read', 'enrollments.create', 'exams.read', 'certificates.read'
  ) LOOP
    INSERT INTO role_permissions (role_id, permission_id)
    VALUES (student_id, perm_id)
    ON CONFLICT DO NOTHING;
  END LOOP;
END $$;

-- Insert default settings
INSERT INTO settings (key, value, group_name, type) VALUES
  ('site_name', 'LMS Platform', 'general', 'string'),
  ('site_description', 'Online Learning Management System', 'general', 'text'),
  ('support_email', 'support@lms.com', 'general', 'string'),
  ('default_currency', 'USD', 'payment', 'string'),
  ('stripe_enabled', 'false', 'payment', 'boolean'),
  ('max_file_size', '10485760', 'upload', 'number'),
  ('allowed_file_types', 'jpg,png,pdf,docx,mp4', 'upload', 'string'),
  ('default_language', 'en', 'localization', 'string'),
  ('timezone', 'UTC', 'localization', 'string'),
  ('maintenance_mode', 'false', 'system', 'boolean')
ON CONFLICT (key) DO NOTHING;
