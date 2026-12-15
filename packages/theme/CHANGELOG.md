# Changelog

## [2.1.0](https://github.com/dnpm-dip/portal/compare/v2.1.0...v2.1.0) (2026-12-15)


### Features

* **admin:** group the record pages like authup's console ([#1399](https://github.com/dnpm-dip/portal/issues/1399)) ([de3c6b9](https://github.com/dnpm-dip/portal/commit/de3c6b94b9f206c39ea625628460061aa96d18a4))
* bump authup to beta.79 and vuecs to 4, adopt their new features ([#1396](https://github.com/dnpm-dip/portal/issues/1396)) ([da90fde](https://github.com/dnpm-dip/portal/commit/da90fde6f230b8d50b6708940a3d65f8c65ff4db))
* show the query filters in one panel ([#1398](https://github.com/dnpm-dip/portal/issues/1398)) ([87edc87](https://github.com/dnpm-dip/portal/commit/87edc878b7fd21da5fe6ff26e778053f160ea994))


### Bug Fixes

* **deps:** bump the minorandpatch group with 3 updates ([#1391](https://github.com/dnpm-dip/portal/issues/1391)) ([e074528](https://github.com/dnpm-dip/portal/commit/e074528f8192cb7eedcd7dff7737e312b447e523))
* **deps:** bump the minorandpatch group with 6 updates ([#1387](https://github.com/dnpm-dip/portal/issues/1387)) ([e168f75](https://github.com/dnpm-dip/portal/commit/e168f7501dd5c4080a1ef26ebd8c77755924d5b1))

## [2.1.0](https://github.com/dnpm-dip/portal/compare/v2.0.0...v2.1.0) (2026-12-02)


### ⚠ BREAKING CHANGES

* http-kit no longer exports BaseAPI and BaseAPIContext; import them from hapic.

### Features

* update dependencies and adopt upstream features ([#1365](https://github.com/dnpm-dip/portal/issues/1365)) ([5ff9d65](https://github.com/dnpm-dip/portal/commit/5ff9d65b76697316d839084b2086d53c3c9cdaf4))


### Bug Fixes

* **deps:** bump ilingo, validup and vuecs packages ([#1369](https://github.com/dnpm-dip/portal/issues/1369)) ([5563870](https://github.com/dnpm-dip/portal/commit/5563870a423a1c6d83cad4a85981be49142f708e)), closes [#1368](https://github.com/dnpm-dip/portal/issues/1368)

## [2.0.0](https://github.com/dnpm-dip/portal/compare/v1.35.0...v2.0.0) (2026-11-10)


### ⚠ BREAKING CHANGES

* **ui:** retire Bootstrap-compat layer for VC components + Tailwind ([#1243](https://github.com/dnpm-dip/portal/issues/1243))
* **ui:** @dnpm-dip/core no longer exports DNav and the nav helper module.

### Features

* migrate UI to rapiq v2 and [@authup](https://github.com/authup) beta.54 ([#1270](https://github.com/dnpm-dip/portal/issues/1270)) ([a5e3c4c](https://github.com/dnpm-dip/portal/commit/a5e3c4c7077a592bd0b57705d86d1efb9b84a921)), closes [#1269](https://github.com/dnpm-dip/portal/issues/1269)
* **portal:** OAuth2 authorization-code (PKCE) login ([#1252](https://github.com/dnpm-dip/portal/issues/1252)) ([2070f24](https://github.com/dnpm-dip/portal/commit/2070f248178ce2780f243674342fb3621a079e3a))
* **ui:** migrate to vuecs new majors + Tailwind v4 + validup-vue + authup beta.44 ([#1219](https://github.com/dnpm-dip/portal/issues/1219)) ([8091031](https://github.com/dnpm-dip/portal/commit/8091031e9609bfeb64dc8676eb5b2af5bd8959f7))


### Bug Fixes

* bump authup to v1.0.0-beta.71 and mount alert dialog provider ([#1333](https://github.com/dnpm-dip/portal/issues/1333)) ([0e14e29](https://github.com/dnpm-dip/portal/commit/0e14e29650ded45af710834ae691ff8d7c4fb630))
* bump authup to v1.0.0-beta.72 and resolve realm-owned permissions ([#1338](https://github.com/dnpm-dip/portal/issues/1338)) ([235127f](https://github.com/dnpm-dip/portal/commit/235127fb95acdaf295037b380986d868ba33b77e))
* **deps:** bump [@authup](https://github.com/authup) packages to v1.0.0-beta.52 ([#1258](https://github.com/dnpm-dip/portal/issues/1258)) ([e219630](https://github.com/dnpm-dip/portal/commit/e219630951624999527deb45da1587b3e10d2b5d))
* **deps:** bump @authup/* to 1.0.0-beta.50 + hapic v3 ([#1244](https://github.com/dnpm-dip/portal/issues/1244)) ([04af2e5](https://github.com/dnpm-dip/portal/commit/04af2e502112e48cdcfada2f704d0c401f789272))
* **deps:** bump @authup/* to 1.0.0-beta.59 ([fb1d7dd](https://github.com/dnpm-dip/portal/commit/fb1d7dd577db0aeff6ac5af8df58b91b029bc857))
* **deps:** bump @authup/* to 1.0.0-beta.62 and validup to 2.x ([8aab0d2](https://github.com/dnpm-dip/portal/commit/8aab0d2a924203cff96ba5626226328aff8b2ed2))
* **deps:** bump authup packages to v1.0.0-beta.67 ([#1314](https://github.com/dnpm-dip/portal/issues/1314)) ([e251ed8](https://github.com/dnpm-dip/portal/commit/e251ed8986aad42f48aeaa7b36f03a6d3ee8336a))
* **deps:** bump authup to v1.0.0-beta.74 and require Node.js 26 ([2ef6c7e](https://github.com/dnpm-dip/portal/commit/2ef6c7e8b6ca9e2ab8cf72e6493462390823bfec))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#1289](https://github.com/dnpm-dip/portal/issues/1289)) ([f0bf409](https://github.com/dnpm-dip/portal/commit/f0bf409191ef55bc89032e7503cb414770211ce7))
* **deps:** bump the minorandpatch group across 1 directory with 23 updates ([#1251](https://github.com/dnpm-dip/portal/issues/1251)) ([b35fe1d](https://github.com/dnpm-dip/portal/commit/b35fe1d709213f0d42c70984311db3121a4b0f31))
* **deps:** bump the minorandpatch group across 1 directory with 45 updates ([#1348](https://github.com/dnpm-dip/portal/issues/1348)) ([3be2638](https://github.com/dnpm-dip/portal/commit/3be263852ba16c8e41f37a8822ecba25f963f87e))
* migrate Authup integration to beta.68 ([#1318](https://github.com/dnpm-dip/portal/issues/1318)) ([d7e8983](https://github.com/dnpm-dip/portal/commit/d7e89838b662a1afe0e205338b91f86d69afb32c))


### Code Refactoring

* **ui:** retire Bootstrap-compat layer for VC components + Tailwind ([#1243](https://github.com/dnpm-dip/portal/issues/1243)) ([f8277e8](https://github.com/dnpm-dip/portal/commit/f8277e8021a341a77138e3376bac1e40316c27dd))
