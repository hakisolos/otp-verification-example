CREATE TABLE  otp(
    email VARCHAR(50),
    code INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)

select * from otp;

insert into otp (email, code) values ($1,$2);

select email from otp where email = $1;

select code from otp where email = $1;

ALTER TABLE otp
ADD CONSTRAINT unique_email UNIQUE(email);


drop table otp;

CREATE TABLE otp (
    email VARCHAR(50) PRIMARY KEY,
    code INTEGER,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

