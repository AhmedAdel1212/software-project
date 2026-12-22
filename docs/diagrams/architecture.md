# System Architecture

TravelGo uses a classic three-tier architecture: browser (presentation), Express API (application) and MySQL (data).

```mermaid
flowchart LR
    subgraph Client["Browser"]
        Pages["HTML pages<br/>Frontend/*.html"]
        JS["Page scripts<br/>config.js, nav.js, hotels.js, ..."]
        LS[("localStorage<br/>JWT token")]
        Pages --- JS
        JS --- LS
    end

    subgraph Server["Node.js + Express (server.js)"]
        Static["Static files<br/>Frontend/"]
        MW["middleware/auth.js<br/>authenticate, requireAdmin"]
        R["routes/<br/>auth, hotels, reservations, reviews,<br/>vouchers, favorites, images, admin"]
        U["utils/<br/>jwt, dates, availability,<br/>confirmationCode"]
        Pool["db.js<br/>mysql2 connection pool"]
        R --> MW
        R --> U
        R --> Pool
    end

    subgraph Data["MySQL 8"]
        DB[("travelgo database<br/>7 tables")]
    end

    Ext["Unsplash<br/>(hotel photos)"]

    Pages -- "GET pages" --> Static
    JS -- "fetch() JSON + Bearer token" --> R
    Pool -- SQL --> DB
    Pages -. images .-> Ext
```

## Deployment view

```mermaid
flowchart LR
    Dev["Developer"] -- "push / pull request" --> GH["GitHub repository"]
    GH -- "GitHub Actions" --> CI["Tests (CI)"]
    CI -- "deploy on merge to main" --> Host["Cloud web app<br/>(Node.js)"]
    Host --> CloudDB[("Cloud MySQL")]
    Users["Users' browsers"] --> Host
```

## How a request flows
1. The browser loads a page such as `hotels.html` from the Express server.
2. The page script calls the API with `fetch()`, adding `Authorization: Bearer <token>` when the user is logged in.
3. `middleware/auth.js` checks the token for protected routes, and the role for admin routes.
4. The route file validates the input, runs parameterized SQL through the connection pool, and returns JSON.
5. The page script shows the result.
