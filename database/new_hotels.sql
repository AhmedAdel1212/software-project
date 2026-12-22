
-- Karnak Palace Hotel (Luxor)
INSERT INTO hotels (name, city, address, description, rating, image_url)
SELECT 'Karnak Palace Hotel', 'Luxor', 'Corniche El Nile, East Bank, Luxor',
       'Elegant Nile-side hotel a short walk from Karnak and Luxor temples, with a sun deck and early-morning balloon trips.',
       4.7, 'https://images.unsplash.com/photo-1609101111867-2e1fe1b2a6b3?auto=format&fit=crop&w=800&q=75'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM hotels WHERE name = 'Karnak Palace Hotel');

INSERT INTO rooms (hotel_id, room_type, price_per_night, capacity, image_url)
SELECT h.id, 'Double Room', 1900, 2, 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=700&q=75' FROM hotels h
WHERE h.name = 'Karnak Palace Hotel' AND NOT EXISTS (SELECT 1 FROM rooms r WHERE r.hotel_id = h.id AND r.room_type = 'Double Room');
INSERT INTO rooms (hotel_id, room_type, price_per_night, capacity, image_url)
SELECT h.id, 'Family Room', 2800, 4, 'https://images.unsplash.com/photo-1743410973740-153f463a74e0?auto=format&fit=crop&w=700&q=75' FROM hotels h
WHERE h.name = 'Karnak Palace Hotel' AND NOT EXISTS (SELECT 1 FROM rooms r WHERE r.hotel_id = h.id AND r.room_type = 'Family Room');
INSERT INTO rooms (hotel_id, room_type, price_per_night, capacity, image_url)
SELECT h.id, 'Nile View Suite', 3600, 3, 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=700&q=75' FROM hotels h
WHERE h.name = 'Karnak Palace Hotel' AND NOT EXISTS (SELECT 1 FROM rooms r WHERE r.hotel_id = h.id AND r.room_type = 'Nile View Suite');

INSERT INTO hotel_images (hotel_id, image_url, caption, sort_order)
SELECT h.id, 'https://images.unsplash.com/photo-1609101111867-2e1fe1b2a6b3?auto=format&fit=crop&w=1200&q=75', 'On the Nile', 1 FROM hotels h
WHERE h.name = 'Karnak Palace Hotel' AND NOT EXISTS (SELECT 1 FROM hotel_images i WHERE i.hotel_id = h.id AND i.caption = 'On the Nile');
INSERT INTO hotel_images (hotel_id, image_url, caption, sort_order)
SELECT h.id, 'https://images.unsplash.com/photo-1696269061408-9e8572651ca3?auto=format&fit=crop&w=1200&q=75', 'Hot air balloons at sunrise', 2 FROM hotels h
WHERE h.name = 'Karnak Palace Hotel' AND NOT EXISTS (SELECT 1 FROM hotel_images i WHERE i.hotel_id = h.id AND i.caption = 'Hot air balloons at sunrise');
INSERT INTO hotel_images (hotel_id, image_url, caption, sort_order)
SELECT h.id, 'https://images.unsplash.com/photo-1762530132101-eff244398132?auto=format&fit=crop&w=1200&q=75', 'Karnak Temple nearby', 3 FROM hotels h
WHERE h.name = 'Karnak Palace Hotel' AND NOT EXISTS (SELECT 1 FROM hotel_images i WHERE i.hotel_id = h.id AND i.caption = 'Karnak Temple nearby');
INSERT INTO hotel_images (hotel_id, image_url, caption, sort_order)
SELECT h.id, 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=75', 'Sun deck', 4 FROM hotels h
WHERE h.name = 'Karnak Palace Hotel' AND NOT EXISTS (SELECT 1 FROM hotel_images i WHERE i.hotel_id = h.id AND i.caption = 'Sun deck');

-- Nubian Nile Lodge (Aswan)
INSERT INTO hotels (name, city, address, description, rating, image_url)
SELECT 'Nubian Nile Lodge', 'Aswan', 'Elephantine Island, Aswan',
       'Peaceful lodge on the Nile with colourful Nubian style, felucca trips and views of the river and desert hills.',
       4.6, 'https://images.unsplash.com/photo-1770251693846-4167f4c049c6?auto=format&fit=crop&w=800&q=75'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM hotels WHERE name = 'Nubian Nile Lodge');

INSERT INTO rooms (hotel_id, room_type, price_per_night, capacity, image_url)
SELECT h.id, 'Standard Room', 1400, 2, 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=700&q=75' FROM hotels h
WHERE h.name = 'Nubian Nile Lodge' AND NOT EXISTS (SELECT 1 FROM rooms r WHERE r.hotel_id = h.id AND r.room_type = 'Standard Room');
INSERT INTO rooms (hotel_id, room_type, price_per_night, capacity, image_url)
SELECT h.id, 'Nile View Room', 2100, 2, 'https://images.unsplash.com/photo-1779870458288-95fd59cd2c5b?auto=format&fit=crop&w=700&q=75' FROM hotels h
WHERE h.name = 'Nubian Nile Lodge' AND NOT EXISTS (SELECT 1 FROM rooms r WHERE r.hotel_id = h.id AND r.room_type = 'Nile View Room');
INSERT INTO rooms (hotel_id, room_type, price_per_night, capacity, image_url)
SELECT h.id, 'Family Suite', 3200, 5, 'https://images.unsplash.com/photo-1743410973740-153f463a74e0?auto=format&fit=crop&w=700&q=75' FROM hotels h
WHERE h.name = 'Nubian Nile Lodge' AND NOT EXISTS (SELECT 1 FROM rooms r WHERE r.hotel_id = h.id AND r.room_type = 'Family Suite');

INSERT INTO hotel_images (hotel_id, image_url, caption, sort_order)
SELECT h.id, 'https://images.unsplash.com/photo-1770251693846-4167f4c049c6?auto=format&fit=crop&w=1200&q=75', 'Felucca on the Nile', 1 FROM hotels h
WHERE h.name = 'Nubian Nile Lodge' AND NOT EXISTS (SELECT 1 FROM hotel_images i WHERE i.hotel_id = h.id AND i.caption = 'Felucca on the Nile');
INSERT INTO hotel_images (hotel_id, image_url, caption, sort_order)
SELECT h.id, 'https://images.unsplash.com/photo-1633033254409-bd538e785f51?auto=format&fit=crop&w=1200&q=75', 'On the Nile cliffs', 2 FROM hotels h
WHERE h.name = 'Nubian Nile Lodge' AND NOT EXISTS (SELECT 1 FROM hotel_images i WHERE i.hotel_id = h.id AND i.caption = 'On the Nile cliffs');
INSERT INTO hotel_images (hotel_id, image_url, caption, sort_order)
SELECT h.id, 'https://images.unsplash.com/photo-1760727751713-7e9d2d868c51?auto=format&fit=crop&w=1200&q=75', 'Nubian village', 3 FROM hotels h
WHERE h.name = 'Nubian Nile Lodge' AND NOT EXISTS (SELECT 1 FROM hotel_images i WHERE i.hotel_id = h.id AND i.caption = 'Nubian village');
INSERT INTO hotel_images (hotel_id, image_url, caption, sort_order)
SELECT h.id, 'https://images.unsplash.com/photo-1780568897794-040283d04a51?auto=format&fit=crop&w=1200&q=75', 'Boat trip past the temples', 4 FROM hotels h
WHERE h.name = 'Nubian Nile Lodge' AND NOT EXISTS (SELECT 1 FROM hotel_images i WHERE i.hotel_id = h.id AND i.caption = 'Boat trip past the temples');

-- Blue Lagoon Dahab (Dahab)
INSERT INTO hotels (name, city, address, description, rating, image_url)
SELECT 'Blue Lagoon Dahab', 'Dahab', 'Lighthouse Bay, Dahab, South Sinai',
       'Relaxed beach hotel between the Sinai mountains and the Red Sea, perfect for snorkelling, diving and sunsets.',
       4.5, 'https://images.unsplash.com/photo-1628238452386-b916aa9e4443?auto=format&fit=crop&w=800&q=75'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM hotels WHERE name = 'Blue Lagoon Dahab');

INSERT INTO rooms (hotel_id, room_type, price_per_night, capacity, image_url)
SELECT h.id, 'Single Room', 1100, 1, 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=700&q=75' FROM hotels h
WHERE h.name = 'Blue Lagoon Dahab' AND NOT EXISTS (SELECT 1 FROM rooms r WHERE r.hotel_id = h.id AND r.room_type = 'Single Room');
INSERT INTO rooms (hotel_id, room_type, price_per_night, capacity, image_url)
SELECT h.id, 'Sea View Room', 1700, 2, 'https://images.unsplash.com/photo-1779870458288-95fd59cd2c5b?auto=format&fit=crop&w=700&q=75' FROM hotels h
WHERE h.name = 'Blue Lagoon Dahab' AND NOT EXISTS (SELECT 1 FROM rooms r WHERE r.hotel_id = h.id AND r.room_type = 'Sea View Room');
INSERT INTO rooms (hotel_id, room_type, price_per_night, capacity, image_url)
SELECT h.id, 'Deluxe Room', 2400, 3, 'https://images.unsplash.com/photo-1770232274485-b35ee5092cbe?auto=format&fit=crop&w=700&q=75' FROM hotels h
WHERE h.name = 'Blue Lagoon Dahab' AND NOT EXISTS (SELECT 1 FROM rooms r WHERE r.hotel_id = h.id AND r.room_type = 'Deluxe Room');

INSERT INTO hotel_images (hotel_id, image_url, caption, sort_order)
SELECT h.id, 'https://images.unsplash.com/photo-1628238452386-b916aa9e4443?auto=format&fit=crop&w=1200&q=75', 'Mountains meet the sea', 1 FROM hotels h
WHERE h.name = 'Blue Lagoon Dahab' AND NOT EXISTS (SELECT 1 FROM hotel_images i WHERE i.hotel_id = h.id AND i.caption = 'Mountains meet the sea');
INSERT INTO hotel_images (hotel_id, image_url, caption, sort_order)
SELECT h.id, 'https://images.unsplash.com/photo-1660164962782-fe3bdea8e6a2?auto=format&fit=crop&w=1200&q=75', 'Beach and mountains', 2 FROM hotels h
WHERE h.name = 'Blue Lagoon Dahab' AND NOT EXISTS (SELECT 1 FROM hotel_images i WHERE i.hotel_id = h.id AND i.caption = 'Beach and mountains');
INSERT INTO hotel_images (hotel_id, image_url, caption, sort_order)
SELECT h.id, 'https://images.unsplash.com/photo-1568575621216-ca74d9a8c687?auto=format&fit=crop&w=1200&q=75', 'Calm lagoon', 3 FROM hotels h
WHERE h.name = 'Blue Lagoon Dahab' AND NOT EXISTS (SELECT 1 FROM hotel_images i WHERE i.hotel_id = h.id AND i.caption = 'Calm lagoon');
INSERT INTO hotel_images (hotel_id, image_url, caption, sort_order)
SELECT h.id, 'https://images.unsplash.com/photo-1581180938640-edde9a09a38d?auto=format&fit=crop&w=1200&q=75', 'Sunset boat trip', 4 FROM hotels h
WHERE h.name = 'Blue Lagoon Dahab' AND NOT EXISTS (SELECT 1 FROM hotel_images i WHERE i.hotel_id = h.id AND i.caption = 'Sunset boat trip');

