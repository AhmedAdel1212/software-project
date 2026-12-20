-- =====================================================================
-- TravelGo demo data: 5 hotels and 11 rooms.
-- Run once, after schema.sql:
--   mysql -u root -p travelgo < database/seed.sql
-- (Running it twice would add every hotel and room a second time.)
-- =====================================================================

INSERT INTO hotels (id, name, city, address, description, rating) VALUES
(1, 'Grand Nile Hotel', 'Cairo', 'Corniche El Nile, Cairo', 'Luxury hotel overlooking the Nile River.', 4.8),
(2, 'Steigenberger Resort', 'Hurghada', 'Hurghada Red Sea', 'Beautiful beach resort with swimming pools.', 4.6),
(3, 'Four Seasons Hotel', 'Alexandria', 'San Stefano, Alexandria', 'Luxury hotel with sea views.', 4.9),
(4, 'Hilton Pyramids Golf', 'Giza', 'Dreamland, Giza', 'Comfortable hotel near the pyramids.', 4.5),
(5, 'Sunrise Hotel', 'Sharm El Sheikh', 'Sharm El Sheikh', 'Relaxing resort with beautiful beaches.', 4.7);

INSERT INTO rooms (id, hotel_id, room_type, price_per_night, capacity) VALUES
(1, 1, 'Single Room', 1500.00, 1),
(2, 1, 'Double Room', 2200.00, 2),
(3, 1, 'Deluxe Suite', 3500.00, 4),
(4, 2, 'Standard Room', 1800.00, 2),
(5, 2, 'Sea View Room', 2800.00, 3),
(6, 3, 'Single Room', 2000.00, 1),
(7, 3, 'Sea View Suite', 4000.00, 4),
(8, 4, 'Standard Room', 1300.00, 2),
(9, 4, 'Family Room', 2500.00, 4),
(10, 5, 'Deluxe Room', 2300.00, 2),
(11, 5, 'Family Suite', 3800.00, 5);
