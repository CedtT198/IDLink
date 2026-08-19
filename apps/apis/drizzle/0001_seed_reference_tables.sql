-- Custom SQL migration file, put your code below! --

INSERT INTO environment (name) VALUES
  ('development'),
  ('production') 
ON CONFLICT DO NOTHING;

INSERT INTO application_type (name) VALUES
  ('Regular web application'),
  ('Single page application'), 
  ('Machine to machine')
ON CONFLICT DO NOTHING;

INSERT INTO system_roles (name) VALUES
  ('owner'),
  ('developer') 
ON CONFLICT DO NOTHING;