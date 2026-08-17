-- Custom SQL migration file, put your code below! --
INSERT INTO environment (name) VALUES
  ('Development'),
  ('Production')
ON CONFLICT DO NOTHING;

INSERT INTO application_type (name) VALUES
  ('Single Page Application'),
  ('Regular Web Application'),
  ('Machine to Machine')
ON CONFLICT DO NOTHING;