# Class Diagram

TravelGo is written in plain JavaScript, so these "classes" are the main data entities (database tables) and the server modules that work with them.

## Domain model

```mermaid
classDiagram
    class User {
        +int id
        +string name
        +string email
        +string password_hash
        +string role
        +register()
        +login() token
    }
    class Hotel {
        +int id
        +string name
        +string city
        +string address
        +string description
        +decimal rating
        +string image_url
        +search(filters)
        +recalculateRating()
    }
    class Room {
        +int id
        +int hotel_id
        +string room_type
        +decimal price_per_night
        +int capacity
        +string image_url
        +isAvailable(check_in, check_out) bool
    }
    class Reservation {
        +int id
        +int user_id
        +int room_id
        +date check_in
        +date check_out
        +int guests
        +decimal total_price
        +string status
        +string confirmation_code
        +timestamp created_at
        +timestamp cancelled_at
        +cancel()
        +voucher()
    }
    class Review {
        +int id
        +int user_id
        +int hotel_id
        +int reservation_id
        +int rating
        +string comment
    }
    class Favorite {
        +int user_id
        +int hotel_id
        +timestamp created_at
    }
    class HotelImage {
        +int id
        +int hotel_id
        +string image_url
        +string caption
        +int sort_order
    }

    User "1" --> "*" Reservation : makes
    User "1" --> "*" Review : writes
    User "1" --> "*" Favorite : saves
    Hotel "1" *-- "*" Room : has
    Hotel "1" *-- "*" HotelImage : has
    Hotel "1" --> "*" Review : receives
    Hotel "1" --> "*" Favorite : saved in
    Room "1" --> "*" Reservation : booked in
    Reservation "1" --> "0..1" Review : reviewed by
```

## Server modules

```mermaid
classDiagram
    class server_js {
        +useRoutes(prefix, file)
        +static Frontend
    }
    class db_js {
        +pool (mysql2)
    }
    class auth_middleware {
        +authenticate(req, res, next)
        +requireAdmin(req, res, next)
    }
    class jwt_util {
        +sign(payload, secret, seconds)
        +verify(token, secret)
    }
    class dates_util {
        +isValidDate()
        +todayString()
        +nightsBetween()
        +validateStayDates()
    }
    class availability_util {
        +bookedRoomSql()
        +isRoomBooked()
    }
    class confirmationCode_util {
        +generateUniqueCode()
    }
    class Routes {
        auth.js
        hotels.js
        reservations.js
        reviews.js
        vouchers.js
        favorites.js
        images.js
        admin.js
    }

    server_js --> Routes : mounts
    Routes --> db_js : queries
    Routes --> auth_middleware : protects
    auth_middleware --> jwt_util : verifies token
    Routes --> dates_util
    Routes --> availability_util
    Routes --> confirmationCode_util
```

**Notes:** `password_hash` is the bcrypt hash stored in the `password` column; `role` is `user` or `admin`; `status` is `Confirmed` or `Cancelled`; review `rating` is a whole number from 1 to 5.
