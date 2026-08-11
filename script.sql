DROP DATABASE idlink;
CREATE DATABASE idlink OWNER postgres;
\c idlink;

CREATE TABLE users(
   id_user UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   creation_date TIMESTAMPTZ NOT NULL DEFAULT now(),
   update_date TIMESTAMPTZ NOT NULL DEFAULT now(),
   email VARCHAR(50) ,
   latest_log TIMESTAMPTZ,
   name VARCHAR(50)  NOT NULL,
   connection VARCHAR(50) ,
   phone_number VARCHAR(50)
);

CREATE TABLE environment(
   id_environment INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   name VARCHAR(50)  NOT NULL
);

CREATE TABLE application_type(
   id_application_type INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   name VARCHAR(50)  NOT NULL
);

CREATE TABLE subscription_type(
   id_subscription_type INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   description VARCHAR(1000)  NOT NULL,
   name VARCHAR(50)  NOT NULL
);

CREATE TABLE social_provider(
   id_social_provider INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   display_name VARCHAR(50) ,
   name VARCHAR(50)  NOT NULL
);

CREATE TABLE log_type(
   id_log_type INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   name VARCHAR(50)  NOT NULL
);

CREATE TABLE mfa_type(
   id_mfa_type INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   description VARCHAR(1000)  NOT NULL,
   name VARCHAR(50)  NOT NULL
);

CREATE TABLE roles(
   id_role INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   description VARCHAR(50) ,
   name VARCHAR(50)  NOT NULL
);

CREATE TABLE credentials(
   id_credential INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   password_hash VARCHAR(255)  NOT NULL,
   algorithm VARCHAR(20)  NOT NULL DEFAULT 'argon2id',
   creation_date TIMESTAMPTZ NOT NULL DEFAULT now(),
   update_date TIMESTAMPTZ NOT NULL DEFAULT now(),
   id_user UUID NOT NULL,
   FOREIGN KEY(id_user) REFERENCES users(id_user)
   FOREIGN KEY(id_social_provider) REFERENCES social_provider(id_social_provider),
);

-- optional, to add in v2

-- CREATE TABLE permissions(
--    id_permission INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
--    name VARCHAR(50) NOT NULL,  -- ex: 'users:read', 'billing:write'
--    description VARCHAR(255)
-- );

-- CREATE TABLE role_permissions(
--    id_role INTEGER,
--    id_permission INTEGER,
--    PRIMARY KEY(id_role, id_permission),
--    FOREIGN KEY(id_role) REFERENCES roles(id_role),
--    FOREIGN KEY(id_permission) REFERENCES permissions(id_permission)
-- );

-- CREATE TABLE user_roles(
--    id_user INTEGER,
--    id_role INTEGER,
--    id_tenant INTEGER NOT NULL,  -- important : un rôle est scopé à un tenant
--    PRIMARY KEY(id_user, id_role, id_tenant),
--    FOREIGN KEY(id_user) REFERENCES users(id_user),
--    FOREIGN KEY(id_role) REFERENCES roles(id_role),
--    FOREIGN KEY(id_tenant) REFERENCES tenants(id_tenant)
-- );

CREATE TABLE sessions(
   id_session UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   id_user UUID NOT NULL,
   ip_address INET,
   user_agent VARCHAR(255),
   creation_date TIMESTAMPTZ NOT NULL DEFAULT now(),
   lastActivityAt TIMESTAMPTZ NOT NULL DEFAULT now(),
   expires_at TIMESTAMPTZ NOT NULL,
   FOREIGN KEY(id_user) REFERENCES users(id_user)
);

CREATE TABLE tenants(
   id_tenant UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   creation_date TIMESTAMPTZ NOT NULL DEFAULT now(),
   update_date TIMESTAMPTZ NOT NULL DEFAULT now(),
   name VARCHAR(50)  NOT NULL,
   company VARCHAR(50) ,
   is_using_sso BOOLEAN NOT NULL,
   id_user UUID NOT NULL,
   id_environment INTEGER NOT NULL,
   FOREIGN KEY(id_user) REFERENCES users(id_user),
   FOREIGN KEY(id_environment) REFERENCES environment(id_environment)
);

CREATE TABLE apis(
   id_api UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   creation_date TIMESTAMPTZ NOT NULL DEFAULT now(),
   update_date TIMESTAMPTZ NOT NULL DEFAULT now(),
   name VARCHAR(50)  NOT NULL,
   identifier VARCHAR(50) ,
   id_tenant UUID NOT NULL,
   FOREIGN KEY(id_tenant) REFERENCES tenants(id_tenant)
);

CREATE TABLE applications(
   id_application UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   creation_date TIMESTAMPTZ NOT NULL DEFAULT now(),
   update_date TIMESTAMPTZ NOT NULL DEFAULT now(),
   name VARCHAR(50)  NOT NULL,
   client_id VARCHAR(50)  NOT NULL,
   client_secret VARCHAR(100)  NOT NULL,
   description VARCHAR(500) ,
   domain VARCHAR(50) ,
   is_using_password_less BOOLEAN NOT NULL,
   is_using_mfa BOOLEAN NOT NULL,
   is_using_social_connection BOOLEAN NOT NULL,
   id_application_type INTEGER NOT NULL,
   id_tenant UUID NOT NULL,
   FOREIGN KEY(id_application_type) REFERENCES application_type(id_application_type),
   FOREIGN KEY(id_tenant) REFERENCES tenants(id_tenant)
);

CREATE TABLE refresh_tokens(
   id_refresh_token UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   id_user UUID NOT NULL,
   id_application UUID NOT NULL,
   token_hash VARCHAR(255) NOT NULL,
   is_revoked BOOLEAN NOT NULL DEFAULT false,
   expires_at TIMESTAMPTZ NOT NULL,
   creation_date TIMESTAMPTZ NOT NULL DEFAULT now(),
   FOREIGN KEY(id_user) REFERENCES users(id_user),
   FOREIGN KEY(id_session) REFERENCES sessions(id_session),
   FOREIGN KEY(id_application) REFERENCES applications(id_application)
);

CREATE TABLE logs(
   id_log INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   creation_date TIMESTAMPTZ NOT NULL DEFAULT now(),
   id_user UUID, 
   id_tenant UUID,
   id_application UUID,
   ip_address INET,
   description VARCHAR(255),
   is_valid BOOLEAN NOT NULL,
   id_log_type INTEGER NOT NULL,
   FOREIGN KEY(id_user) REFERENCES users(id_user),
   FOREIGN KEY(id_tenant) REFERENCES tenants(id_tenant),
   FOREIGN KEY(id_application) REFERENCES applications(id_application),
   FOREIGN KEY(id_log_type) REFERENCES log_type(id_log_type)
);

CREATE TABLE otp_settings(
   id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   code_expiration INTEGER NOT NULL,
   code_length INTEGER NOT NULL,
   email VARCHAR(50) ,
   phone_number VARCHAR(50),
   id_application UUID NOT NULL,
   FOREIGN KEY(id_application) REFERENCES applications(id_application)
);

CREATE TABLE social_connection_settings(
   id_social_provider INTEGER,
   id_application UUID,
   PRIMARY KEY(id_social_provider, id_application),
   FOREIGN KEY(id_social_provider) REFERENCES social_provider(id_social_provider),
   FOREIGN KEY(id_application) REFERENCES applications(id_application)
);

CREATE TABLE mfa(
   id_mfa_type INTEGER,
   id_application UUID,
   PRIMARY KEY(id_mfa_type, id_application),
   FOREIGN KEY(id_mfa_type) REFERENCES mfa_type(id_mfa_type),
   FOREIGN KEY(id_application) REFERENCES applications(id_application)
);

CREATE TABLE subscriptions(
   id_user UUID,
   id_subscription_type INTEGER,
   creation_date TIMESTAMPTZ NOT NULL DEFAULT now(),
   update_date TIMESTAMPTZ NOT NULL DEFAULT now(),
   PRIMARY KEY(id_user, id_subscription_type),
   FOREIGN KEY(id_user) REFERENCES users(id_user),
   FOREIGN KEY(id_subscription_type) REFERENCES subscription_type(id_subscription_type)
);


CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_refresh_tokens_user ON refreshTokens(idUser);
CREATE INDEX idx_refresh_tokens_expiry ON refreshTokens(expiresAt) WHERE isRevoked = false;
CREATE INDEX idx_sessions_user ON sessions(idUser);
CREATE INDEX idx_applications_tenant ON applications(idTenant);
CREATE INDEX idx_logs_user_date ON logs(idUser, creationDate DESC);