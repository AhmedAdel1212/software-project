# Activity Diagram: from search to voucher

```mermaid
flowchart TD
    A([Start]) --> B[Open home page]
    B --> C[Enter city, dates and guests]
    C --> D[View hotels list]
    D --> E{Use filters or sorting?}
    E -- Yes --> F[Apply price / rating / guests filter and sort]
    F --> D
    E -- No --> G[Open hotel details]
    G --> H[Choose check-in and check-out]
    H --> I{Dates valid?}
    I -- No --> H
    I -- Yes --> J[See available and booked rooms]
    J --> K{Room available?}
    K -- No --> H
    K -- Yes --> L{Logged in?}
    L -- No --> M[Log in or register]
    M --> N
    L -- Yes --> N[Booking summary with live total price]
    N --> O[Confirm booking]
    O --> P{Server: still free?}
    P -- No --> J
    P -- Yes --> Q[Reservation saved with confirmation code]
    Q --> R[Show confirmation / printable voucher]
    R --> S{Cancel before check-in?}
    S -- Yes --> T[Status = Cancelled, kept in history]
    S -- No --> U[Stay completed]
    U --> V[Write a review, hotel rating updated]
    T --> Z([End])
    V --> Z
```
