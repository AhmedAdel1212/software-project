# Sequence Diagrams

## 1. Log in (Feature 2)

```mermaid
sequenceDiagram
    actor U as User
    participant P as login.html / auth.js
    participant A as Express API (routes/auth.js)
    participant DB as MySQL

    U->>P: Enter e-mail and password
    P->>A: POST /login {email, password}
    A->>DB: SELECT user WHERE email = ?
    DB-->>A: user row (hashed password, role)
    A->>A: bcrypt.compare(password, hash)
    alt correct password
        A->>A: sign JWT (id, role, expiry)
        A-->>P: 200 {token, user}
        P->>P: save token in localStorage
        P-->>U: redirect, navbar shows "Hi, name"
    else wrong password
        A-->>P: 401 Invalid email or password
        P-->>U: show error
    end
```

## 2. Check availability and book a room (Features 1 and 3)

```mermaid
sequenceDiagram
    actor U as User
    participant P as hotel-details / booking page
    participant A as Express API
    participant M as middleware/auth.js
    participant DB as MySQL

    U->>P: Choose check-in and check-out
    P->>A: GET /hotels/:id/rooms?check_in&check_out
    A->>DB: rooms + overlapping reservations
    DB-->>A: rooms with availability
    A-->>P: list of rooms (available / booked)
    U->>P: Book an available room
    P->>A: POST /reservations (Bearer token)
    A->>M: authenticate
    M-->>A: req.user
    A->>DB: check overlap again, calculate nights x price
    alt room is free
        A->>DB: INSERT reservation with confirmation code
        A-->>P: 201 reservation
        P-->>U: show confirmation
    else overlapping booking
        A-->>P: 409 room already booked
        P-->>U: show error
    end
```

## 3. Cancel a reservation (Feature 4)

```mermaid
sequenceDiagram
    actor U as User
    participant P as reservations.html
    participant A as Express API (routes/reservations.js)
    participant DB as MySQL

    U->>P: Open My Reservations
    P->>A: GET /reservations/me (Bearer token)
    A->>DB: SELECT reservations WHERE user_id = ?
    A-->>P: Upcoming / Past / Cancelled
    U->>P: Click Cancel
    P->>A: PATCH /reservations/:id/cancel
    A->>DB: UPDATE status = 'Cancelled', cancelled_at = NOW() WHERE id = ? AND user_id = ? AND before check-in
    alt allowed
        A-->>P: 200 Reservation cancelled
        P-->>U: moves to Cancelled tab
    else not allowed
        A-->>P: 400 / 404 message
        P-->>U: show error
    end
```

## 4. Write a review (Feature 6)

```mermaid
sequenceDiagram
    actor U as User
    participant P as reservations / hotel page
    participant A as Express API (routes/reviews.js)
    participant DB as MySQL

    U->>P: Rate 1-5 and write a comment
    P->>A: POST /reviews {reservation_id, rating, comment}
    A->>DB: Is this the user's completed, non-cancelled stay?
    alt allowed and not reviewed yet
        A->>DB: INSERT review
        A->>DB: UPDATE hotels.rating = AVG(reviews.rating)
        A-->>P: 201 Thank you for your review!
    else not allowed
        A-->>P: 400 / 409 message
    end
```
