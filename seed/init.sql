CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);  

CREATE TABLE movies (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    cover_image_url TEXT NOT NULL
);

CREATE TABLE seats (
    id SERIAL PRIMARY KEY,
    number SERIAL
);

CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    seat_id INT,
    user_id INT,
    movie_id INT,
    FOREIGN KEY (seat_id) REFERENCES seats(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (movie_id) REFERENCES movies(id),
    UNIQUE (seat_id, movie_id)
);

INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;
INSERT INTO seats DEFAULT VALUES;

INSERT INTO movies (name, cover_image_url) VALUES
('Dhurandhar The Revenge', 'https://stat5.bollywoodhungama.in/wp-content/uploads/2026/02/Dhurandhar-%E2%80%93-The-Revenge.jpeg'),
('Varanasi', 'https://pbs.twimg.com/media/G5zrV0jakAAtRaz?format=jpg&name=small'),
('Ramayan', 'https://m.media-amazon.com/images/M/MV5BMzljMTFkYTktMjQ0MC00NjFhLWFmOTEtOTMyZmVhNTBmYTMzXkEyXkFqcGc@._V1_.jpg')