# Modules

Each folder here is one installed module. `npm run module:sync` wires them into the app.

```
<name>/
├── module.json     name, dependsOn, schemas, routes, pages
├── permissions.ts  default export: permission list (optional)
├── menu.ts         default export: sidebar entries (optional)
├── contracts.ts    Zod schemas and types shared by server and UI
├── server/         schema, repository, service, controller, validator, routes
├── ui/             apis, hooks, components
└── pages/          page components, mounted into src/app by module:sync
```

## Rules

- `_generated/` and the generated `page.tsx` files are written by the script. Do not edit them; commit them.
- `ui/` and `contracts.ts` must not import server code (enforced by ESLint).
- `server/schema.ts` must use relative imports for other tables, because drizzle-kit does not resolve `@/`.
- A module that imports from another module lists it in `dependsOn`.
- Modules do not ship migrations. After adding or removing one, run `npm run db:generate`,
  review the SQL (removing a module produces `DROP TABLE`), then `npm run db:migrate`.
- New permission keys must also be inserted into the `permissions` table of an existing database.
