# Use Case Diagram

Actors: **Guest** (not logged in), **User** (logged in), **Admin**.
A User can do everything a Guest can, and an Admin can do everything a User can.

```mermaid
flowchart LR
    Guest([Guest])
    User([User])
    Admin([Admin])

    subgraph TravelGo
        UC1(Register)
        UC2(Log in / Log out)
        UC3(Search and filter hotels)
        UC4(Sort hotels)
        UC5(View hotel details and gallery)
        UC6(Check room availability)
        UC7(Book a room)
        UC8(View booking history)
        UC9(Cancel a reservation)
        UC10(View and print voucher)
        UC11(Write a review)
        UC12(Save hotel to wishlist)
        UC13(Manage hotels and rooms)
        UC14(Manage hotel photos)
        UC15(View all reservations)
        UC16(View statistics)
    end

    Guest --> UC1
    Guest --> UC2
    Guest --> UC3
    Guest --> UC4
    Guest --> UC5
    Guest --> UC6

    User --> UC7
    User --> UC8
    User --> UC9
    User --> UC10
    User --> UC11
    User --> UC12

    Admin --> UC13
    Admin --> UC14
    Admin --> UC15
    Admin --> UC16

    User -. inherits .-> Guest
    Admin -. inherits .-> User
```

| Use case | Actor | Feature |
|---|---|---|
| Register, Log in / Log out | Guest | #2 |
| Search, filter and sort hotels | Guest | #5 |
| View hotel details and gallery | Guest | #8 |
| Check room availability | Guest | #1 |
| Book a room | User | #3 |
| View booking history, cancel a reservation | User | #4 |
| View and print voucher | User | #7 |
| Write a review | User | #6 |
| Save hotel to wishlist | User | #9 |
| Manage hotels, rooms, photos; view reservations and statistics | Admin | #10 |
