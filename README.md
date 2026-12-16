# RESTaurant

A small restaurant-ordering backend built as independent microservices behind an API gateway, with JWT-based authentication and MongoDB (via Mongoose) for storage.

## Architecture

```
                 ┌───────────────┐
  client ──────▶ │  API Gateway  │  (port 5000)
                 └───────┬───────┘
          ┌──────────────┼──────────────┐
          ▼               ▼              ▼
   /user            /customer       /restaurant
┌──────────────┐ ┌─────────────┐ ┌──────────────────┐
│ userMicro-   │ │ customer-   │ │ restaurant-       │
│ service      │ │ Microservice│ │ Microservice      │
│ (port 3000)  │ │ (port 3002) │ │ (port 3001)       │
└──────────────┘ └─────────────┘ └──────────────────┘
        │                │                  │
        └────────────────┴──────────────────┘
                   shared MongoDB
```

- **apiGateway** — reverse proxy that routes `/user`, `/customer`, and `/restaurant` requests to the matching microservice.
- **userMicroservice** — registration and login for both customers and restaurants; issues JWTs.
- **customerMicroservice** — browsing restaurants/menus and placing, viewing, and cancelling orders (customer-facing).
- **restaurantMicroservice** — managing a restaurant's own menu and viewing its incoming orders (restaurant-facing).

Each microservice owns its own copy of the Mongoose models it needs but they all read/write the same underlying MongoDB collections, so this is a "shared database" style of microservices rather than services with fully private data.

## Prerequisites

- Node.js 18+
- A MongoDB instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

## Setup

Each service is configured independently via its own `.env` file. For every service, copy the example file and fill in real values:

```bash
cp apiGateway/.env.example apiGateway/.env
cp userMicroservice/.env.example userMicroservice/.env
cp customerMicroservice/.env.example customerMicroservice/.env
cp restaurantMicroservice/.env.example restaurantMicroservice/.env
```

**Important:** `JWT_SECRET` must be the **same value** in `userMicroservice/.env`, `customerMicroservice/.env`, and `restaurantMicroservice/.env` — `userMicroservice` signs tokens and the other two verify them.

## Running

Start each service in its own terminal (order doesn't matter, but the gateway is only useful once the others are up):

```bash
cd userMicroservice && ./start.sh
cd customerMicroservice && ./start.sh
cd restaurantMicroservice && ./start.sh
cd apiGateway && ./start.sh
```

Each `start.sh` just runs `npm install` followed by `node index.js`.

## API overview

All routes below go through the gateway (`http://localhost:5000`), which strips/forwards the prefix to the right service.

### Auth (`/user`)
| Method | Path | Description |
|---|---|---|
| POST | `/user/customer/register` | Register a new customer |
| POST | `/user/customer/login` | Log in as a customer, returns a JWT |
| POST | `/user/restaurant/register` | Register a new restaurant |
| POST | `/user/restaurant/login` | Log in as a restaurant, returns a JWT |

### Customer (`/customer`, requires `Authorization: Bearer <token>` for a customer)
| Method | Path | Description |
|---|---|---|
| GET | `/customer/restaurants` | List all restaurants |
| GET | `/customer/restaurants/:restaurantId/menu` | View a restaurant's menu |
| POST | `/customer/orders` | Place an order |
| GET | `/customer/orders/details/:orderId` | View one of your orders |
| DELETE | `/customer/orders/cancel/:orderId` | Cancel one of your orders |

### Restaurant (`/restaurant`, requires `Authorization: Bearer <token>` for a restaurant)
| Method | Path | Description |
|---|---|---|
| POST | `/restaurant/menu` | Add a menu item |
| GET | `/restaurant/menu` | List your own menu items |
| PUT | `/restaurant/menu/:id` | Update a menu item |
| GET | `/restaurant/orders` | List incoming orders |

## Known limitations

This is a learning/portfolio project, not production-hardened:
- No request validation library (e.g. no schema validation on request bodies beyond basic checks).
- No rate limiting, logging middleware, or centralized error handling.
- Services share a database rather than owning private data stores, which is a simplification of "real" microservice isolation.
