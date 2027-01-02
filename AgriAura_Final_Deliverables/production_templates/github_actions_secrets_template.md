# GitHub Actions Secrets Migration Guide (Example Only)

Commit `ad31c71` included ephemeral CI-only `AGRIAURA_JWT_SECRET` test values directly inside the 4 workflow files. To harden CI:

1. In GitHub: **Repository → Settings → Secrets and variables → Actions → New repository secret**.
2. Create secret named `AGRIAURA_JWT_SECRET` with a freshly generated random 64-hex string (`openssl rand -hex 32`).
3. Replace the literal `AGRIAURA_JWT_SECRET:` env value in each workflow:
   - `.github/workflows/1-mobile-testing.yml`
   - `.github/workflows/2-website-testing.yml`
   - `.github/workflows/3-security-testing.yml`
   - `.github/workflows/4-performance-testing.yml`
   with:
   ```yaml
   env:
     AGRIAURA_JWT_SECRET: ${{ secrets.AGRIAURA_JWT_SECRET }}
   ```
4. Never reuse the CI secret in production.
