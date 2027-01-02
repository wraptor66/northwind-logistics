# Tri-Solver verification baseline

The untouched default branch must pass all three Tri-Solver verification gates before automated deliveries run:

1. **Gate 1 — build and tests:** `dotnet build`, `dotnet test`, `npm run build`, and Vitest with coverage.
2. **Gate 2 — symbolic and property invariants.**
3. **Gate 3 — blast radius.**

## Gate 1 commands

Run these from the repository root unless noted.

```bash
dotnet build backend/NorthwindLogistics.Api.csproj
dotnet test tests/NorthwindLogistics.Api.Tests/NorthwindLogistics.Api.Tests.csproj

cd frontend
npm ci
npm run build
npx vitest run --coverage
```

`npm run build` runs `tsc -b` and `vite build`. Vitest, `@vitest/coverage-v8`, and related `@vitest/*` packages must stay on one matching version.

## Shared rounding helpers

New weight rounding and conversion code must reuse these helpers instead of reinventing midpoint rounding or pound/kilogram conversion:

- Backend: `backend/Utilities/WeightConversion.cs` — `WeightConversion.RoundTo2AwayFromZero`, `WeightConversion.LbToKg`, `WeightConversion.KgToLb`
- Frontend: `frontend/src/utils/rounding.ts` — `roundTo2AwayFromZero`, `lbToKg`, `kgToLb`

Both implementations round to 2 decimal places with midpoint rounding away from zero and use the exact pound factor `0.45359237`.
