-- TravelGo demo data (moved here from "Frontend/USE travelgo;.sql").
-- Use with a NEW database created by schema.sql:
--   mysql -u root -p travelgo < database/seed.sql

INSERT INTO hotels (name, city, address, description, rating, image_url)
VALUES
('Grand Nile Hotel', 'Cairo', 'Corniche El Nile, Cairo', 'Luxury hotel overlooking the Nile River.', 4.8, 'images/hotels/grand-nile-cover.svg'),
('Steigenberger Resort', 'Hurghada', 'Hurghada Red Sea', 'Beautiful beach resort with swimming pools.', 4.6, 'images/hotels/steigenberger-cover.svg'),
('Four Seasons Hotel', 'Alexandria', 'San Stefano, Alexandria', 'Luxury hotel with sea views.', 4.9, 'images/hotels/four-seasons-cover.svg'),
('Hilton Pyramids Golf', 'Giza', 'Dreamland, Giza', 'Comfortable hotel near the pyramids.', 4.5, 'images/hotels/hilton-pyramids-cover.svg'),
('Sunrise Hotel', 'Sharm El Sheikh', 'Sharm El Sheikh', 'Relaxing resort with beautiful beaches.', 4.7, 'images/hotels/sunrise-cover.svg');

INSERT INTO rooms (hotel_id, room_type, price_per_night, capacity, image_url)
VALUES
(1, 'Single Room', 1500, 1, 'images/rooms/single.svg'),
(1, 'Double Room', 2200, 2, 'images/rooms/double.svg'),
(1, 'Deluxe Suite', 3500, 4, 'images/rooms/suite.svg'),
(2, 'Standard Room', 1800, 2, 'images/rooms/standard.svg'),
(2, 'Sea View Room', 2800, 3, 'images/rooms/sea-view.svg'),
(3, 'Single Room', 2000, 1, 'images/rooms/single.svg'),
(3, 'Sea View Suite', 4000, 4, 'images/rooms/sea-view.svg'),
(4, 'Standard Room', 1300, 2, 'images/rooms/standard.svg'),
(4, 'Family Room', 2500, 4, 'images/rooms/family.svg'),
(5, 'Deluxe Room', 2300, 2, 'images/rooms/deluxe.svg'),
(5, 'Family Suite', 3800, 5, 'images/rooms/family.svg');

INSERT INTO hotel_images (hotel_id, image_url, caption, sort_order)
VALUES
(1, 'images/hotels/grand-nile-cover.svg', 'Hotel view', 1),
(1, 'images/hotels/grand-nile-sunset.svg', 'At sunset', 2),
(1, 'images/hotels/grand-nile-night.svg', 'By night', 3),
(2, 'images/hotels/steigenberger-cover.svg', 'Hotel view', 1),
(2, 'images/hotels/steigenberger-sunset.svg', 'At sunset', 2),
(2, 'images/hotels/steigenberger-night.svg', 'By night', 3),
(3, 'images/hotels/four-seasons-cover.svg', 'Hotel view', 1),
(3, 'images/hotels/four-seasons-sunset.svg', 'At sunset', 2),
(3, 'images/hotels/four-seasons-night.svg', 'By night', 3),
(4, 'images/hotels/hilton-pyramids-cover.svg', 'Hotel view', 1),
(4, 'images/hotels/hilton-pyramids-sunset.svg', 'At sunset', 2),
(4, 'images/hotels/hilton-pyramids-night.svg', 'By night', 3),
(5, 'images/hotels/sunrise-cover.svg', 'Hotel view', 1),
(5, 'images/hotels/sunrise-sunset.svg', 'At sunset', 2),
(5, 'images/hotels/sunrise-night.svg', 'By night', 3);
