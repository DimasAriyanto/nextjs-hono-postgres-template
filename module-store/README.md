# Module store

Modules that are available but not installed. Nothing here is compiled or linted.

```bash
npm run module:list
npm run module:add <name>       # moves the folder into src/modules and wires it up
npm run module:remove <name>    # moves it back here
```

See [src/modules/README.md](../src/modules/README.md) for the module layout and rules.
