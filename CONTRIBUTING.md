# Contributing

Bug reports and pull requests are welcome.

**Wrong or missing place?** Open an issue with what you searched for, what you got and what you expected. If the place is wrong on [OpenStreetMap](https://www.openstreetmap.org) itself, fixing it there helps everyone.

**Changing code?**

```bash
npm install
npm run typecheck
npm test
npm run build
```

Tests must not call the live search server. Add a trimmed real answer to `test/fixtures.ts` instead.
