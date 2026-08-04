CREATE DATABASE idlink OWNER postgres;
\c idlink;

CREATE TABLE users(
   idUser INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   creationDate DATE NOT NULL DEFAULT now(),
   updateDate DATE NOT NULL DEFAULT now(),
   email VARCHAR(50) ,
   latestLog DATE,
   name VARCHAR(50)  NOT NULL,
   connection VARCHAR(50) ,
   phoneNumber INTEGER
);

CREATE TABLE environment(
   idEnvironment INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   name VARCHAR(50)  NOT NULL
);

CREATE TABLE applicationType(
   idApplicationType INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   name VARCHAR(50)  NOT NULL
);

CREATE TABLE subscriptionType(
   idSubscriptionType INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   description VARCHAR(1000)  NOT NULL,
   name VARCHAR(50)  NOT NULL
);

CREATE TABLE socialProvider(
   idSocialProvider INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   displayName VARCHAR(50) ,
   name VARCHAR(50)  NOT NULL
);

CREATE TABLE logType(
   idLogType INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   name VARCHAR(50)  NOT NULL
);

CREATE TABLE MFAType(
   idMFAType INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   description VARCHAR(1000)  NOT NULL,
   name VARCHAR(50)  NOT NULL
);

CREATE TABLE roles(
   idRole INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   description VARCHAR(50) ,
   name VARCHAR(50)  NOT NULL
);

CREATE TABLE logs(
   idLog INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   creationDate DATE NOT NULL DEFAULT now(),
   occured INTEGER NOT NULL DEFAULT now(),
   description VARCHAR(100) ,
   isValid BOOLEAN,
   idLogType INTEGER NOT NULL,
   FOREIGN KEY(idLogType) REFERENCES logType(idLogType)
);

CREATE TABLE credentials(
   idCredential INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   passwordHash VARCHAR(255)  NOT NULL,
   algorithm VARCHAR(20)  NOT NULL DEFAULT 'argon2id',
   creationDateDATE NOT NULL DEFAULT now(),
   updateDate DATE NOT NULL DEFAULT now(),
   idUser INTEGER NOT NULL,
   FOREIGN KEY(idUser) REFERENCES users(idUser)
);

CREATE TABLE tenants(
   idTenant INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   creationDate DATE NOT NULL DEFAULT now(),
   updateDate DATE NOT NULL DEFAULT now(),
   name VARCHAR(50)  NOT NULL,
   company VARCHAR(50) ,
   isUsingSSO BOOLEAN NOT NULL,
   idUser INTEGER NOT NULL,
   idEnvironment INTEGER NOT NULL,
   FOREIGN KEY(idUser) REFERENCES users(idUser),
   FOREIGN KEY(idEnvironment) REFERENCES environment(idEnvironment)
);

CREATE TABLE APIs(
   idAPI INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   creationDate DATE NOT NULL DEFAULT now(),
   updateDate DATE NOT NULL DEFAULT now(),
   name VARCHAR(50)  NOT NULL,
   identifier VARCHAR(50) ,
   idTenant INTEGER NOT NULL,
   FOREIGN KEY(idTenant) REFERENCES tenants(idTenant)
);

CREATE TABLE applications(
   idApplication INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   creationDate DATE NOT NULL DEFAULT now(),
   updateDate DATE NOT NULL DEFAULT now(),
   name VARCHAR(50)  NOT NULL,
   clientID VARCHAR(50)  NOT NULL,
   clientSecret VARCHAR(100)  NOT NULL,
   description VARCHAR(500) ,
   domain VARCHAR(50) ,
   isUsingPasswordLess BOOLEAN NOT NULL,
   isUsingMFA BOOLEAN NOT NULL,
   isUsingSocialConnection BOOLEAN NOT NULL,
   idApplicationType INTEGER NOT NULL,
   idTenant INTEGER NOT NULL,
   FOREIGN KEY(idApplicationType) REFERENCES applicationType(idApplicationType),
   FOREIGN KEY(idTenant) REFERENCES tenants(idTenant)
);

CREATE TABLE OTPSettings(
   id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
   codeExpiration INTEGER NOT NULL,
   codeLength INTEGER NOT NULL,
   email VARCHAR(50) ,
   phoneNumber INTEGER,
   idApplication INTEGER NOT NULL,
   FOREIGN KEY(idApplication) REFERENCES applications(idApplication)
);

CREATE TABLE socialConnectionSettings(
   idSocialProvider INTEGER,
   idApplication INTEGER,
   PRIMARY KEY(idSocialProvider, idApplication),
   FOREIGN KEY(idSocialProvider) REFERENCES socialProvider(idSocialProvider),
   FOREIGN KEY(idApplication) REFERENCES applications(idApplication)
);

CREATE TABLE MFA(
   idMFAType INTEGER,
   idApplication INTEGER,
   PRIMARY KEY(idMFAType, idApplication),
   FOREIGN KEY(idMFAType) REFERENCES MFAType(idMFAType),
   FOREIGN KEY(idApplication) REFERENCES applications(idApplication)
);

CREATE TABLE subscriptions(
   idUser INTEGER,
   idSubscriptionType INTEGER,
   creationDate DATE NOT NULL DEFAULT now(),
   updateDate DATE NOT NULL DEFAULT now(),
   PRIMARY KEY(idUser, idSubscriptionType),
   FOREIGN KEY(idUser) REFERENCES users(idUser),
   FOREIGN KEY(idSubscriptionType) REFERENCES subscriptionType(idSubscriptionType)
);
