# Grievance Platform: Backend

    npm install
    cp .env.example .env
    npm test
    npm run dev

Base URL: http://localhost:5000/api

Success: { "success": true, "message": "...", "data": {}, "meta": {} }  (meta is optional)
Error:   { "success": false, "message": "...", "errors": [] }           (errors is optional)

## Database
Set MONGO_URI in .env (include a database name, e.g. .../grievance?...), then:

    npm run seed:departments
    npm run dev

Set TEST_MONGO_URI to also run the database tests.

## API reference and Postman
- Reference: docs/API.md
- Collection: postman/grievance-platform.postman_collection.json (set adminEmail and adminPassword, then run in order)
- It creates test records, so point the server at a test database first.
- Command line: npx newman@6 run postman/grievance-platform.postman_collection.json --env-var adminEmail=... --env-var adminPassword=...
