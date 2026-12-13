# MSAL security update

The publishing toolchain now uses Azure Identity 4.14.1 with MSAL Node 7.2.4.
[Azure Identity 4.14.1](https://github.com/Azure/azure-sdk-for-js/blob/%40azure%2Fidentity_4.14.1/sdk/identity/identity/CHANGELOG.md)
supports the upstream fix for [GHSA-xcx6-jx8p-x3h5](https://github.com/advisories/GHSA-xcx6-jx8p-x3h5).
The v5 release retires the previous patch for 6.0.1 and its audit exception.

Run `pnpm run check:dependency-security` to exercise the CommonJS and ES module
builds resolved from the installed VS Code publishing client. The tests use a
mock provider to check endpoint selection, state validation and ordinary sign-in
behavior. They also verify that the audit rejects incomplete or inconsistent reports.

Run `pnpm run audit:dependencies` for the live registry check. Every advisory
at low severity or above blocks publication. Remove the Azure Identity override
once all consumers require a compatible version containing the fix.
