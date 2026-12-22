# Entity Relationship Diagram (ERD)

Based on `database/schema.sql`.

```mermaid
erDiagram
    USERS {
        int id PK
        varchar name
        varchar email UK
        varchar password
        varchar role
    }
    HOTELS {
        int id PK
        varchar name
        varchar city
        varchar address
        text description
        decimal rating
        varchar image_url
    }
    ROOMS {
        int id PK
        int hotel_id FK
        varchar room_type
        decimal price_per_night
        int capacity
        varchar image_url
    }
    RESERVATIONS {
        int id PK
        int user_id FK
        int room_id FK
        date check_in
        date check_out
        int guests
        decimal total_price
        varchar status
        timestamp created_at
        timestamp cancelled_at
        varchar confirmation_code UK
    }
    REVIEWS {
        int id PK
        int user_id FK
        int hotel_id FK
        int reservation_id FK "unique"
        tinyint rating "1-5"
        text comment
        timestamp created_at
    }
    FAVORITES {
        int user_id PK, FK
        int hotel_id PK, FK
        timestamp created_at
    }
    HOTEL_IMAGES {
        int id PK
        int hotel_id FK
        varchar image_url
        varchar caption
        int sort_order
    }

    USERS ||--o{ RESERVATIONS : makes
    ROOMS ||--o{ RESERVATIONS : "booked in"
    HOTELS ||--|{ ROOMS : has
    USERS ||--o{ REVIEWS : writes
    HOTELS ||--o{ REVIEWS : receives
    RESERVATIONS ||--o| REVIEWS : "reviewed once"
    USERS ||--o{ FAVORITES : saves
    HOTELS ||--o{ FAVORITES : "saved as"
    HOTELS ||--o{ HOTEL_IMAGES : has
```

## Key rules in the database
- `users.email` is unique.
- `reservations.confirmation_code` is unique.
- `reviews.reservation_id` is unique, so each stay can be reviewed once; `rating` must be 1–5.
- `favorites` uses `(user_id, hotel_id)` as its primary key, so a hotel is saved once per user.
- Deleting a hotel deletes its photos and wishlist entries (`ON DELETE CASCADE`).
- The index `(room_id, check_in, check_out)` speeds up the overlap check for availability.
