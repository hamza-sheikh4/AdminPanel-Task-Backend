# Project Backend — Developer Guide

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express 4.17.1
- **Database:** MongoDB + Mongoose 5.9.18
- **Real-time:** Socket.IO 2.3.0
- **Auth:** JWT (`x-access-token` header), bcryptjs
- **Email:** Nodemailer (SMTP)
- **Uploads:** Multer (memoryStorage)
- **Validation:** express-validator
- **Routing:** express-group-routes

---

## Directory Structure

```
node_structure/
├── server.js                          # Entry point
├── bootstrap/
│   ├── app.js                         # Express setup (CORS, middleware, route mounting)
│   ├── autoload.js                    # Bootstrap loader
│   └── cache/services.js             # Auto-loads all models from app/Models/
├── config/
│   ├── app.js                         # Port, env, debug, app key
│   ├── database.js                    # MongoDB connection config
│   ├── constants.js                   # App-wide constants (JWT, roles, file size, etc.)
│   ├── mail.js                        # SMTP mail config
│   ├── services.js                    # Third-party service credentials
│   └── filesystems.js                 # File storage config
├── routes/
│   ├── api.js                         # REST routes → mounted at /api/v1
│   ├── web.js                         # Web routes → mounted at /web
│   └── socket.js                      # Socket.IO event handlers
├── app/
│   ├── Models/                        # Mongoose models (auto-loaded)
│   ├── Http/
│   │   ├── Controllers/v1/            # Business logic per resource
│   │   ├── Middleware/                # Express middleware
│   │   └── Requests/                  # express-validator rule sets
│   ├── Traits/                        # Shared/reusable helpers
│   │   ├── ApiResponser.js            # Standard response format
│   │   ├── SendEmail.js               # Email sending wrapper
│   │   └── Types/                     # Enums and constants
│   └── Exceptions/Handler.js          # Global error handling
├── public/uploads/                    # User uploaded files
└── resources/views/emails/            # EJS email templates
```

---

## Code Style

| Rule | Convention |
|---|---|
| Indentation | 2 spaces |
| Quotes | Single quotes |
| Semicolons | Always |
| Strict mode | `'use strict'` at top of every file |
| Variables | camelCase |
| Constants | SCREAMING_SNAKE_CASE |
| Models / Classes | PascalCase |
| Export pattern | `let o = {}` → attach methods → `module.exports = o` |

---

## Patterns to Follow

### Controller
```js
'use strict'

let json = require('../../../Traits/ApiResponser');

let o = {}

o.index = async (req, res, next) => {
  try {
    // logic here
    json.successResponse(res, data)
  } catch (e) {
    next(e)
  }
}

module.exports = o;
```

### Route File
```js
'use strict'

const express = require('express');
require('express-group-routes');

const authCtrl = require('../app/Http/Controllers/v1/AuthController');
const resourceCtrl = require('../app/Http/Controllers/v1/ResourceController');

const app = express.Router();

app.group("/resource", (Route) => {
  Route.get("/", authCtrl.authenticate, resourceCtrl.index);
  Route.post("/", authCtrl.authenticate, resourceCtrl.store);
  Route.put("/:id", authCtrl.authenticate, resourceCtrl.update);
  Route.delete("/:id", authCtrl.authenticate, resourceCtrl.destroy);
});

module.exports = app;
```

### Model
```js
'use strict'

const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true });

mongoose.model('ResourceName', schema);
```

### Section Comments
```js
/*
|--------------------------------------------------------------------------
| Section Name
|--------------------------------------------------------------------------
| Brief description of what this section does.
|
*/
```

---

## Response Format

All responses go through `app/Traits/ApiResponser.js`:

```js
// Success
json.successResponse(res, data)              // 200 → { data: ... }
json.successResponse(res, data, 201)         // 201 → { data: ... }

// Error
json.errorResponse(res, 'Not found', 404)    // → { error: '...', code: 404 }
json.errorResponse(res, 'Server Error')      // → { error: '...', code: 500 }
```

---

## Authentication

- JWT sent by client in header: `x-access-token`
- Verified by `AuthController.authenticate` middleware
- Decoded payload available as `req.decoded` (`_id`, `username`, `email`, `role`)
- Token expiry: 30 days

---

## Adding a New Resource

1. **Model** → `app/Models/ResourceName.js`
2. **Controller** → `app/Http/Controllers/v1/ResourceController.js`
3. **Validator** (optional) → `app/Http/Requests/ResourceValidator.js`
4. **Routes** → add group to `routes/api.js`

Models are auto-loaded — no manual require needed in server.js.

---

## Environment Variables

Copy `.env-example` to `.env` and fill in values:

```
PORT=3000
NODE_ENV=local
APP_KEY=your_secret_key

DB_HOST=localhost
DB_PORT=27017
DB_DATABASE=node_structure
DB_USERNAME=root
DB_PASSWORD=root

MAIL_HOST=smtp.gmail.com
MAIL_PORT=465
MAIL_USERNAME=your@email.com
MAIL_PASSWORD=secret
```

---

## Running the Project

```bash
npm install
cp .env-example .env   # fill in your values
npm start              # node server.js
```
