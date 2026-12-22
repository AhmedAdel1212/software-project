

-- Cover photos (matched by name, so duplicate hotel rows get them too)
UPDATE hotels SET image_url = 'https://images.unsplash.com/photo-1719659018185-8a239c35fb4a?auto=format&fit=crop&w=800&q=75' WHERE name = 'Grand Nile Hotel';
UPDATE hotels SET image_url = 'https://images.unsplash.com/photo-1755545414327-36524febb5b6?auto=format&fit=crop&w=800&q=75' WHERE name = 'Steigenberger Resort';
UPDATE hotels SET image_url = 'https://images.unsplash.com/photo-1604080584084-0668f36c4df5?auto=format&fit=crop&w=800&q=75' WHERE name = 'Four Seasons Hotel';
UPDATE hotels SET image_url = 'https://images.unsplash.com/photo-1643667996984-fcc69743449d?auto=format&fit=crop&w=800&q=75' WHERE name = 'Hilton Pyramids Golf';
UPDATE hotels SET image_url = 'https://images.unsplash.com/photo-1625232279628-0195f7f0fae5?auto=format&fit=crop&w=800&q=75' WHERE name = 'Sunrise Hotel';

-- Gallery: remove the old drawn pictures (and this file's own photos if run again), then add the new ones
DELETE FROM hotel_images
WHERE image_url LIKE 'images/hotels/%'
   OR image_url IN (
       'https://images.unsplash.com/photo-1719659018185-8a239c35fb4a?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1719601602172-a01a45a58de7?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1761493217466-1373c413b1eb?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1660557989695-14fac79c086d?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1755545414327-36524febb5b6?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1549294413-26f195200c16?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1755545760275-abd2f1b8ed2c?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1775152928511-a18ed5197827?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1604080584084-0668f36c4df5?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1718846526794-6721aa10911b?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1625244724120-1fd1d34d00f6?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1666256814924-aea8e414ce28?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1643667996984-fcc69743449d?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1705628080778-f86b2f90a114?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1623718649591-311775a30c43?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1621293954908-907159247fc8?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1625232279628-0195f7f0fae5?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1665643956022-ee053e925743?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1649102994330-09778ea423f5?auto=format&fit=crop&w=1200&q=75',
       'https://images.unsplash.com/photo-1649103156470-7a818c99c744?auto=format&fit=crop&w=1200&q=75'
   );

INSERT INTO hotel_images (hotel_id, image_url, caption, sort_order)
SELECT h.id, p.image_url, p.caption, p.sort_order
FROM hotels h
JOIN (
    SELECT 'Grand Nile Hotel' AS hotel_name, 'https://images.unsplash.com/photo-1719659018185-8a239c35fb4a?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Felucca on the Nile' AS caption, 1 AS sort_order
    UNION ALL SELECT 'Grand Nile Hotel' AS hotel_name, 'https://images.unsplash.com/photo-1719601602172-a01a45a58de7?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Nile riverside' AS caption, 2 AS sort_order
    UNION ALL SELECT 'Grand Nile Hotel' AS hotel_name, 'https://images.unsplash.com/photo-1761493217466-1373c413b1eb?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Cairo by night' AS caption, 3 AS sort_order
    UNION ALL SELECT 'Grand Nile Hotel' AS hotel_name, 'https://images.unsplash.com/photo-1660557989695-14fac79c086d?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Reception' AS caption, 4 AS sort_order
    UNION ALL SELECT 'Steigenberger Resort' AS hotel_name, 'https://images.unsplash.com/photo-1755545414327-36524febb5b6?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Beach resort' AS caption, 1 AS sort_order
    UNION ALL SELECT 'Steigenberger Resort' AS hotel_name, 'https://images.unsplash.com/photo-1549294413-26f195200c16?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Pool deck' AS caption, 2 AS sort_order
    UNION ALL SELECT 'Steigenberger Resort' AS hotel_name, 'https://images.unsplash.com/photo-1755545760275-abd2f1b8ed2c?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Red Sea coast' AS caption, 3 AS sort_order
    UNION ALL SELECT 'Steigenberger Resort' AS hotel_name, 'https://images.unsplash.com/photo-1775152928511-a18ed5197827?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Resort pool' AS caption, 4 AS sort_order
    UNION ALL SELECT 'Four Seasons Hotel' AS hotel_name, 'https://images.unsplash.com/photo-1604080584084-0668f36c4df5?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Alexandria waterfront' AS caption, 1 AS sort_order
    UNION ALL SELECT 'Four Seasons Hotel' AS hotel_name, 'https://images.unsplash.com/photo-1718846526794-6721aa10911b?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Mediterranean beach' AS caption, 2 AS sort_order
    UNION ALL SELECT 'Four Seasons Hotel' AS hotel_name, 'https://images.unsplash.com/photo-1625244724120-1fd1d34d00f6?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Lobby chandelier' AS caption, 3 AS sort_order
    UNION ALL SELECT 'Four Seasons Hotel' AS hotel_name, 'https://images.unsplash.com/photo-1666256814924-aea8e414ce28?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Sunset over the sea' AS caption, 4 AS sort_order
    UNION ALL SELECT 'Hilton Pyramids Golf' AS hotel_name, 'https://images.unsplash.com/photo-1643667996984-fcc69743449d?auto=format&fit=crop&w=1200&q=75' AS image_url, 'View of the Pyramids' AS caption, 1 AS sort_order
    UNION ALL SELECT 'Hilton Pyramids Golf' AS hotel_name, 'https://images.unsplash.com/photo-1705628080778-f86b2f90a114?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Camel ride at the Pyramids' AS caption, 2 AS sort_order
    UNION ALL SELECT 'Hilton Pyramids Golf' AS hotel_name, 'https://images.unsplash.com/photo-1623718649591-311775a30c43?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Garden pool' AS caption, 3 AS sort_order
    UNION ALL SELECT 'Hilton Pyramids Golf' AS hotel_name, 'https://images.unsplash.com/photo-1621293954908-907159247fc8?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Lobby lounge' AS caption, 4 AS sort_order
    UNION ALL SELECT 'Sunrise Hotel' AS hotel_name, 'https://images.unsplash.com/photo-1625232279628-0195f7f0fae5?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Pool by the sea' AS caption, 1 AS sort_order
    UNION ALL SELECT 'Sunrise Hotel' AS hotel_name, 'https://images.unsplash.com/photo-1665643956022-ee053e925743?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Private beach' AS caption, 2 AS sort_order
    UNION ALL SELECT 'Sunrise Hotel' AS hotel_name, 'https://images.unsplash.com/photo-1649102994330-09778ea423f5?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Coral reef waters' AS caption, 3 AS sort_order
    UNION ALL SELECT 'Sunrise Hotel' AS hotel_name, 'https://images.unsplash.com/photo-1649103156470-7a818c99c744?auto=format&fit=crop&w=1200&q=75' AS image_url, 'Beach umbrellas' AS caption, 4 AS sort_order
) p ON p.hotel_name = h.name;

-- Room photos by room type (most specific first)
UPDATE rooms SET image_url = NULL WHERE image_url LIKE 'images/rooms/%' OR image_url LIKE 'https://images.unsplash.com/photo-%w=700%';
UPDATE rooms SET image_url = 'https://images.unsplash.com/photo-1743410973740-153f463a74e0?auto=format&fit=crop&w=700&q=75' WHERE image_url IS NULL AND room_type LIKE '%Family%';
UPDATE rooms SET image_url = 'https://images.unsplash.com/photo-1779870458288-95fd59cd2c5b?auto=format&fit=crop&w=700&q=75' WHERE image_url IS NULL AND room_type LIKE '%Sea View%';
UPDATE rooms SET image_url = 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=700&q=75' WHERE image_url IS NULL AND room_type LIKE '%Suite%';
UPDATE rooms SET image_url = 'https://images.unsplash.com/photo-1770232274485-b35ee5092cbe?auto=format&fit=crop&w=700&q=75' WHERE image_url IS NULL AND room_type LIKE '%Deluxe%';
UPDATE rooms SET image_url = 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=700&q=75' WHERE image_url IS NULL AND room_type LIKE '%Single%';
UPDATE rooms SET image_url = 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=700&q=75' WHERE image_url IS NULL AND room_type LIKE '%Double%';
UPDATE rooms SET image_url = 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=700&q=75' WHERE image_url IS NULL;

