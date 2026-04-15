CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);  

CREATE TABLE seats (
    id SERIAL PRIMARY KEY,
    number SERIAL,
    isbooked INT DEFAULT 0
);

CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    seat_id INT,
    user_id INT,
    FOREIGN KEY (seat_id) REFERENCES seats(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

INSERT INTO seats (isbooked)
SELECT 0 FROM generate_series(1, 20);