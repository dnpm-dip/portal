# @dnpm-dip/portal

## [2.1.0](https://github.com/dnpm-dip/portal/compare/v2.1.0...v2.1.0) (2026-12-23)


### Features

* **admin:** group the record pages like authup's console ([#1399](https://github.com/dnpm-dip/portal/issues/1399)) ([de3c6b9](https://github.com/dnpm-dip/portal/commit/de3c6b94b9f206c39ea625628460061aa96d18a4))
* bump authup to beta.79 and vuecs to 4, adopt their new features ([#1396](https://github.com/dnpm-dip/portal/issues/1396)) ([da90fde](https://github.com/dnpm-dip/portal/commit/da90fde6f230b8d50b6708940a3d65f8c65ff4db))
* show the query filters in one panel ([#1398](https://github.com/dnpm-dip/portal/issues/1398)) ([87edc87](https://github.com/dnpm-dip/portal/commit/87edc878b7fd21da5fe6ff26e778053f160ea994))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#1412](https://github.com/dnpm-dip/portal/issues/1412)) ([8fbd597](https://github.com/dnpm-dip/portal/commit/8fbd597e13b8c8dd930245de9dd787b0b0d69a74))
* **deps:** bump the minorandpatch group with 3 updates ([#1391](https://github.com/dnpm-dip/portal/issues/1391)) ([e074528](https://github.com/dnpm-dip/portal/commit/e074528f8192cb7eedcd7dff7737e312b447e523))
* **deps:** bump the minorandpatch group with 6 updates ([#1387](https://github.com/dnpm-dip/portal/issues/1387)) ([e168f75](https://github.com/dnpm-dip/portal/commit/e168f7501dd5c4080a1ef26ebd8c77755924d5b1))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/kit bumped from ^2.1.0 to ^2.1.1

## [2.1.0](https://github.com/dnpm-dip/portal/compare/v2.0.0...v2.1.0) (2026-12-02)


### ⚠ BREAKING CHANGES

* http-kit no longer exports BaseAPI and BaseAPIContext; import them from hapic.

### Features

* adopt runtime features from hapic, authup, vuecs, ilingo and nuxt ([#1381](https://github.com/dnpm-dip/portal/issues/1381)) ([61883eb](https://github.com/dnpm-dip/portal/commit/61883eb3c9fab86092232367ddbb1b909921d140))
* update dependencies and adopt upstream features ([#1365](https://github.com/dnpm-dip/portal/issues/1365)) ([5ff9d65](https://github.com/dnpm-dip/portal/commit/5ff9d65b76697316d839084b2086d53c3c9cdaf4))


### Bug Fixes

* **deps:** bump ilingo, validup and vuecs packages ([#1369](https://github.com/dnpm-dip/portal/issues/1369)) ([5563870](https://github.com/dnpm-dip/portal/commit/5563870a423a1c6d83cad4a85981be49142f708e)), closes [#1368](https://github.com/dnpm-dip/portal/issues/1368)
* follow-ups from the upstream-feature adoptions ([#1382](https://github.com/dnpm-dip/portal/issues/1382)) ([d5bdca9](https://github.com/dnpm-dip/portal/commit/d5bdca9e9f1bd4cd5fbfb2288fdbc253561e6abc))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/http-kit bumped from ^2.0.0 to ^2.1.0
    * @dnpm-dip/kit bumped from ^2.0.0 to ^2.1.0
    * @dnpm-dip/mtb bumped from ^2.0.0 to ^2.1.0
    * @dnpm-dip/nuxt-kit bumped from ^2.0.0 to ^2.1.0
    * @dnpm-dip/rd bumped from ^2.0.0 to ^2.1.0
    * @dnpm-dip/theme bumped from ^2.0.0 to ^2.1.0
    * @dnpm-dip/vue bumped from ^2.0.0 to ^2.1.0

## [2.0.0](https://github.com/dnpm-dip/portal/compare/v1.34.0...v2.0.0) (2026-11-10)


### ⚠ BREAKING CHANGES

* **ui:** retire Bootstrap-compat layer for VC components + Tailwind ([#1243](https://github.com/dnpm-dip/portal/issues/1243))
* **ui:** @dnpm-dip/core no longer exports DNav and the nav helper module.

### Features

* bump authup & common token hook ([26df00d](https://github.com/dnpm-dip/portal/commit/26df00dc87e3c07ec47d9268187d68cc975d0dca))
* migrate UI to rapiq v2 and [@authup](https://github.com/authup) beta.54 ([#1270](https://github.com/dnpm-dip/portal/issues/1270)) ([a5e3c4c](https://github.com/dnpm-dip/portal/commit/a5e3c4c7077a592bd0b57705d86d1efb9b84a921)), closes [#1269](https://github.com/dnpm-dip/portal/issues/1269)
* mvh changes ([#1045](https://github.com/dnpm-dip/portal/issues/1045)) ([910ad96](https://github.com/dnpm-dip/portal/commit/910ad96c153648807ba7a8f5bad5174ee4c0f363))
* **portal:** default the login flow to the admin-console client ([#1280](https://github.com/dnpm-dip/portal/issues/1280)) ([59402b8](https://github.com/dnpm-dip/portal/commit/59402b8820eb361d7156ce6e62d6589ccfe877cf))
* **portal:** move the account console link into the header ([#1290](https://github.com/dnpm-dip/portal/issues/1290)) ([cff7058](https://github.com/dnpm-dip/portal/commit/cff7058ebd0c15a466889b91663223c13c469a52))
* **portal:** OAuth2 authorization-code (PKCE) login ([#1252](https://github.com/dnpm-dip/portal/issues/1252)) ([2070f24](https://github.com/dnpm-dip/portal/commit/2070f248178ce2780f243674342fb3621a079e3a))
* **portal:** replace the settings area with the Authup account console ([8f98691](https://github.com/dnpm-dip/portal/commit/8f98691a6f30b1b4d19229b5d3cc1c99cb25f8b0))
* show total in response distribution bar ([#1123](https://github.com/dnpm-dip/portal/issues/1123)) ([b9c4daf](https://github.com/dnpm-dip/portal/commit/b9c4daf4c4c57dabd51bcdbaeff65aaac4d5e913))
* **ui:** migrate to vuecs new majors + Tailwind v4 + validup-vue + authup beta.44 ([#1219](https://github.com/dnpm-dip/portal/issues/1219)) ([8091031](https://github.com/dnpm-dip/portal/commit/8091031e9609bfeb64dc8676eb5b2af5bd8959f7))


### Bug Fixes

* bump authup to v1.0.0-beta.71 and mount alert dialog provider ([#1333](https://github.com/dnpm-dip/portal/issues/1333)) ([0e14e29](https://github.com/dnpm-dip/portal/commit/0e14e29650ded45af710834ae691ff8d7c4fb630))
* bump authup to v1.0.0-beta.72 and resolve realm-owned permissions ([#1338](https://github.com/dnpm-dip/portal/issues/1338)) ([235127f](https://github.com/dnpm-dip/portal/commit/235127fb95acdaf295037b380986d868ba33b77e))
* **deps:** bump (dev-) dependencies ([8184011](https://github.com/dnpm-dip/portal/commit/818401134f1f2ae35bd67efa31cc96bef25c654d))
* **deps:** bump [@authup](https://github.com/authup) packages to v1.0.0-beta.52 ([#1258](https://github.com/dnpm-dip/portal/issues/1258)) ([e219630](https://github.com/dnpm-dip/portal/commit/e219630951624999527deb45da1587b3e10d2b5d))
* **deps:** bump @authup/* to 1.0.0-beta.50 + hapic v3 ([#1244](https://github.com/dnpm-dip/portal/issues/1244)) ([04af2e5](https://github.com/dnpm-dip/portal/commit/04af2e502112e48cdcfada2f704d0c401f789272))
* **deps:** bump @authup/* to 1.0.0-beta.59 ([fb1d7dd](https://github.com/dnpm-dip/portal/commit/fb1d7dd577db0aeff6ac5af8df58b91b029bc857))
* **deps:** bump @authup/* to 1.0.0-beta.62 and validup to 2.x ([8aab0d2](https://github.com/dnpm-dip/portal/commit/8aab0d2a924203cff96ba5626226328aff8b2ed2))
* **deps:** bump authup packages to v1.0.0-beta.67 ([#1314](https://github.com/dnpm-dip/portal/issues/1314)) ([e251ed8](https://github.com/dnpm-dip/portal/commit/e251ed8986aad42f48aeaa7b36f03a6d3ee8336a))
* **deps:** bump authup to v1.0.0-beta.28 ([438a5a5](https://github.com/dnpm-dip/portal/commit/438a5a52e2ed1acbdbc01b838be6e722b46a97cd))
* **deps:** bump authup to v1.0.0-beta.74 and require Node.js 26 ([2ef6c7e](https://github.com/dnpm-dip/portal/commit/2ef6c7e8b6ca9e2ab8cf72e6493462390823bfec))
* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#1138](https://github.com/dnpm-dip/portal/issues/1138)) ([631a93e](https://github.com/dnpm-dip/portal/commit/631a93e9bde0bd6033b069efbe33178812af26c3))
* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1133](https://github.com/dnpm-dip/portal/issues/1133)) ([70e39dc](https://github.com/dnpm-dip/portal/commit/70e39dcda239a9036e27cf458071937b99aec523))
* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1152](https://github.com/dnpm-dip/portal/issues/1152)) ([ab4dab0](https://github.com/dnpm-dip/portal/commit/ab4dab0e888fbea0c37f7a9591fe7b822231d908))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#1174](https://github.com/dnpm-dip/portal/issues/1174)) ([308d434](https://github.com/dnpm-dip/portal/commit/308d434c583df1a96c04408db2ecbea81df4cc9a))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#1289](https://github.com/dnpm-dip/portal/issues/1289)) ([f0bf409](https://github.com/dnpm-dip/portal/commit/f0bf409191ef55bc89032e7503cb414770211ce7))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1067](https://github.com/dnpm-dip/portal/issues/1067)) ([5f6a7dc](https://github.com/dnpm-dip/portal/commit/5f6a7dc1bb5c03d2e462dc6b17692375f6cc3acb))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1078](https://github.com/dnpm-dip/portal/issues/1078)) ([021fa77](https://github.com/dnpm-dip/portal/commit/021fa774afd9c60fe53d612dbdd7caed7c9ef248))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1093](https://github.com/dnpm-dip/portal/issues/1093)) ([d713a24](https://github.com/dnpm-dip/portal/commit/d713a24131a2e7fcd3d125acdbe907c0ab3af392))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1325](https://github.com/dnpm-dip/portal/issues/1325)) ([2f912f2](https://github.com/dnpm-dip/portal/commit/2f912f221b16e3a22132a526a5fd46bece4fb258))
* **deps:** bump the minorandpatch group across 1 directory with 19 updates ([#1198](https://github.com/dnpm-dip/portal/issues/1198)) ([dec2a66](https://github.com/dnpm-dip/portal/commit/dec2a669520b16cd199abf5521566b86791b3f24))
* **deps:** bump the minorandpatch group across 1 directory with 20 updates ([#1121](https://github.com/dnpm-dip/portal/issues/1121)) ([3a29fb4](https://github.com/dnpm-dip/portal/commit/3a29fb462c2689452f762954c83e821e4ff86d05))
* **deps:** bump the minorandpatch group across 1 directory with 23 updates ([#1044](https://github.com/dnpm-dip/portal/issues/1044)) ([4f807e2](https://github.com/dnpm-dip/portal/commit/4f807e2b199c95778cc850aa0127843e8a01ca7f))
* **deps:** bump the minorandpatch group across 1 directory with 23 updates ([#1251](https://github.com/dnpm-dip/portal/issues/1251)) ([b35fe1d](https://github.com/dnpm-dip/portal/commit/b35fe1d709213f0d42c70984311db3121a4b0f31))
* **deps:** bump the minorandpatch group across 1 directory with 26 updates ([#1166](https://github.com/dnpm-dip/portal/issues/1166)) ([2949cab](https://github.com/dnpm-dip/portal/commit/2949cabfe88c4841f19347499c20b4297b24cf37))
* **deps:** bump the minorandpatch group across 1 directory with 28 updates ([#1245](https://github.com/dnpm-dip/portal/issues/1245)) ([ece6b99](https://github.com/dnpm-dip/portal/commit/ece6b99832e224052bc761959d8f289d43541406))
* **deps:** bump the minorandpatch group across 1 directory with 45 updates ([#1348](https://github.com/dnpm-dip/portal/issues/1348)) ([3be2638](https://github.com/dnpm-dip/portal/commit/3be263852ba16c8e41f37a8822ecba25f963f87e))
* **deps:** bump the minorandpatch group across 1 directory with 6 updates ([#1054](https://github.com/dnpm-dip/portal/issues/1054)) ([7c2b3b2](https://github.com/dnpm-dip/portal/commit/7c2b3b273bf99188eec7281862e97b4bb642b8f2))
* **deps:** bump the minorandpatch group across 1 directory with 8 updates ([#1145](https://github.com/dnpm-dip/portal/issues/1145)) ([91fc60a](https://github.com/dnpm-dip/portal/commit/91fc60ac778b6ad4fc675bf4907a9fd240fae646))
* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#1207](https://github.com/dnpm-dip/portal/issues/1207)) ([d66741b](https://github.com/dnpm-dip/portal/commit/d66741bc4faa9264b189401138e1a989f7c1be29))
* migrate Authup integration to beta.68 ([#1318](https://github.com/dnpm-dip/portal/issues/1318)) ([d7e8983](https://github.com/dnpm-dip/portal/commit/d7e89838b662a1afe0e205338b91f86d69afb32c))
* **portal:** send realm hint on OAuth2 authorize request ([3840594](https://github.com/dnpm-dip/portal/commit/3840594c661847cbbd255e1fd5182420f03c5168))


### Performance Improvements

* **portal:** bundle only the font awesome icons the UI references ([541cd6b](https://github.com/dnpm-dip/portal/commit/541cd6b5e36bf7986f4fc437013fe5a7f8b4d485)), closes [#1278](https://github.com/dnpm-dip/portal/issues/1278)


### Code Refactoring

* **ui:** retire Bootstrap-compat layer for VC components + Tailwind ([#1243](https://github.com/dnpm-dip/portal/issues/1243)) ([f8277e8](https://github.com/dnpm-dip/portal/commit/f8277e8021a341a77138e3376bac1e40316c27dd))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/http-kit bumped from ^0.0.0 to ^2.0.0
    * @dnpm-dip/kit bumped from ^0.0.0 to ^2.0.0
    * @dnpm-dip/mtb bumped from ^1.35.0 to ^2.0.0
    * @dnpm-dip/nuxt-kit bumped from ^1.28.1 to ^2.0.0
    * @dnpm-dip/rd bumped from ^1.34.0 to ^2.0.0
    * @dnpm-dip/theme bumped from ^1.35.0 to ^2.0.0
    * @dnpm-dip/vue bumped from ^1.35.0 to ^2.0.0

## [1.34.0](https://github.com/dnpm-dip/portal/compare/v1.33.0...v1.34.0) (2025-08-06)


### Features

* bump authup & common token hook ([26df00d](https://github.com/dnpm-dip/portal/commit/26df00dc87e3c07ec47d9268187d68cc975d0dca))
* migrated to authup v1.0.0-beta.25 ([d30b4d4](https://github.com/dnpm-dip/portal/commit/d30b4d4e1057aac9ecfafb2a95cedcce97866633))
* mvh changes ([#1045](https://github.com/dnpm-dip/portal/issues/1045)) ([910ad96](https://github.com/dnpm-dip/portal/commit/910ad96c153648807ba7a8f5bad5174ee4c0f363))
* provide settings page to modify user profile ([0fb0bde](https://github.com/dnpm-dip/portal/commit/0fb0bdec146ea3d6a7865c2aa1942db744a9f4af))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1067](https://github.com/dnpm-dip/portal/issues/1067)) ([5f6a7dc](https://github.com/dnpm-dip/portal/commit/5f6a7dc1bb5c03d2e462dc6b17692375f6cc3acb))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1078](https://github.com/dnpm-dip/portal/issues/1078)) ([021fa77](https://github.com/dnpm-dip/portal/commit/021fa774afd9c60fe53d612dbdd7caed7c9ef248))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1093](https://github.com/dnpm-dip/portal/issues/1093)) ([d713a24](https://github.com/dnpm-dip/portal/commit/d713a24131a2e7fcd3d125acdbe907c0ab3af392))
* **deps:** bump the minorandpatch group across 1 directory with 23 updates ([#1044](https://github.com/dnpm-dip/portal/issues/1044)) ([4f807e2](https://github.com/dnpm-dip/portal/commit/4f807e2b199c95778cc850aa0127843e8a01ca7f))
* **deps:** bump the minorandpatch group across 1 directory with 4 updates ([#1028](https://github.com/dnpm-dip/portal/issues/1028)) ([39f9053](https://github.com/dnpm-dip/portal/commit/39f905308671c52774cbc63f054e8cc57cdea3ef))
* **deps:** bump the minorandpatch group across 1 directory with 6 updates ([#1054](https://github.com/dnpm-dip/portal/issues/1054)) ([7c2b3b2](https://github.com/dnpm-dip/portal/commit/7c2b3b273bf99188eec7281862e97b4bb642b8f2))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.34.0 to ^1.35.0
    * @dnpm-dip/kit bumped from ^1.28.0 to ^1.28.1
    * @dnpm-dip/mtb bumped from ^1.34.0 to ^1.35.0
    * @dnpm-dip/rd bumped from ^1.33.0 to ^1.34.0

## [1.33.0](https://github.com/dnpm-dip/portal/compare/v1.32.0...v1.33.0) (2025-04-08)


### Features

* migrated to authup v1.0.0-beta.25 ([d30b4d4](https://github.com/dnpm-dip/portal/commit/d30b4d4e1057aac9ecfafb2a95cedcce97866633))
* provide settings page to modify user profile ([0fb0bde](https://github.com/dnpm-dip/portal/commit/0fb0bdec146ea3d6a7865c2aa1942db744a9f4af))


### Bug Fixes

* **deps:** bump bootstrap-vue-next ([#1014](https://github.com/dnpm-dip/portal/issues/1014)) ([9865190](https://github.com/dnpm-dip/portal/commit/98651905e4c5042c8efab71b00f5662cac6f935f))
* **deps:** bump bootstrap-vue-next in the minorandpatch group ([#1020](https://github.com/dnpm-dip/portal/issues/1020)) ([f84a8d8](https://github.com/dnpm-dip/portal/commit/f84a8d836873f60b9fa4a1977e4629f0801be38b))
* **deps:** bump the minorandpatch group across 1 directory with 3 updates ([#1023](https://github.com/dnpm-dip/portal/issues/1023)) ([fbfdebf](https://github.com/dnpm-dip/portal/commit/fbfdebf2a17c9b4a1eefe6cc220991494360efff))
* **deps:** bump the minorandpatch group across 1 directory with 4 updates ([#1028](https://github.com/dnpm-dip/portal/issues/1028)) ([39f9053](https://github.com/dnpm-dip/portal/commit/39f905308671c52774cbc63f054e8cc57cdea3ef))
* **deps:** bump the minorandpatch group with 3 updates ([#1024](https://github.com/dnpm-dip/portal/issues/1024)) ([488ad17](https://github.com/dnpm-dip/portal/commit/488ad179b8dce6a9f96b6ce860ffc80224c28157))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.33.0 to ^1.34.0
    * @dnpm-dip/kit bumped from ^1.27.1 to ^1.28.0
    * @dnpm-dip/mtb bumped from ^1.33.0 to ^1.34.0
    * @dnpm-dip/rd bumped from ^1.32.0 to ^1.33.0

## [1.32.0](https://github.com/dnpm-dip/portal/compare/v1.31.0...v1.32.0) (2025-03-31)


### Features

* initial loading animation for mtb & rd search form ([9b1066b](https://github.com/dnpm-dip/portal/commit/9b1066bae4fea1e72fdf7c9948c656f3ab95453d))
* validation portal ([#960](https://github.com/dnpm-dip/portal/issues/960)) ([1dce4a7](https://github.com/dnpm-dip/portal/commit/1dce4a7a447be6accc32c3ba3203614877082fee))


### Bug Fixes

* **deps:** bump authup to v1.0.0-beta.24 ([4b32e76](https://github.com/dnpm-dip/portal/commit/4b32e76f8ecb59f821c7a841e61c281837806926))
* **deps:** bump bootstrap-vue-next ([#1005](https://github.com/dnpm-dip/portal/issues/1005)) ([7987ba4](https://github.com/dnpm-dip/portal/commit/7987ba460b404af711981f06db323893879688bb))
* **deps:** bump bootstrap-vue-next ([#1014](https://github.com/dnpm-dip/portal/issues/1014)) ([9865190](https://github.com/dnpm-dip/portal/commit/98651905e4c5042c8efab71b00f5662cac6f935f))
* **deps:** bump bootstrap-vue-next in the minorandpatch group ([#1020](https://github.com/dnpm-dip/portal/issues/1020)) ([f84a8d8](https://github.com/dnpm-dip/portal/commit/f84a8d836873f60b9fa4a1977e4629f0801be38b))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#994](https://github.com/dnpm-dip/portal/issues/994)) ([dd35f9c](https://github.com/dnpm-dip/portal/commit/dd35f9c77f1e91105ea80d363c5d68bb864d9611))
* **deps:** bump the minorandpatch group across 1 directory with 3 updates ([#1023](https://github.com/dnpm-dip/portal/issues/1023)) ([fbfdebf](https://github.com/dnpm-dip/portal/commit/fbfdebf2a17c9b4a1eefe6cc220991494360efff))
* **deps:** bump the minorandpatch group with 3 updates ([#1024](https://github.com/dnpm-dip/portal/issues/1024)) ([488ad17](https://github.com/dnpm-dip/portal/commit/488ad179b8dce6a9f96b6ce860ffc80224c28157))
* rename DNPM:DIP to DIP in header/footer components ([aea67a3](https://github.com/dnpm-dip/portal/commit/aea67a3d7032b0c7c94a3465f81ed981b8ca7208))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.32.1 to ^1.33.0
    * @dnpm-dip/kit bumped from ^1.27.0 to ^1.27.1
    * @dnpm-dip/mtb bumped from ^1.32.0 to ^1.33.0
    * @dnpm-dip/rd bumped from ^1.31.0 to ^1.32.0

## [1.31.0](https://github.com/dnpm-dip/portal/compare/v1.30.0...v1.31.0) (2025-03-04)


### Features

* implemented prepared queries for mtb & rd ([#980](https://github.com/dnpm-dip/portal/issues/980)) ([d89a335](https://github.com/dnpm-dip/portal/commit/d89a33515b8b3cf291ae56174e01aaa94700dc55))
* initial loading animation for mtb & rd search form ([9b1066b](https://github.com/dnpm-dip/portal/commit/9b1066bae4fea1e72fdf7c9948c656f3ab95453d))
* validation portal ([#960](https://github.com/dnpm-dip/portal/issues/960)) ([1dce4a7](https://github.com/dnpm-dip/portal/commit/1dce4a7a447be6accc32c3ba3203614877082fee))


### Bug Fixes

* **deps:** bump authup to v1.0.0-beta.24 ([4b32e76](https://github.com/dnpm-dip/portal/commit/4b32e76f8ecb59f821c7a841e61c281837806926))
* **deps:** bump bootstrap-vue-next ([#1005](https://github.com/dnpm-dip/portal/issues/1005)) ([7987ba4](https://github.com/dnpm-dip/portal/commit/7987ba460b404af711981f06db323893879688bb))
* **deps:** bump bootstrap-vue-next ([#1014](https://github.com/dnpm-dip/portal/issues/1014)) ([9865190](https://github.com/dnpm-dip/portal/commit/98651905e4c5042c8efab71b00f5662cac6f935f))
* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#977](https://github.com/dnpm-dip/portal/issues/977)) ([8aefa8b](https://github.com/dnpm-dip/portal/commit/8aefa8ba0aff238e21fbf599e19f612456be8860))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#994](https://github.com/dnpm-dip/portal/issues/994)) ([dd35f9c](https://github.com/dnpm-dip/portal/commit/dd35f9c77f1e91105ea80d363c5d68bb864d9611))
* initialising rd search form ([bbb5f2e](https://github.com/dnpm-dip/portal/commit/bbb5f2e2f9a075be98f7c0ddcc5ad57957707479))
* rename DNPM:DIP to DIP in header/footer components ([aea67a3](https://github.com/dnpm-dip/portal/commit/aea67a3d7032b0c7c94a3465f81ed981b8ca7208))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.32.0 to ^1.32.1
    * @dnpm-dip/kit bumped from ^1.26.0 to ^1.27.0
    * @dnpm-dip/mtb bumped from ^1.31.0 to ^1.32.0
    * @dnpm-dip/rd bumped from ^1.30.0 to ^1.31.0

## [1.30.0](https://github.com/dnpm-dip/portal/compare/v1.29.0...v1.30.0) (2025-02-11)


### Features

* implemented prepared queries for mtb & rd ([#980](https://github.com/dnpm-dip/portal/issues/980)) ([d89a335](https://github.com/dnpm-dip/portal/commit/d89a33515b8b3cf291ae56174e01aaa94700dc55))
* initial loading animation for mtb & rd search form ([9b1066b](https://github.com/dnpm-dip/portal/commit/9b1066bae4fea1e72fdf7c9948c656f3ab95453d))
* mtb gene centric search ([#951](https://github.com/dnpm-dip/portal/issues/951)) ([9047772](https://github.com/dnpm-dip/portal/commit/904777203eee1e67e86d190d6186506a8b6138d9))
* redesigned form-tabs ([#962](https://github.com/dnpm-dip/portal/issues/962)) ([9f8dc8f](https://github.com/dnpm-dip/portal/commit/9f8dc8f39262e9898a404eba4b3f47a4cd4dc248))
* reorganized mtb query session view ([#938](https://github.com/dnpm-dip/portal/issues/938)) ([1621e45](https://github.com/dnpm-dip/portal/commit/1621e451de44ba0f7b28dfb00c571913fd60829d))
* validation portal ([#960](https://github.com/dnpm-dip/portal/issues/960)) ([1dce4a7](https://github.com/dnpm-dip/portal/commit/1dce4a7a447be6accc32c3ba3203614877082fee))


### Bug Fixes

* bump bootstrap-vue-next to v0.26.x ([ef95fab](https://github.com/dnpm-dip/portal/commit/ef95fab5e8c398100a9b1cfc23458271a3359a85))
* **deps:** bump authup to v1.0.0-beta.24 ([4b32e76](https://github.com/dnpm-dip/portal/commit/4b32e76f8ecb59f821c7a841e61c281837806926))
* **deps:** bump bootstrap-vue-next ([#1005](https://github.com/dnpm-dip/portal/issues/1005)) ([7987ba4](https://github.com/dnpm-dip/portal/commit/7987ba460b404af711981f06db323893879688bb))
* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#977](https://github.com/dnpm-dip/portal/issues/977)) ([8aefa8b](https://github.com/dnpm-dip/portal/commit/8aefa8ba0aff238e21fbf599e19f612456be8860))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#994](https://github.com/dnpm-dip/portal/issues/994)) ([dd35f9c](https://github.com/dnpm-dip/portal/commit/dd35f9c77f1e91105ea80d363c5d68bb864d9611))
* **deps:** bump the minorandpatch group across 1 directory with 21 updates ([#952](https://github.com/dnpm-dip/portal/issues/952)) ([9dd812f](https://github.com/dnpm-dip/portal/commit/9dd812f43074ed8af7bc92f8026178f1e6065d45))
* **deps:** bump the minorandpatch group across 1 directory with 5 updates ([#959](https://github.com/dnpm-dip/portal/issues/959)) ([3559031](https://github.com/dnpm-dip/portal/commit/355903122a882d66798781f5d908860c262a2a97))
* **deps:** bump the minorandpatch group with 2 updates ([#961](https://github.com/dnpm-dip/portal/issues/961)) ([99615ff](https://github.com/dnpm-dip/portal/commit/99615ff66ad298e5a6bb1c18148aa0be9d798263))
* initialising rd search form ([bbb5f2e](https://github.com/dnpm-dip/portal/commit/bbb5f2e2f9a075be98f7c0ddcc5ad57957707479))
* rename DNPM:DIP to DIP in header/footer components ([aea67a3](https://github.com/dnpm-dip/portal/commit/aea67a3d7032b0c7c94a3465f81ed981b8ca7208))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.31.0 to ^1.32.0
    * @dnpm-dip/kit bumped from ^1.25.0 to ^1.26.0
    * @dnpm-dip/mtb bumped from ^1.30.0 to ^1.31.0
    * @dnpm-dip/rd bumped from ^1.29.0 to ^1.30.0

## [1.29.0](https://github.com/dnpm-dip/portal/compare/v1.28.0...v1.29.0) (2025-01-09)


### Features

* adjusted code base to new version of authup dependencies ([1da44b8](https://github.com/dnpm-dip/portal/commit/1da44b8f2ab7d7ec29350d59e8319dfcb1db96d2))
* implemented prepared queries for mtb & rd ([#980](https://github.com/dnpm-dip/portal/issues/980)) ([d89a335](https://github.com/dnpm-dip/portal/commit/d89a33515b8b3cf291ae56174e01aaa94700dc55))
* mtb gene centric search ([#951](https://github.com/dnpm-dip/portal/issues/951)) ([9047772](https://github.com/dnpm-dip/portal/commit/904777203eee1e67e86d190d6186506a8b6138d9))
* redesigned form-tabs ([#962](https://github.com/dnpm-dip/portal/issues/962)) ([9f8dc8f](https://github.com/dnpm-dip/portal/commit/9f8dc8f39262e9898a404eba4b3f47a4cd4dc248))
* reorganized mtb query session view ([#938](https://github.com/dnpm-dip/portal/issues/938)) ([1621e45](https://github.com/dnpm-dip/portal/commit/1621e451de44ba0f7b28dfb00c571913fd60829d))


### Bug Fixes

* bump bootstrap-vue-next to v0.26.x ([ef95fab](https://github.com/dnpm-dip/portal/commit/ef95fab5e8c398100a9b1cfc23458271a3359a85))
* **deps:** bump @authup/client-web-kit ([#891](https://github.com/dnpm-dip/portal/issues/891)) ([182a546](https://github.com/dnpm-dip/portal/commit/182a546d5a577543771ca2cc6ee0470e865c9561))
* **deps:** bump @authup/core-kit from 1.0.0-beta.22 to 1.0.0-beta.23 ([#896](https://github.com/dnpm-dip/portal/issues/896)) ([7999069](https://github.com/dnpm-dip/portal/commit/799906912c6ad1728aca2516893b76ecea15cfb3))
* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#977](https://github.com/dnpm-dip/portal/issues/977)) ([8aefa8b](https://github.com/dnpm-dip/portal/commit/8aefa8ba0aff238e21fbf599e19f612456be8860))
* **deps:** bump the minorandpatch group across 1 directory with 21 updates ([#952](https://github.com/dnpm-dip/portal/issues/952)) ([9dd812f](https://github.com/dnpm-dip/portal/commit/9dd812f43074ed8af7bc92f8026178f1e6065d45))
* **deps:** bump the minorandpatch group across 1 directory with 5 updates ([#959](https://github.com/dnpm-dip/portal/issues/959)) ([3559031](https://github.com/dnpm-dip/portal/commit/355903122a882d66798781f5d908860c262a2a97))
* **deps:** bump the minorandpatch group with 2 updates ([#961](https://github.com/dnpm-dip/portal/issues/961)) ([99615ff](https://github.com/dnpm-dip/portal/commit/99615ff66ad298e5a6bb1c18148aa0be9d798263))
* **deps:** bump vue from 3.5.12 to 3.5.13 ([#907](https://github.com/dnpm-dip/portal/issues/907)) ([c191dcf](https://github.com/dnpm-dip/portal/commit/c191dcf4ee7002d8a670c4523f5db01e20865de3))
* initialising rd search form ([bbb5f2e](https://github.com/dnpm-dip/portal/commit/bbb5f2e2f9a075be98f7c0ddcc5ad57957707479))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.30.0 to ^1.31.0
    * @dnpm-dip/kit bumped from ^1.24.0 to ^1.25.0
    * @dnpm-dip/mtb bumped from ^1.29.0 to ^1.30.0
    * @dnpm-dip/rd bumped from ^1.28.0 to ^1.29.0

## [1.28.0](https://github.com/dnpm-dip/portal/compare/v1.27.0...v1.28.0) (2024-12-12)


### Features

* adjusted code base to new version of authup dependencies ([1da44b8](https://github.com/dnpm-dip/portal/commit/1da44b8f2ab7d7ec29350d59e8319dfcb1db96d2))
* mtb gene centric search ([#951](https://github.com/dnpm-dip/portal/issues/951)) ([9047772](https://github.com/dnpm-dip/portal/commit/904777203eee1e67e86d190d6186506a8b6138d9))
* redesigned form-tabs ([#962](https://github.com/dnpm-dip/portal/issues/962)) ([9f8dc8f](https://github.com/dnpm-dip/portal/commit/9f8dc8f39262e9898a404eba4b3f47a4cd4dc248))
* reorganized mtb query session view ([#938](https://github.com/dnpm-dip/portal/issues/938)) ([1621e45](https://github.com/dnpm-dip/portal/commit/1621e451de44ba0f7b28dfb00c571913fd60829d))


### Bug Fixes

* bump bootstrap-vue-next to v0.26.x ([ef95fab](https://github.com/dnpm-dip/portal/commit/ef95fab5e8c398100a9b1cfc23458271a3359a85))
* **deps:** bump @authup/client-web-kit ([#891](https://github.com/dnpm-dip/portal/issues/891)) ([182a546](https://github.com/dnpm-dip/portal/commit/182a546d5a577543771ca2cc6ee0470e865c9561))
* **deps:** bump @authup/core-kit from 1.0.0-beta.22 to 1.0.0-beta.23 ([#896](https://github.com/dnpm-dip/portal/issues/896)) ([7999069](https://github.com/dnpm-dip/portal/commit/799906912c6ad1728aca2516893b76ecea15cfb3))
* **deps:** bump the minorandpatch group across 1 directory with 21 updates ([#952](https://github.com/dnpm-dip/portal/issues/952)) ([9dd812f](https://github.com/dnpm-dip/portal/commit/9dd812f43074ed8af7bc92f8026178f1e6065d45))
* **deps:** bump the minorandpatch group across 1 directory with 5 updates ([#959](https://github.com/dnpm-dip/portal/issues/959)) ([3559031](https://github.com/dnpm-dip/portal/commit/355903122a882d66798781f5d908860c262a2a97))
* **deps:** bump vue from 3.5.12 to 3.5.13 ([#907](https://github.com/dnpm-dip/portal/issues/907)) ([c191dcf](https://github.com/dnpm-dip/portal/commit/c191dcf4ee7002d8a670c4523f5db01e20865de3))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.29.0 to ^1.30.0
    * @dnpm-dip/kit bumped from ^1.23.0 to ^1.24.0
    * @dnpm-dip/mtb bumped from ^1.28.0 to ^1.29.0
    * @dnpm-dip/rd bumped from ^1.27.0 to ^1.28.0

## [1.27.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.26.0...v1.27.0) (2024-11-19)


### Features

* adjusted code base to new version of authup dependencies ([1da44b8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1da44b8f2ab7d7ec29350d59e8319dfcb1db96d2))
* bump authup & vuecs packages ([6e433a3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6e433a3633f81cf2ef384a30f462e1cadd6ab0c2))
* refactored build query filters (new event bus & query filter store) ([#841](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/841)) ([685d539](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/685d539b3de5652d377c9082846519064b3048f4))
* reorganized query filter store ([dc6755d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc6755d6f968ed53f02a9afc23a6f4dd43ee1a2d))


### Bug Fixes

* **deps:** bump @authup/client-web-kit ([#891](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/891)) ([182a546](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/182a546d5a577543771ca2cc6ee0470e865c9561))
* **deps:** bump @authup/core-kit from 1.0.0-beta.22 to 1.0.0-beta.23 ([#896](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/896)) ([7999069](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/799906912c6ad1728aca2516893b76ecea15cfb3))
* **deps:** bump vue from 3.5.12 to 3.5.13 ([#907](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/907)) ([c191dcf](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c191dcf4ee7002d8a670c4523f5db01e20865de3))
* rerender navigation on access token changes ([ac1ccb8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac1ccb8542f3125409566ee11df0ca2b3e9a93de))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.28.0 to ^1.29.0
    * @dnpm-dip/kit bumped from ^1.22.0 to ^1.23.0
    * @dnpm-dip/mtb bumped from ^1.27.0 to ^1.28.0
    * @dnpm-dip/rd bumped from ^1.26.0 to ^1.27.0

## [1.26.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.25.0...v1.26.0) (2024-11-07)


### Features

* bump authup & vuecs packages ([6e433a3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6e433a3633f81cf2ef384a30f462e1cadd6ab0c2))
* initial query-session-store implementation ([f8f1292](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f8f1292ff9846b0be86e2050daba5d0976cef852))
* refactored build query filters (new event bus & query filter store) ([#841](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/841)) ([685d539](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/685d539b3de5652d377c9082846519064b3048f4))
* reorganized query filter store ([dc6755d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc6755d6f968ed53f02a9afc23a6f4dd43ee1a2d))
* show auth providers on login page ([#814](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/814)) ([cd30aa9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/cd30aa9d0be17292b2c46541ae8dc92c914ca269))
* simplified plugin dependency definiton & fixed meta-box + navigation rendering ([6047d05](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6047d05b2bd68c501b04276c70d9461f7cf5d37a))
* use authup nuxt module instead of manual plugin configuration ([084abe6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/084abe6f2f1576f6aa1355e7615d12eac8824879))


### Bug Fixes

* **deps:** bump vue from 3.5.11 to 3.5.12 ([#818](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/818)) ([a2f98ac](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a2f98acfb2aea45eecb87b0945008ded0e2ec3a4))
* minor adjustment to login page ([4f0b9c2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4f0b9c2227d79370b3c9279ccac55fff4580e36e))
* optimize and fix permission/identity check in navigation provider ([ca28334](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ca283348e99a66b1bea7bcec0dabf1e4f8ff1754))
* rerender navigation on access token changes ([ac1ccb8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac1ccb8542f3125409566ee11df0ca2b3e9a93de))
* set cookie domain on set/get/unset operations ([e3f96a3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e3f96a3f199274266b8c7f2bf8af2e95a9e9ec0f))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.27.0 to ^1.28.0
    * @dnpm-dip/kit bumped from ^1.21.0 to ^1.22.0
    * @dnpm-dip/mtb bumped from ^1.26.0 to ^1.27.0
    * @dnpm-dip/rd bumped from ^1.25.0 to ^1.26.0

## [1.25.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.24.0...v1.25.0) (2024-10-29)


### Features

* bump authup & vuecs packages ([6e433a3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6e433a3633f81cf2ef384a30f462e1cadd6ab0c2))
* change supporting variant to bar chart ([693d28c](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/693d28c109f740b9166bec1e5c0b1ba1a6a6dad2))
* initial query-session-store implementation ([f8f1292](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f8f1292ff9846b0be86e2050daba5d0976cef852))
* refactored build query filters (new event bus & query filter store) ([#841](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/841)) ([685d539](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/685d539b3de5652d377c9082846519064b3048f4))
* reorganized query filter store ([dc6755d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc6755d6f968ed53f02a9afc23a6f4dd43ee1a2d))
* show auth providers on login page ([#814](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/814)) ([cd30aa9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/cd30aa9d0be17292b2c46541ae8dc92c914ca269))
* simplified plugin dependency definiton & fixed meta-box + navigation rendering ([6047d05](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6047d05b2bd68c501b04276c70d9461f7cf5d37a))
* use authup nuxt module instead of manual plugin configuration ([084abe6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/084abe6f2f1576f6aa1355e7615d12eac8824879))


### Bug Fixes

* **deps:** bump vue from 3.5.10 to 3.5.11 ([#807](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/807)) ([2653c4a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2653c4ad0bb96f618118e45f6b6a29c38689a59c))
* **deps:** bump vue from 3.5.11 to 3.5.12 ([#818](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/818)) ([a2f98ac](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a2f98acfb2aea45eecb87b0945008ded0e2ec3a4))
* minor adjustment to login page ([4f0b9c2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4f0b9c2227d79370b3c9279ccac55fff4580e36e))
* optimize and fix permission/identity check in navigation provider ([ca28334](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ca283348e99a66b1bea7bcec0dabf1e4f8ff1754))
* rerender navigation on access token changes ([ac1ccb8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac1ccb8542f3125409566ee11df0ca2b3e9a93de))
* set cookie domain on set/get/unset operations ([e3f96a3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e3f96a3f199274266b8c7f2bf8af2e95a9e9ec0f))
* temporarily disable ability check in module meta card ([76a63f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/76a63f2ee19965a25936086ffb38fa660effb292))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.26.0 to ^1.27.0
    * @dnpm-dip/kit bumped from ^1.20.0 to ^1.21.0
    * @dnpm-dip/mtb bumped from ^1.25.0 to ^1.26.0
    * @dnpm-dip/rd bumped from ^1.24.0 to ^1.25.0

## [1.24.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.23.0...v1.24.0) (2024-10-14)


### Features

* change supporting variant to bar chart ([693d28c](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/693d28c109f740b9166bec1e5c0b1ba1a6a6dad2))
* initial query-session-store implementation ([f8f1292](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f8f1292ff9846b0be86e2050daba5d0976cef852))
* show auth providers on login page ([#814](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/814)) ([cd30aa9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/cd30aa9d0be17292b2c46541ae8dc92c914ca269))
* simplified plugin dependency definiton & fixed meta-box + navigation rendering ([6047d05](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6047d05b2bd68c501b04276c70d9461f7cf5d37a))
* use authup nuxt module instead of manual plugin configuration ([084abe6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/084abe6f2f1576f6aa1355e7615d12eac8824879))


### Bug Fixes

* adjust middleware & navigation permission check ([d6826f6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d6826f65b7a1f9adc2a58e6225f99105ba7ea5a1))
* **deps:** bump authup to v1.0.0-beta.20 ([6ed2f45](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6ed2f4506762c3260da7b9bf09af8a3ab614d11b))
* **deps:** bump bootstrap-vue-next from 0.24.18 to 0.24.23 ([#793](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/793)) ([a3ff95f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a3ff95fab70f169e260b94f5bec88c0cce49b5e1))
* **deps:** bump vue from 3.5.10 to 3.5.11 ([#807](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/807)) ([2653c4a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2653c4ad0bb96f618118e45f6b6a29c38689a59c))
* **deps:** bump vue from 3.5.11 to 3.5.12 ([#818](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/818)) ([a2f98ac](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a2f98acfb2aea45eecb87b0945008ded0e2ec3a4))
* **deps:** bump vue from 3.5.6 to 3.5.10 ([#796](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/796)) ([161303b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/161303b7cd3412760e8233c765b966a76c37031d))
* minor adjustment to login page ([4f0b9c2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4f0b9c2227d79370b3c9279ccac55fff4580e36e))
* optimize and fix permission/identity check in navigation provider ([ca28334](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ca283348e99a66b1bea7bcec0dabf1e4f8ff1754))
* set cookie domain on set/get/unset operations ([e3f96a3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e3f96a3f199274266b8c7f2bf8af2e95a9e9ec0f))
* temporarily disable ability check in module meta card ([76a63f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/76a63f2ee19965a25936086ffb38fa660effb292))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.25.0 to ^1.26.0
    * @dnpm-dip/mtb bumped from ^1.24.0 to ^1.25.0
    * @dnpm-dip/rd bumped from ^1.23.0 to ^1.24.0

## [1.23.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.22.1...v1.23.0) (2024-10-07)


### Features

* add admin area with user- & role-management ([49ba49c](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/49ba49c1e18c95121e49ee8ea68dd099a6fe13be))
* add initial module boxes on home view ([d0e94cd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0e94cd019c0c8bbbe7dca7f42db9100b912f546))
* add type to mtb form tab groups + enhanced nav tabs design ([7039581](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7039581799a81eb9fcbcd388a7d5d461562395d7))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* bump nuxt to v3.13.0 and fixed pages ([ad4c47b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ad4c47bc438f68b8c848c8547ae1313db98f6fd7))
* change supporting variant to bar chart ([693d28c](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/693d28c109f740b9166bec1e5c0b1ba1a6a6dad2))
* chart-table-switch component and chart refactoring ([#768](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/768)) ([2e6a0f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2e6a0f218eb1d7dfd9d6145a3684d08c676fc6f9))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* dedicated admin module/package ([#499](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/499)) ([ff07176](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff0717649e9cdb18099256be79a37cc8765b866d))
* implemeneted infinite-scroll for form-slect-search fields ([#530](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/530)) ([36dec87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36dec87edee8482a14ff395743dbe08b1c5ccb98))
* implemented identity-provider management ([a7dcfdd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7dcfddf7fbc705cc72e4803004f4de261ebf6f4))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* implemented validation for protein change inputs ([#471](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/471)) ([0c38990](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0c38990f9a6c40ed5ca89ec3925b75cf0cfc4a2f))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial implementaion of query info page ([#507](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/507)) ([1a5a797](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1a5a7972c2864ee240c4bad9bba50040cb939ec5))
* initial implementation of admin connection report & loading animation ([#491](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/491)) ([c950c99](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c950c996c3be0f03590fd6b58e67eb84ef525ac4))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* initial permission implementation for rd & mtb use case ([9c58cf1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9c58cf1c401e68fad4db52480cc25185e7046d4a))
* initial refactoring of module registration ([70467ff](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/70467ffe45acf1423d1085122e94a0337df3ee58))
* integrated authup in portal (store,components,pages,...) ([42937a8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/42937a8a41685f0e83b88d578db013fc5ed527e0))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* logical operator switch for medication type ([#563](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/563)) ([9425f33](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9425f33bbe85b1ad10a74e60e2285a7aaa067eed))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* move and prefix core components with letter D ([becfa81](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/becfa815683c284da58d899d5de0efbb36261619))
* multi variant select support ([6671243](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6671243d0ee349f6933b8a172a1fec3a8a338278))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* only display use-case modules on home screen ([2c468f3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2c468f3f159bdd08197a56ef7a90c8600b6858c0))
* reimplemented plugin (http-client, ...) installation and procedure ([#465](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/465)) ([dc1af34](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc1af345e5509f60a9f0a8deda678e0af5ac2f4f))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* replaced vue-layout with vuecs ([4e1c90d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4e1c90d3dea4d7ddbff9f46221f10a4defac7bbb))
* search select for visualisations ([51ced11](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/51ced119770b1de162c40bc1b15f5d11f300c5c2))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))
* stretech module link over container on home page ([a7fc1c7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7fc1c7d4d5aa627b25794ca4278eb90123eb7e8))
* therapy-response table ([#636](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/636)) ([af39643](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/af3964303d93893fceed724fd41b74ccba0a28b6))
* view for nested query summary (distribution with children) ([#569](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/569)) ([dcb6305](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dcb630519e1f628f9b15fea30c154fb849e1be08))


### Bug Fixes

* adjust middleware & navigation permission check ([d6826f6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d6826f65b7a1f9adc2a58e6225f99105ba7ea5a1))
* better convention for hgvs 3-letter validation message ([3f71bed](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3f71bed7a636212b14724ee825f9387df7c0e4e9))
* cookie access in authup plugin ([df9146d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/df9146d1a72f6b56477201f3e45b46c4f8389037))
* **deps:** bump @authup/client-web-kit ([#560](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/560)) ([8417cec](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8417cece735865bb994510d67c33ffb3f8fad950))
* **deps:** bump @authup/client-web-kit ([#574](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/574)) ([9b574fe](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9b574fea5b905d4f3fd08312e43f5101934f527c))
* **deps:** bump @authup/core-kit from 1.0.0-beta.18 to 1.0.0-beta.19 ([#570](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/570)) ([7a1bab5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7a1bab55c0425d471da18db91983674e4e4c8239))
* **deps:** bump authup to v1.0.0-beta.20 ([6ed2f45](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6ed2f4506762c3260da7b9bf09af8a3ab614d11b))
* **deps:** bump bootstrap-vue-next from 0.20.0 to 0.21.0 ([#504](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/504)) ([8b40b91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b40b91907ffbda606570e8008ecc4b5343e939c))
* **deps:** bump bootstrap-vue-next from 0.21.0 to 0.21.2 ([#519](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/519)) ([d0fffb2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0fffb2e4980654751f1d6866312f211860ed381))
* **deps:** bump bootstrap-vue-next from 0.21.2 to 0.22.1 ([#548](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/548)) ([1839a77](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1839a77d6642481952fb512031d7829260100459))
* **deps:** bump bootstrap-vue-next from 0.22.1 to 0.22.2 ([#565](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/565)) ([742919b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/742919b0534ffaded3a29c21fe8be2d87d59109f))
* **deps:** bump bootstrap-vue-next from 0.22.2 to 0.23.5 ([#609](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/609)) ([0e1aed3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0e1aed385a77b9807e3c5aef03025e01e209014a))
* **deps:** bump bootstrap-vue-next from 0.23.5 to 0.24.0 ([#622](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/622)) ([c980fe3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c980fe3276989dafe0d5ca981412dbb49404b13c))
* **deps:** bump bootstrap-vue-next from 0.24.0 to 0.24.10 ([#701](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/701)) ([28db808](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/28db808c775d28407a48575c468969472ecb12b4))
* **deps:** bump bootstrap-vue-next from 0.24.11 to 0.24.17 ([#767](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/767)) ([3476d7d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3476d7d9d9b9d443ab9e38064dd22625e97a843c))
* **deps:** bump bootstrap-vue-next from 0.24.17 to 0.24.18 ([#770](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/770)) ([bc61ba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/bc61ba64ade102b7e73915c6ff572208fc17449f))
* **deps:** bump bootstrap-vue-next from 0.24.18 to 0.24.23 ([#793](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/793)) ([a3ff95f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a3ff95fab70f169e260b94f5bec88c0cce49b5e1))
* **deps:** bump hapic from 2.5.0 to 2.5.1 ([#357](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/357)) ([3d08a73](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3d08a73d77efe86d6e59569a56c1ddded798baa0))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* **deps:** bump vue from 3.4.29 to 3.4.30 ([#556](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/556)) ([ba37564](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ba375640edd7ec28f6d19b8c6eeca4f7b10e11c8))
* **deps:** bump vue from 3.4.30 to 3.4.32 ([#617](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/617)) ([c0f0fa8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c0f0fa8bf71086188baea51b7330cb640f83b12b))
* **deps:** bump vue from 3.4.32 to 3.4.38 ([#690](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/690)) ([6758c86](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6758c864daf5ba461221e82966671e02238257b0))
* **deps:** bump vue from 3.5.10 to 3.5.11 ([#807](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/807)) ([2653c4a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2653c4ad0bb96f618118e45f6b6a29c38689a59c))
* **deps:** bump vue from 3.5.5 to 3.5.6 ([#765](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/765)) ([93bee3f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/93bee3f35e6ccc4452542351c1acf5f0210d1836))
* **deps:** bump vue from 3.5.6 to 3.5.10 ([#796](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/796)) ([161303b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/161303b7cd3412760e8233c765b966a76c37031d))
* disable scanPageMeta temporarily ([afd26af](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/afd26af9e84ac2be9c34b01ff10d9094de3f495d))
* hot fix for admin section ([dfafc8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dfafc8ab4130001e260d718093dbd9272fadfc99))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* modules grid view on overview page ([d73ed64](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d73ed64b43d0d6a6832c3b3ac457e61ce09c2901))
* overflow behaviour ([cda2484](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/cda2484831a7f4f71473458a3d7faa89e975e858))
* register chart controllers ([5d874da](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/5d874dae28db40d56ce26aefb7fad61661ae8490))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* rendering home page ([76fb0bc](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/76fb0bce0a095f683a30ff7b9f0f6b807def5337))
* set default authup locale to to de ([fc5f604](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/fc5f604ef2d6b78ab5aa615980bec51637bdb56d))
* temporarily disable ability check in module meta card ([76a63f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/76a63f2ee19965a25936086ffb38fa660effb292))
* word breaks in patient view ([e866308](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e8663081b999967124b022c7e3591b2560abb06e))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.24.0 to ^1.25.0
    * @dnpm-dip/mtb bumped from ^1.23.0 to ^1.24.0
    * @dnpm-dip/rd bumped from ^1.22.1 to ^1.23.0

## [1.22.1](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.22.0...v1.22.1) (2024-10-01)


### Bug Fixes

* adjust middleware & navigation permission check ([d6826f6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d6826f65b7a1f9adc2a58e6225f99105ba7ea5a1))
* **deps:** bump authup to v1.0.0-beta.20 ([6ed2f45](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6ed2f4506762c3260da7b9bf09af8a3ab614d11b))
* **deps:** bump bootstrap-vue-next from 0.24.18 to 0.24.23 ([#793](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/793)) ([a3ff95f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a3ff95fab70f169e260b94f5bec88c0cce49b5e1))
* **deps:** bump vue from 3.5.6 to 3.5.10 ([#796](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/796)) ([161303b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/161303b7cd3412760e8233c765b966a76c37031d))
* register chart controllers ([5d874da](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/5d874dae28db40d56ce26aefb7fad61661ae8490))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.23.0 to ^1.24.0
    * @dnpm-dip/kit bumped from ^1.19.0 to ^1.20.0
    * @dnpm-dip/mtb bumped from ^1.22.0 to ^1.23.0
    * @dnpm-dip/rd bumped from ^1.22.0 to ^1.22.1

## [1.22.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.21.0...v1.22.0) (2024-09-23)


### Features

* add admin area with user- & role-management ([49ba49c](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/49ba49c1e18c95121e49ee8ea68dd099a6fe13be))
* add initial module boxes on home view ([d0e94cd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0e94cd019c0c8bbbe7dca7f42db9100b912f546))
* add type to mtb form tab groups + enhanced nav tabs design ([7039581](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7039581799a81eb9fcbcd388a7d5d461562395d7))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* bump nuxt to v3.13.0 and fixed pages ([ad4c47b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ad4c47bc438f68b8c848c8547ae1313db98f6fd7))
* chart-table-switch component and chart refactoring ([#768](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/768)) ([2e6a0f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2e6a0f218eb1d7dfd9d6145a3684d08c676fc6f9))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* dedicated admin module/package ([#499](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/499)) ([ff07176](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff0717649e9cdb18099256be79a37cc8765b866d))
* implemeneted infinite-scroll for form-slect-search fields ([#530](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/530)) ([36dec87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36dec87edee8482a14ff395743dbe08b1c5ccb98))
* implemented identity-provider management ([a7dcfdd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7dcfddf7fbc705cc72e4803004f4de261ebf6f4))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* implemented validation for protein change inputs ([#471](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/471)) ([0c38990](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0c38990f9a6c40ed5ca89ec3925b75cf0cfc4a2f))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial implementaion of query info page ([#507](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/507)) ([1a5a797](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1a5a7972c2864ee240c4bad9bba50040cb939ec5))
* initial implementation of admin connection report & loading animation ([#491](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/491)) ([c950c99](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c950c996c3be0f03590fd6b58e67eb84ef525ac4))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* initial permission implementation for rd & mtb use case ([9c58cf1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9c58cf1c401e68fad4db52480cc25185e7046d4a))
* initial refactoring of module registration ([70467ff](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/70467ffe45acf1423d1085122e94a0337df3ee58))
* integrated authup in portal (store,components,pages,...) ([42937a8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/42937a8a41685f0e83b88d578db013fc5ed527e0))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* logical operator switch for medication type ([#563](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/563)) ([9425f33](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9425f33bbe85b1ad10a74e60e2285a7aaa067eed))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* move and prefix core components with letter D ([becfa81](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/becfa815683c284da58d899d5de0efbb36261619))
* multi variant select support ([6671243](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6671243d0ee349f6933b8a172a1fec3a8a338278))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* only display use-case modules on home screen ([2c468f3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2c468f3f159bdd08197a56ef7a90c8600b6858c0))
* reimplemented plugin (http-client, ...) installation and procedure ([#465](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/465)) ([dc1af34](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc1af345e5509f60a9f0a8deda678e0af5ac2f4f))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* replaced vue-layout with vuecs ([4e1c90d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4e1c90d3dea4d7ddbff9f46221f10a4defac7bbb))
* search select for visualisations ([51ced11](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/51ced119770b1de162c40bc1b15f5d11f300c5c2))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))
* stretech module link over container on home page ([a7fc1c7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7fc1c7d4d5aa627b25794ca4278eb90123eb7e8))
* therapy-response table ([#636](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/636)) ([af39643](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/af3964303d93893fceed724fd41b74ccba0a28b6))
* view for nested query summary (distribution with children) ([#569](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/569)) ([dcb6305](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dcb630519e1f628f9b15fea30c154fb849e1be08))


### Bug Fixes

* better convention for hgvs 3-letter validation message ([3f71bed](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3f71bed7a636212b14724ee825f9387df7c0e4e9))
* cookie access in authup plugin ([df9146d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/df9146d1a72f6b56477201f3e45b46c4f8389037))
* **deps:** bump @authup/client-web-kit ([#560](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/560)) ([8417cec](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8417cece735865bb994510d67c33ffb3f8fad950))
* **deps:** bump @authup/client-web-kit ([#574](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/574)) ([9b574fe](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9b574fea5b905d4f3fd08312e43f5101934f527c))
* **deps:** bump @authup/core-kit from 1.0.0-beta.18 to 1.0.0-beta.19 ([#570](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/570)) ([7a1bab5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7a1bab55c0425d471da18db91983674e4e4c8239))
* **deps:** bump bootstrap-vue-next from 0.20.0 to 0.21.0 ([#504](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/504)) ([8b40b91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b40b91907ffbda606570e8008ecc4b5343e939c))
* **deps:** bump bootstrap-vue-next from 0.21.0 to 0.21.2 ([#519](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/519)) ([d0fffb2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0fffb2e4980654751f1d6866312f211860ed381))
* **deps:** bump bootstrap-vue-next from 0.21.2 to 0.22.1 ([#548](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/548)) ([1839a77](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1839a77d6642481952fb512031d7829260100459))
* **deps:** bump bootstrap-vue-next from 0.22.1 to 0.22.2 ([#565](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/565)) ([742919b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/742919b0534ffaded3a29c21fe8be2d87d59109f))
* **deps:** bump bootstrap-vue-next from 0.22.2 to 0.23.5 ([#609](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/609)) ([0e1aed3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0e1aed385a77b9807e3c5aef03025e01e209014a))
* **deps:** bump bootstrap-vue-next from 0.23.5 to 0.24.0 ([#622](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/622)) ([c980fe3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c980fe3276989dafe0d5ca981412dbb49404b13c))
* **deps:** bump bootstrap-vue-next from 0.24.0 to 0.24.10 ([#701](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/701)) ([28db808](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/28db808c775d28407a48575c468969472ecb12b4))
* **deps:** bump bootstrap-vue-next from 0.24.11 to 0.24.17 ([#767](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/767)) ([3476d7d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3476d7d9d9b9d443ab9e38064dd22625e97a843c))
* **deps:** bump bootstrap-vue-next from 0.24.17 to 0.24.18 ([#770](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/770)) ([bc61ba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/bc61ba64ade102b7e73915c6ff572208fc17449f))
* **deps:** bump hapic from 2.5.0 to 2.5.1 ([#357](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/357)) ([3d08a73](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3d08a73d77efe86d6e59569a56c1ddded798baa0))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* **deps:** bump vue from 3.4.29 to 3.4.30 ([#556](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/556)) ([ba37564](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ba375640edd7ec28f6d19b8c6eeca4f7b10e11c8))
* **deps:** bump vue from 3.4.30 to 3.4.32 ([#617](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/617)) ([c0f0fa8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c0f0fa8bf71086188baea51b7330cb640f83b12b))
* **deps:** bump vue from 3.4.32 to 3.4.38 ([#690](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/690)) ([6758c86](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6758c864daf5ba461221e82966671e02238257b0))
* **deps:** bump vue from 3.5.5 to 3.5.6 ([#765](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/765)) ([93bee3f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/93bee3f35e6ccc4452542351c1acf5f0210d1836))
* disable scanPageMeta temporarily ([afd26af](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/afd26af9e84ac2be9c34b01ff10d9094de3f495d))
* hot fix for admin section ([dfafc8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dfafc8ab4130001e260d718093dbd9272fadfc99))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* modules grid view on overview page ([d73ed64](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d73ed64b43d0d6a6832c3b3ac457e61ce09c2901))
* overflow behaviour ([cda2484](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/cda2484831a7f4f71473458a3d7faa89e975e858))
* register chart controllers ([5d874da](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/5d874dae28db40d56ce26aefb7fad61661ae8490))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* rendering home page ([76fb0bc](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/76fb0bce0a095f683a30ff7b9f0f6b807def5337))
* set default authup locale to to de ([fc5f604](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/fc5f604ef2d6b78ab5aa615980bec51637bdb56d))
* word breaks in patient view ([e866308](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e8663081b999967124b022c7e3591b2560abb06e))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.22.0 to ^1.23.0
    * @dnpm-dip/kit bumped from ^1.18.0 to ^1.19.0
    * @dnpm-dip/mtb bumped from ^1.21.0 to ^1.22.0
    * @dnpm-dip/rd bumped from ^1.21.0 to ^1.22.0

## [1.21.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.20.0...v1.21.0) (2024-09-20)


### Features

* chart-table-switch component and chart refactoring ([#768](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/768)) ([2e6a0f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2e6a0f218eb1d7dfd9d6145a3684d08c676fc6f9))


### Bug Fixes

* **deps:** bump bootstrap-vue-next from 0.24.11 to 0.24.17 ([#767](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/767)) ([3476d7d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3476d7d9d9b9d443ab9e38064dd22625e97a843c))
* **deps:** bump bootstrap-vue-next from 0.24.17 to 0.24.18 ([#770](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/770)) ([bc61ba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/bc61ba64ade102b7e73915c6ff572208fc17449f))
* **deps:** bump vue from 3.5.5 to 3.5.6 ([#765](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/765)) ([93bee3f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/93bee3f35e6ccc4452542351c1acf5f0210d1836))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.21.0 to ^1.22.0
    * @dnpm-dip/kit bumped from ^1.17.0 to ^1.18.0
    * @dnpm-dip/mtb bumped from ^1.20.1 to ^1.21.0
    * @dnpm-dip/rd bumped from ^1.20.0 to ^1.21.0

## [1.20.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.19.0...v1.20.0) (2024-09-03)


### Features

* add type to mtb form tab groups + enhanced nav tabs design ([7039581](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7039581799a81eb9fcbcd388a7d5d461562395d7))
* bump nuxt to v3.13.0 and fixed pages ([ad4c47b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ad4c47bc438f68b8c848c8547ae1313db98f6fd7))


### Bug Fixes

* **deps:** bump vue from 3.4.32 to 3.4.38 ([#690](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/690)) ([6758c86](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6758c864daf5ba461221e82966671e02238257b0))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.20.0 to ^1.21.0
    * @dnpm-dip/kit bumped from ^1.16.0 to ^1.17.0
    * @dnpm-dip/mtb bumped from ^1.20.0 to ^1.20.1
    * @dnpm-dip/rd bumped from ^1.19.0 to ^1.20.0

## [1.19.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.18.0...v1.19.0) (2024-09-02)


### Features

* add type to mtb form tab groups + enhanced nav tabs design ([7039581](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7039581799a81eb9fcbcd388a7d5d461562395d7))
* bump nuxt to v3.13.0 and fixed pages ([ad4c47b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ad4c47bc438f68b8c848c8547ae1313db98f6fd7))


### Bug Fixes

* **deps:** bump bootstrap-vue-next from 0.24.0 to 0.24.10 ([#701](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/701)) ([28db808](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/28db808c775d28407a48575c468969472ecb12b4))
* **deps:** bump vue from 3.4.32 to 3.4.38 ([#690](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/690)) ([6758c86](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6758c864daf5ba461221e82966671e02238257b0))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.19.0 to ^1.20.0
    * @dnpm-dip/kit bumped from ^1.15.0 to ^1.16.0
    * @dnpm-dip/mtb bumped from ^1.19.0 to ^1.20.0
    * @dnpm-dip/rd bumped from ^1.18.0 to ^1.19.0

## [1.18.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.17.0...v1.18.0) (2024-08-29)


### Features

* add admin area with user- & role-management ([49ba49c](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/49ba49c1e18c95121e49ee8ea68dd099a6fe13be))
* add initial module boxes on home view ([d0e94cd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0e94cd019c0c8bbbe7dca7f42db9100b912f546))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* dedicated admin module/package ([#499](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/499)) ([ff07176](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff0717649e9cdb18099256be79a37cc8765b866d))
* implemeneted infinite-scroll for form-slect-search fields ([#530](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/530)) ([36dec87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36dec87edee8482a14ff395743dbe08b1c5ccb98))
* implemented identity-provider management ([a7dcfdd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7dcfddf7fbc705cc72e4803004f4de261ebf6f4))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* implemented validation for protein change inputs ([#471](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/471)) ([0c38990](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0c38990f9a6c40ed5ca89ec3925b75cf0cfc4a2f))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial implementaion of query info page ([#507](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/507)) ([1a5a797](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1a5a7972c2864ee240c4bad9bba50040cb939ec5))
* initial implementation of admin connection report & loading animation ([#491](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/491)) ([c950c99](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c950c996c3be0f03590fd6b58e67eb84ef525ac4))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* initial permission implementation for rd & mtb use case ([9c58cf1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9c58cf1c401e68fad4db52480cc25185e7046d4a))
* initial refactoring of module registration ([70467ff](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/70467ffe45acf1423d1085122e94a0337df3ee58))
* integrated authup in portal (store,components,pages,...) ([42937a8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/42937a8a41685f0e83b88d578db013fc5ed527e0))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* logical operator switch for medication type ([#563](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/563)) ([9425f33](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9425f33bbe85b1ad10a74e60e2285a7aaa067eed))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* move and prefix core components with letter D ([becfa81](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/becfa815683c284da58d899d5de0efbb36261619))
* multi variant select support ([6671243](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6671243d0ee349f6933b8a172a1fec3a8a338278))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* only display use-case modules on home screen ([2c468f3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2c468f3f159bdd08197a56ef7a90c8600b6858c0))
* reimplemented plugin (http-client, ...) installation and procedure ([#465](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/465)) ([dc1af34](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc1af345e5509f60a9f0a8deda678e0af5ac2f4f))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* replaced vue-layout with vuecs ([4e1c90d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4e1c90d3dea4d7ddbff9f46221f10a4defac7bbb))
* search select for visualisations ([51ced11](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/51ced119770b1de162c40bc1b15f5d11f300c5c2))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))
* stretech module link over container on home page ([a7fc1c7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7fc1c7d4d5aa627b25794ca4278eb90123eb7e8))
* therapy-response table ([#636](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/636)) ([af39643](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/af3964303d93893fceed724fd41b74ccba0a28b6))
* view for nested query summary (distribution with children) ([#569](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/569)) ([dcb6305](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dcb630519e1f628f9b15fea30c154fb849e1be08))


### Bug Fixes

* better convention for hgvs 3-letter validation message ([3f71bed](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3f71bed7a636212b14724ee825f9387df7c0e4e9))
* cookie access in authup plugin ([df9146d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/df9146d1a72f6b56477201f3e45b46c4f8389037))
* **deps:** bump @authup/client-web-kit ([#560](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/560)) ([8417cec](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8417cece735865bb994510d67c33ffb3f8fad950))
* **deps:** bump @authup/client-web-kit ([#574](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/574)) ([9b574fe](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9b574fea5b905d4f3fd08312e43f5101934f527c))
* **deps:** bump @authup/core-kit from 1.0.0-beta.18 to 1.0.0-beta.19 ([#570](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/570)) ([7a1bab5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7a1bab55c0425d471da18db91983674e4e4c8239))
* **deps:** bump bootstrap-vue-next from 0.20.0 to 0.21.0 ([#504](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/504)) ([8b40b91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b40b91907ffbda606570e8008ecc4b5343e939c))
* **deps:** bump bootstrap-vue-next from 0.21.0 to 0.21.2 ([#519](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/519)) ([d0fffb2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0fffb2e4980654751f1d6866312f211860ed381))
* **deps:** bump bootstrap-vue-next from 0.21.2 to 0.22.1 ([#548](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/548)) ([1839a77](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1839a77d6642481952fb512031d7829260100459))
* **deps:** bump bootstrap-vue-next from 0.22.1 to 0.22.2 ([#565](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/565)) ([742919b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/742919b0534ffaded3a29c21fe8be2d87d59109f))
* **deps:** bump bootstrap-vue-next from 0.22.2 to 0.23.5 ([#609](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/609)) ([0e1aed3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0e1aed385a77b9807e3c5aef03025e01e209014a))
* **deps:** bump bootstrap-vue-next from 0.23.5 to 0.24.0 ([#622](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/622)) ([c980fe3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c980fe3276989dafe0d5ca981412dbb49404b13c))
* **deps:** bump bootstrap-vue-next from 0.24.0 to 0.24.10 ([#701](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/701)) ([28db808](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/28db808c775d28407a48575c468969472ecb12b4))
* **deps:** bump hapic from 2.5.0 to 2.5.1 ([#357](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/357)) ([3d08a73](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3d08a73d77efe86d6e59569a56c1ddded798baa0))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* **deps:** bump vue from 3.4.29 to 3.4.30 ([#556](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/556)) ([ba37564](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ba375640edd7ec28f6d19b8c6eeca4f7b10e11c8))
* **deps:** bump vue from 3.4.30 to 3.4.32 ([#617](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/617)) ([c0f0fa8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c0f0fa8bf71086188baea51b7330cb640f83b12b))
* disable scanPageMeta temporarily ([afd26af](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/afd26af9e84ac2be9c34b01ff10d9094de3f495d))
* hot fix for admin section ([dfafc8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dfafc8ab4130001e260d718093dbd9272fadfc99))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* modules grid view on overview page ([d73ed64](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d73ed64b43d0d6a6832c3b3ac457e61ce09c2901))
* overflow behaviour ([cda2484](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/cda2484831a7f4f71473458a3d7faa89e975e858))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* rendering home page ([76fb0bc](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/76fb0bce0a095f683a30ff7b9f0f6b807def5337))
* set default authup locale to to de ([fc5f604](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/fc5f604ef2d6b78ab5aa615980bec51637bdb56d))
* word breaks in patient view ([e866308](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e8663081b999967124b022c7e3591b2560abb06e))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.18.0 to ^1.19.0
    * @dnpm-dip/kit bumped from ^1.14.0 to ^1.15.0
    * @dnpm-dip/mtb bumped from ^1.18.0 to ^1.19.0
    * @dnpm-dip/rd bumped from ^1.17.0 to ^1.18.0

## [1.17.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.16.0...v1.17.0) (2024-07-31)


### Features

* therapy-response table ([#636](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/636)) ([af39643](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/af3964303d93893fceed724fd41b74ccba0a28b6))


### Bug Fixes

* disable scanPageMeta temporarily ([afd26af](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/afd26af9e84ac2be9c34b01ff10d9094de3f495d))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.17.0 to ^1.18.0
    * @dnpm-dip/kit bumped from ^1.13.0 to ^1.14.0
    * @dnpm-dip/mtb bumped from ^1.17.0 to ^1.18.0
    * @dnpm-dip/rd bumped from ^1.16.2 to ^1.17.0

## [1.16.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.15.0...v1.16.0) (2024-07-29)


### Features

* add admin area with user- & role-management ([49ba49c](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/49ba49c1e18c95121e49ee8ea68dd099a6fe13be))
* add initial module boxes on home view ([d0e94cd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0e94cd019c0c8bbbe7dca7f42db9100b912f546))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* dedicated admin module/package ([#499](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/499)) ([ff07176](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff0717649e9cdb18099256be79a37cc8765b866d))
* implemeneted infinite-scroll for form-slect-search fields ([#530](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/530)) ([36dec87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36dec87edee8482a14ff395743dbe08b1c5ccb98))
* implemented identity-provider management ([a7dcfdd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7dcfddf7fbc705cc72e4803004f4de261ebf6f4))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* implemented validation for protein change inputs ([#471](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/471)) ([0c38990](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0c38990f9a6c40ed5ca89ec3925b75cf0cfc4a2f))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial implementaion of query info page ([#507](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/507)) ([1a5a797](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1a5a7972c2864ee240c4bad9bba50040cb939ec5))
* initial implementation of admin connection report & loading animation ([#491](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/491)) ([c950c99](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c950c996c3be0f03590fd6b58e67eb84ef525ac4))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* initial permission implementation for rd & mtb use case ([9c58cf1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9c58cf1c401e68fad4db52480cc25185e7046d4a))
* initial refactoring of module registration ([70467ff](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/70467ffe45acf1423d1085122e94a0337df3ee58))
* integrated authup in portal (store,components,pages,...) ([42937a8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/42937a8a41685f0e83b88d578db013fc5ed527e0))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* logical operator switch for medication type ([#563](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/563)) ([9425f33](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9425f33bbe85b1ad10a74e60e2285a7aaa067eed))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* move and prefix core components with letter D ([becfa81](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/becfa815683c284da58d899d5de0efbb36261619))
* multi variant select support ([6671243](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6671243d0ee349f6933b8a172a1fec3a8a338278))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* only display use-case modules on home screen ([2c468f3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2c468f3f159bdd08197a56ef7a90c8600b6858c0))
* reimplemented plugin (http-client, ...) installation and procedure ([#465](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/465)) ([dc1af34](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc1af345e5509f60a9f0a8deda678e0af5ac2f4f))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* replaced vue-layout with vuecs ([4e1c90d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4e1c90d3dea4d7ddbff9f46221f10a4defac7bbb))
* search select for visualisations ([51ced11](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/51ced119770b1de162c40bc1b15f5d11f300c5c2))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))
* stretech module link over container on home page ([a7fc1c7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7fc1c7d4d5aa627b25794ca4278eb90123eb7e8))
* therapy-response table ([#636](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/636)) ([af39643](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/af3964303d93893fceed724fd41b74ccba0a28b6))
* view for nested query summary (distribution with children) ([#569](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/569)) ([dcb6305](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dcb630519e1f628f9b15fea30c154fb849e1be08))


### Bug Fixes

* better convention for hgvs 3-letter validation message ([3f71bed](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3f71bed7a636212b14724ee825f9387df7c0e4e9))
* cookie access in authup plugin ([df9146d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/df9146d1a72f6b56477201f3e45b46c4f8389037))
* **deps:** bump @authup/client-web-kit ([#560](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/560)) ([8417cec](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8417cece735865bb994510d67c33ffb3f8fad950))
* **deps:** bump @authup/client-web-kit ([#574](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/574)) ([9b574fe](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9b574fea5b905d4f3fd08312e43f5101934f527c))
* **deps:** bump @authup/core-kit from 1.0.0-beta.18 to 1.0.0-beta.19 ([#570](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/570)) ([7a1bab5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7a1bab55c0425d471da18db91983674e4e4c8239))
* **deps:** bump bootstrap-vue-next from 0.20.0 to 0.21.0 ([#504](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/504)) ([8b40b91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b40b91907ffbda606570e8008ecc4b5343e939c))
* **deps:** bump bootstrap-vue-next from 0.21.0 to 0.21.2 ([#519](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/519)) ([d0fffb2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0fffb2e4980654751f1d6866312f211860ed381))
* **deps:** bump bootstrap-vue-next from 0.21.2 to 0.22.1 ([#548](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/548)) ([1839a77](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1839a77d6642481952fb512031d7829260100459))
* **deps:** bump bootstrap-vue-next from 0.22.1 to 0.22.2 ([#565](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/565)) ([742919b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/742919b0534ffaded3a29c21fe8be2d87d59109f))
* **deps:** bump bootstrap-vue-next from 0.22.2 to 0.23.5 ([#609](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/609)) ([0e1aed3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0e1aed385a77b9807e3c5aef03025e01e209014a))
* **deps:** bump bootstrap-vue-next from 0.23.5 to 0.24.0 ([#622](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/622)) ([c980fe3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c980fe3276989dafe0d5ca981412dbb49404b13c))
* **deps:** bump hapic from 2.5.0 to 2.5.1 ([#357](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/357)) ([3d08a73](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3d08a73d77efe86d6e59569a56c1ddded798baa0))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* **deps:** bump vue from 3.4.29 to 3.4.30 ([#556](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/556)) ([ba37564](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ba375640edd7ec28f6d19b8c6eeca4f7b10e11c8))
* **deps:** bump vue from 3.4.30 to 3.4.32 ([#617](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/617)) ([c0f0fa8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c0f0fa8bf71086188baea51b7330cb640f83b12b))
* disable scanPageMeta temporarily ([afd26af](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/afd26af9e84ac2be9c34b01ff10d9094de3f495d))
* hot fix for admin section ([dfafc8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dfafc8ab4130001e260d718093dbd9272fadfc99))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* modules grid view on overview page ([d73ed64](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d73ed64b43d0d6a6832c3b3ac457e61ce09c2901))
* overflow behaviour ([cda2484](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/cda2484831a7f4f71473458a3d7faa89e975e858))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* rendering home page ([76fb0bc](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/76fb0bce0a095f683a30ff7b9f0f6b807def5337))
* set default authup locale to to de ([fc5f604](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/fc5f604ef2d6b78ab5aa615980bec51637bdb56d))
* word breaks in patient view ([e866308](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e8663081b999967124b022c7e3591b2560abb06e))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.16.0 to ^1.17.0
    * @dnpm-dip/kit bumped from ^1.12.2 to ^1.13.0
    * @dnpm-dip/mtb bumped from ^1.16.1 to ^1.17.0
    * @dnpm-dip/rd bumped from ^1.16.1 to ^1.16.2

## [1.15.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.14.3...v1.15.0) (2024-07-23)


### Features

* add admin area with user- & role-management ([49ba49c](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/49ba49c1e18c95121e49ee8ea68dd099a6fe13be))
* add initial module boxes on home view ([d0e94cd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0e94cd019c0c8bbbe7dca7f42db9100b912f546))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* dedicated admin module/package ([#499](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/499)) ([ff07176](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff0717649e9cdb18099256be79a37cc8765b866d))
* implemeneted infinite-scroll for form-slect-search fields ([#530](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/530)) ([36dec87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36dec87edee8482a14ff395743dbe08b1c5ccb98))
* implemented identity-provider management ([a7dcfdd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7dcfddf7fbc705cc72e4803004f4de261ebf6f4))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* implemented validation for protein change inputs ([#471](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/471)) ([0c38990](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0c38990f9a6c40ed5ca89ec3925b75cf0cfc4a2f))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial implementaion of query info page ([#507](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/507)) ([1a5a797](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1a5a7972c2864ee240c4bad9bba50040cb939ec5))
* initial implementation of admin connection report & loading animation ([#491](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/491)) ([c950c99](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c950c996c3be0f03590fd6b58e67eb84ef525ac4))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* initial permission implementation for rd & mtb use case ([9c58cf1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9c58cf1c401e68fad4db52480cc25185e7046d4a))
* initial refactoring of module registration ([70467ff](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/70467ffe45acf1423d1085122e94a0337df3ee58))
* integrated authup in portal (store,components,pages,...) ([42937a8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/42937a8a41685f0e83b88d578db013fc5ed527e0))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* logical operator switch for medication type ([#563](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/563)) ([9425f33](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9425f33bbe85b1ad10a74e60e2285a7aaa067eed))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* move and prefix core components with letter D ([becfa81](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/becfa815683c284da58d899d5de0efbb36261619))
* multi variant select support ([6671243](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6671243d0ee349f6933b8a172a1fec3a8a338278))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* only display use-case modules on home screen ([2c468f3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2c468f3f159bdd08197a56ef7a90c8600b6858c0))
* reimplemented plugin (http-client, ...) installation and procedure ([#465](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/465)) ([dc1af34](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc1af345e5509f60a9f0a8deda678e0af5ac2f4f))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* replaced vue-layout with vuecs ([4e1c90d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4e1c90d3dea4d7ddbff9f46221f10a4defac7bbb))
* search select for visualisations ([51ced11](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/51ced119770b1de162c40bc1b15f5d11f300c5c2))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))
* stretech module link over container on home page ([a7fc1c7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7fc1c7d4d5aa627b25794ca4278eb90123eb7e8))
* view for nested query summary (distribution with children) ([#569](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/569)) ([dcb6305](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dcb630519e1f628f9b15fea30c154fb849e1be08))


### Bug Fixes

* better convention for hgvs 3-letter validation message ([3f71bed](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3f71bed7a636212b14724ee825f9387df7c0e4e9))
* cookie access in authup plugin ([df9146d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/df9146d1a72f6b56477201f3e45b46c4f8389037))
* **deps:** bump @authup/client-web-kit ([#560](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/560)) ([8417cec](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8417cece735865bb994510d67c33ffb3f8fad950))
* **deps:** bump @authup/client-web-kit ([#574](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/574)) ([9b574fe](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9b574fea5b905d4f3fd08312e43f5101934f527c))
* **deps:** bump @authup/core-kit from 1.0.0-beta.18 to 1.0.0-beta.19 ([#570](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/570)) ([7a1bab5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7a1bab55c0425d471da18db91983674e4e4c8239))
* **deps:** bump bootstrap-vue-next from 0.20.0 to 0.21.0 ([#504](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/504)) ([8b40b91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b40b91907ffbda606570e8008ecc4b5343e939c))
* **deps:** bump bootstrap-vue-next from 0.21.0 to 0.21.2 ([#519](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/519)) ([d0fffb2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0fffb2e4980654751f1d6866312f211860ed381))
* **deps:** bump bootstrap-vue-next from 0.21.2 to 0.22.1 ([#548](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/548)) ([1839a77](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1839a77d6642481952fb512031d7829260100459))
* **deps:** bump bootstrap-vue-next from 0.22.1 to 0.22.2 ([#565](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/565)) ([742919b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/742919b0534ffaded3a29c21fe8be2d87d59109f))
* **deps:** bump bootstrap-vue-next from 0.22.2 to 0.23.5 ([#609](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/609)) ([0e1aed3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0e1aed385a77b9807e3c5aef03025e01e209014a))
* **deps:** bump bootstrap-vue-next from 0.23.5 to 0.24.0 ([#622](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/622)) ([c980fe3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c980fe3276989dafe0d5ca981412dbb49404b13c))
* **deps:** bump hapic from 2.5.0 to 2.5.1 ([#357](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/357)) ([3d08a73](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3d08a73d77efe86d6e59569a56c1ddded798baa0))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* **deps:** bump vue from 3.4.29 to 3.4.30 ([#556](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/556)) ([ba37564](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ba375640edd7ec28f6d19b8c6eeca4f7b10e11c8))
* **deps:** bump vue from 3.4.30 to 3.4.32 ([#617](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/617)) ([c0f0fa8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c0f0fa8bf71086188baea51b7330cb640f83b12b))
* disable scanPageMeta temporarily ([afd26af](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/afd26af9e84ac2be9c34b01ff10d9094de3f495d))
* hot fix for admin section ([dfafc8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dfafc8ab4130001e260d718093dbd9272fadfc99))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* modules grid view on overview page ([d73ed64](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d73ed64b43d0d6a6832c3b3ac457e61ce09c2901))
* overflow behaviour ([cda2484](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/cda2484831a7f4f71473458a3d7faa89e975e858))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* rendering home page ([76fb0bc](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/76fb0bce0a095f683a30ff7b9f0f6b807def5337))
* set default authup locale to to de ([fc5f604](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/fc5f604ef2d6b78ab5aa615980bec51637bdb56d))
* word breaks in patient view ([e866308](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e8663081b999967124b022c7e3591b2560abb06e))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/kit bumped from ^1.12.1 to ^1.12.2
    * @dnpm-dip/mtb bumped from ^1.16.0 to ^1.16.1
    * @dnpm-dip/rd bumped from ^1.16.0 to ^1.16.1

## [1.14.3](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.14.2...v1.14.3) (2024-07-19)


### Bug Fixes

* **deps:** bump bootstrap-vue-next from 0.22.2 to 0.23.5 ([#609](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/609)) ([0e1aed3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0e1aed385a77b9807e3c5aef03025e01e209014a))
* **deps:** bump bootstrap-vue-next from 0.23.5 to 0.24.0 ([#622](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/622)) ([c980fe3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c980fe3276989dafe0d5ca981412dbb49404b13c))
* **deps:** bump vue from 3.4.30 to 3.4.32 ([#617](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/617)) ([c0f0fa8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c0f0fa8bf71086188baea51b7330cb640f83b12b))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.15.0 to ^1.16.0
    * @dnpm-dip/kit bumped from ^1.12.0 to ^1.12.1
    * @dnpm-dip/mtb bumped from ^1.15.0 to ^1.16.0
    * @dnpm-dip/rd bumped from ^1.15.0 to ^1.16.0

## [1.14.2](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.14.1...v1.14.2) (2024-07-04)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.14.0 to ^1.15.0
    * @dnpm-dip/mtb bumped from ^1.14.1 to ^1.15.0
    * @dnpm-dip/rd bumped from ^1.14.0 to ^1.15.0

## [1.14.1](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.14.0...v1.14.1) (2024-07-01)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/mtb bumped from ^1.14.0 to ^1.14.1
    * @dnpm-dip/rd bumped from ^1.13.2 to ^1.14.0

## [1.14.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.13.1...v1.14.0) (2024-07-01)


### Features

* logical operator switch for medication type ([#563](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/563)) ([9425f33](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9425f33bbe85b1ad10a74e60e2285a7aaa067eed))
* view for nested query summary (distribution with children) ([#569](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/569)) ([dcb6305](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dcb630519e1f628f9b15fea30c154fb849e1be08))


### Bug Fixes

* **deps:** bump @authup/client-web-kit ([#560](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/560)) ([8417cec](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8417cece735865bb994510d67c33ffb3f8fad950))
* **deps:** bump @authup/client-web-kit ([#574](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/574)) ([9b574fe](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9b574fea5b905d4f3fd08312e43f5101934f527c))
* **deps:** bump @authup/core-kit from 1.0.0-beta.18 to 1.0.0-beta.19 ([#570](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/570)) ([7a1bab5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7a1bab55c0425d471da18db91983674e4e4c8239))
* **deps:** bump bootstrap-vue-next from 0.21.2 to 0.22.1 ([#548](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/548)) ([1839a77](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1839a77d6642481952fb512031d7829260100459))
* **deps:** bump bootstrap-vue-next from 0.22.1 to 0.22.2 ([#565](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/565)) ([742919b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/742919b0534ffaded3a29c21fe8be2d87d59109f))
* **deps:** bump vue from 3.4.29 to 3.4.30 ([#556](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/556)) ([ba37564](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ba375640edd7ec28f6d19b8c6eeca4f7b10e11c8))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.13.1 to ^1.14.0
    * @dnpm-dip/mtb bumped from ^1.13.1 to ^1.14.0
    * @dnpm-dip/rd bumped from ^1.13.1 to ^1.13.2

## [1.13.1](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.13.0...v1.13.1) (2024-06-24)


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.13.0 to ^1.13.1
    * @dnpm-dip/mtb bumped from ^1.13.0 to ^1.13.1
    * @dnpm-dip/rd bumped from ^1.13.0 to ^1.13.1

## [1.13.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.12.0...v1.13.0) (2024-06-17)


### Features

* implemeneted infinite-scroll for form-slect-search fields ([#530](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/530)) ([36dec87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36dec87edee8482a14ff395743dbe08b1c5ccb98))


### Bug Fixes

* cookie access in authup plugin ([df9146d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/df9146d1a72f6b56477201f3e45b46c4f8389037))
* **deps:** bump bootstrap-vue-next from 0.21.0 to 0.21.2 ([#519](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/519)) ([d0fffb2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0fffb2e4980654751f1d6866312f211860ed381))
* hot fix for admin section ([dfafc8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dfafc8ab4130001e260d718093dbd9272fadfc99))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.12.1 to ^1.13.0
    * @dnpm-dip/mtb bumped from ^1.12.0 to ^1.13.0
    * @dnpm-dip/rd bumped from ^1.12.0 to ^1.13.0

## [1.12.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.11.0...v1.12.0) (2024-06-07)


### Features

* add admin area with user- & role-management ([49ba49c](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/49ba49c1e18c95121e49ee8ea68dd099a6fe13be))
* add initial module boxes on home view ([d0e94cd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0e94cd019c0c8bbbe7dca7f42db9100b912f546))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* dedicated admin module/package ([#499](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/499)) ([ff07176](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff0717649e9cdb18099256be79a37cc8765b866d))
* implemented identity-provider management ([a7dcfdd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7dcfddf7fbc705cc72e4803004f4de261ebf6f4))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* implemented validation for protein change inputs ([#471](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/471)) ([0c38990](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0c38990f9a6c40ed5ca89ec3925b75cf0cfc4a2f))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial implementaion of query info page ([#507](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/507)) ([1a5a797](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1a5a7972c2864ee240c4bad9bba50040cb939ec5))
* initial implementation of admin connection report & loading animation ([#491](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/491)) ([c950c99](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c950c996c3be0f03590fd6b58e67eb84ef525ac4))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* initial permission implementation for rd & mtb use case ([9c58cf1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9c58cf1c401e68fad4db52480cc25185e7046d4a))
* initial refactoring of module registration ([70467ff](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/70467ffe45acf1423d1085122e94a0337df3ee58))
* integrated authup in portal (store,components,pages,...) ([42937a8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/42937a8a41685f0e83b88d578db013fc5ed527e0))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* move and prefix core components with letter D ([becfa81](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/becfa815683c284da58d899d5de0efbb36261619))
* multi variant select support ([6671243](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6671243d0ee349f6933b8a172a1fec3a8a338278))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* only display use-case modules on home screen ([2c468f3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2c468f3f159bdd08197a56ef7a90c8600b6858c0))
* reimplemented plugin (http-client, ...) installation and procedure ([#465](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/465)) ([dc1af34](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc1af345e5509f60a9f0a8deda678e0af5ac2f4f))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* replaced vue-layout with vuecs ([4e1c90d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4e1c90d3dea4d7ddbff9f46221f10a4defac7bbb))
* search select for visualisations ([51ced11](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/51ced119770b1de162c40bc1b15f5d11f300c5c2))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))
* stretech module link over container on home page ([a7fc1c7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7fc1c7d4d5aa627b25794ca4278eb90123eb7e8))


### Bug Fixes

* better convention for hgvs 3-letter validation message ([3f71bed](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3f71bed7a636212b14724ee825f9387df7c0e4e9))
* **deps:** bump bootstrap-vue-next from 0.20.0 to 0.21.0 ([#504](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/504)) ([8b40b91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b40b91907ffbda606570e8008ecc4b5343e939c))
* **deps:** bump hapic from 2.5.0 to 2.5.1 ([#357](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/357)) ([3d08a73](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3d08a73d77efe86d6e59569a56c1ddded798baa0))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* hot fix for admin section ([dfafc8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dfafc8ab4130001e260d718093dbd9272fadfc99))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* modules grid view on overview page ([d73ed64](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d73ed64b43d0d6a6832c3b3ac457e61ce09c2901))
* overflow behaviour ([cda2484](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/cda2484831a7f4f71473458a3d7faa89e975e858))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* rendering home page ([76fb0bc](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/76fb0bce0a095f683a30ff7b9f0f6b807def5337))
* set default authup locale to to de ([fc5f604](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/fc5f604ef2d6b78ab5aa615980bec51637bdb56d))
* word breaks in patient view ([e866308](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e8663081b999967124b022c7e3591b2560abb06e))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.12.0 to ^1.12.1
    * @dnpm-dip/kit bumped from ^1.11.0 to ^1.12.0
    * @dnpm-dip/mtb bumped from ^1.11.0 to ^1.12.0
    * @dnpm-dip/rd bumped from ^1.11.0 to ^1.12.0

## [1.11.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.10.1...v1.11.0) (2024-06-07)


### Features

* dedicated admin module/package ([#499](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/499)) ([ff07176](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff0717649e9cdb18099256be79a37cc8765b866d))
* initial implementaion of query info page ([#507](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/507)) ([1a5a797](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1a5a7972c2864ee240c4bad9bba50040cb939ec5))
* initial implementation of admin connection report & loading animation ([#491](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/491)) ([c950c99](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c950c996c3be0f03590fd6b58e67eb84ef525ac4))
* initial permission implementation for rd & mtb use case ([9c58cf1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9c58cf1c401e68fad4db52480cc25185e7046d4a))
* initial refactoring of module registration ([70467ff](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/70467ffe45acf1423d1085122e94a0337df3ee58))
* only display use-case modules on home screen ([2c468f3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2c468f3f159bdd08197a56ef7a90c8600b6858c0))
* stretech module link over container on home page ([a7fc1c7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7fc1c7d4d5aa627b25794ca4278eb90123eb7e8))


### Bug Fixes

* **deps:** bump bootstrap-vue-next from 0.20.0 to 0.21.0 ([#504](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/504)) ([8b40b91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b40b91907ffbda606570e8008ecc4b5343e939c))
* overflow behaviour ([cda2484](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/cda2484831a7f4f71473458a3d7faa89e975e858))
* rendering home page ([76fb0bc](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/76fb0bce0a095f683a30ff7b9f0f6b807def5337))
* word breaks in patient view ([e866308](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e8663081b999967124b022c7e3591b2560abb06e))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.11.0 to ^1.12.0
    * @dnpm-dip/kit bumped from ^1.10.0 to ^1.11.0
    * @dnpm-dip/mtb bumped from ^1.10.1 to ^1.11.0
    * @dnpm-dip/rd bumped from ^1.10.1 to ^1.11.0

## [1.10.1](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.10.0...v1.10.1) (2024-05-21)


### Bug Fixes

* better convention for hgvs 3-letter validation message ([3f71bed](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3f71bed7a636212b14724ee825f9387df7c0e4e9))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.10.0 to ^1.11.0
    * @dnpm-dip/mtb bumped from ^1.10.0 to ^1.10.1
    * @dnpm-dip/rd bumped from ^1.10.0 to ^1.10.1

## [1.10.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.9.0...v1.10.0) (2024-05-21)


### Features

* add admin area with user- & role-management ([49ba49c](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/49ba49c1e18c95121e49ee8ea68dd099a6fe13be))
* add initial module boxes on home view ([d0e94cd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0e94cd019c0c8bbbe7dca7f42db9100b912f546))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* implemented identity-provider management ([a7dcfdd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7dcfddf7fbc705cc72e4803004f4de261ebf6f4))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* implemented validation for protein change inputs ([#471](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/471)) ([0c38990](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0c38990f9a6c40ed5ca89ec3925b75cf0cfc4a2f))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* integrated authup in portal (store,components,pages,...) ([42937a8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/42937a8a41685f0e83b88d578db013fc5ed527e0))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* move and prefix core components with letter D ([becfa81](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/becfa815683c284da58d899d5de0efbb36261619))
* multi variant select support ([6671243](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6671243d0ee349f6933b8a172a1fec3a8a338278))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* reimplemented plugin (http-client, ...) installation and procedure ([#465](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/465)) ([dc1af34](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc1af345e5509f60a9f0a8deda678e0af5ac2f4f))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* replaced vue-layout with vuecs ([4e1c90d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4e1c90d3dea4d7ddbff9f46221f10a4defac7bbb))
* search select for visualisations ([51ced11](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/51ced119770b1de162c40bc1b15f5d11f300c5c2))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))


### Bug Fixes

* **deps:** bump hapic from 2.5.0 to 2.5.1 ([#357](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/357)) ([3d08a73](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3d08a73d77efe86d6e59569a56c1ddded798baa0))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* modules grid view on overview page ([d73ed64](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d73ed64b43d0d6a6832c3b3ac457e61ce09c2901))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* set default authup locale to to de ([fc5f604](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/fc5f604ef2d6b78ab5aa615980bec51637bdb56d))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.9.0 to ^1.10.0
    * @dnpm-dip/kit bumped from ^1.9.0 to ^1.10.0
    * @dnpm-dip/mtb bumped from ^1.9.0 to ^1.10.0
    * @dnpm-dip/rd bumped from ^1.9.0 to ^1.10.0

## [1.9.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/portal-v1.8.0...portal-v1.9.0) (2024-05-17)


### Features

* add admin area with user- & role-management ([49ba49c](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/49ba49c1e18c95121e49ee8ea68dd099a6fe13be))
* add initial module boxes on home view ([d0e94cd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0e94cd019c0c8bbbe7dca7f42db9100b912f546))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* implemented identity-provider management ([a7dcfdd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7dcfddf7fbc705cc72e4803004f4de261ebf6f4))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* integrated authup in portal (store,components,pages,...) ([42937a8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/42937a8a41685f0e83b88d578db013fc5ed527e0))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* move and prefix core components with letter D ([becfa81](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/becfa815683c284da58d899d5de0efbb36261619))
* multi variant select support ([6671243](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6671243d0ee349f6933b8a172a1fec3a8a338278))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* reimplemented plugin (http-client, ...) installation and procedure ([#465](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/465)) ([dc1af34](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc1af345e5509f60a9f0a8deda678e0af5ac2f4f))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* replaced vue-layout with vuecs ([4e1c90d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4e1c90d3dea4d7ddbff9f46221f10a4defac7bbb))
* search select for visualisations ([51ced11](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/51ced119770b1de162c40bc1b15f5d11f300c5c2))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))


### Bug Fixes

* **deps:** bump hapic from 2.5.0 to 2.5.1 ([#357](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/357)) ([3d08a73](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3d08a73d77efe86d6e59569a56c1ddded798baa0))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* modules grid view on overview page ([d73ed64](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d73ed64b43d0d6a6832c3b3ac457e61ce09c2901))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* set default authup locale to to de ([fc5f604](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/fc5f604ef2d6b78ab5aa615980bec51637bdb56d))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.8.0 to ^1.9.0
    * @dnpm-dip/kit bumped from ^1.8.0 to ^1.9.0
    * @dnpm-dip/mtb bumped from ^1.8.0 to ^1.9.0
    * @dnpm-dip/rd bumped from ^1.8.0 to ^1.9.0

## [1.8.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.7.0...v1.8.0) (2024-05-09)


### Features

* add admin area with user- & role-management ([49ba49c](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/49ba49c1e18c95121e49ee8ea68dd099a6fe13be))
* add initial module boxes on home view ([d0e94cd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0e94cd019c0c8bbbe7dca7f42db9100b912f546))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* implemented identity-provider management ([a7dcfdd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7dcfddf7fbc705cc72e4803004f4de261ebf6f4))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* integrated authup in portal (store,components,pages,...) ([42937a8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/42937a8a41685f0e83b88d578db013fc5ed527e0))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* move and prefix core components with letter D ([becfa81](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/becfa815683c284da58d899d5de0efbb36261619))
* multi variant select support ([6671243](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6671243d0ee349f6933b8a172a1fec3a8a338278))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* replaced vue-layout with vuecs ([4e1c90d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4e1c90d3dea4d7ddbff9f46221f10a4defac7bbb))
* search select for visualisations ([51ced11](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/51ced119770b1de162c40bc1b15f5d11f300c5c2))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))


### Bug Fixes

* **deps:** bump hapic from 2.5.0 to 2.5.1 ([#357](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/357)) ([3d08a73](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3d08a73d77efe86d6e59569a56c1ddded798baa0))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* modules grid view on overview page ([d73ed64](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d73ed64b43d0d6a6832c3b3ac457e61ce09c2901))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* set default authup locale to to de ([fc5f604](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/fc5f604ef2d6b78ab5aa615980bec51637bdb56d))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.7.0 to ^1.8.0
    * @dnpm-dip/kit bumped from ^1.7.0 to ^1.8.0
    * @dnpm-dip/mtb bumped from ^1.7.0 to ^1.8.0
    * @dnpm-dip/rd bumped from ^1.7.0 to ^1.8.0

## [1.7.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/portal-v1.6.0...portal-v1.7.0) (2024-03-13)


### Features

* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* search select for visualisations ([51ced11](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/51ced119770b1de162c40bc1b15f5d11f300c5c2))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.6.0 to ^1.7.0
    * @dnpm-dip/kit bumped from ^1.6.0 to ^1.7.0
    * @dnpm-dip/mtb bumped from ^1.6.0 to ^1.7.0
    * @dnpm-dip/rd bumped from ^1.6.0 to ^1.7.0

## [1.6.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/portal-v1.5.0...portal-v1.6.0) (2024-03-07)


### Features

* add admin area with user- & role-management ([49ba49c](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/49ba49c1e18c95121e49ee8ea68dd099a6fe13be))
* implemented identity-provider management ([a7dcfdd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7dcfddf7fbc705cc72e4803004f4de261ebf6f4))
* integrated authup in portal (store,components,pages,...) ([42937a8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/42937a8a41685f0e83b88d578db013fc5ed527e0))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))


### Bug Fixes

* set default authup locale to to de ([fc5f604](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/fc5f604ef2d6b78ab5aa615980bec51637bdb56d))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.5.0 to ^1.6.0
    * @dnpm-dip/kit bumped from ^1.5.0 to ^1.6.0
    * @dnpm-dip/mtb bumped from ^1.5.0 to ^1.6.0
    * @dnpm-dip/rd bumped from ^1.5.0 to ^1.6.0

## [1.5.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/portal-v1.4.0...portal-v1.5.0) (2024-02-29)


### Miscellaneous Chores

* **portal:** Synchronize main versions


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.4.0 to ^1.5.0
    * @dnpm-dip/kit bumped from ^1.4.0 to ^1.5.0
    * @dnpm-dip/mtb bumped from ^1.4.0 to ^1.5.0
    * @dnpm-dip/rd bumped from ^1.4.0 to ^1.5.0

## [1.4.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/portal-v1.3.0...portal-v1.4.0) (2024-02-29)


### Features

* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))


### Bug Fixes

* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* modules grid view on overview page ([d73ed64](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d73ed64b43d0d6a6832c3b3ac457e61ce09c2901))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.3.0 to ^1.4.0
    * @dnpm-dip/kit bumped from ^1.3.0 to ^1.4.0
    * @dnpm-dip/mtb bumped from ^1.3.0 to ^1.4.0
    * @dnpm-dip/rd bumped from ^1.3.0 to ^1.4.0

## [1.3.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/portal-v1.2.0...portal-v1.3.0) (2024-02-15)


### Bug Fixes

* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.2.0 to ^1.3.0
    * @dnpm-dip/kit bumped from ^1.2.0 to ^1.3.0
    * @dnpm-dip/mtb bumped from ^1.2.0 to ^1.3.0
    * @dnpm-dip/rd bumped from ^1.2.0 to ^1.3.0

## [1.2.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/portal-v1.1.3...portal-v1.2.0) (2024-01-31)


### Features

* add initial module boxes on home view ([d0e94cd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0e94cd019c0c8bbbe7dca7f42db9100b912f546))


### Bug Fixes

* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.1.3 to ^1.2.0
    * @dnpm-dip/kit bumped from ^1.1.3 to ^1.2.0
    * @dnpm-dip/mtb bumped from ^1.1.3 to ^1.2.0
    * @dnpm-dip/rd bumped from ^1.1.3 to ^1.2.0

## [1.1.3](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/portal-v1.1.2...portal-v1.1.3) (2024-01-25)


### Miscellaneous Chores

* **portal:** Synchronize main versions


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.1.2 to ^1.1.3
    * @dnpm-dip/kit bumped from ^1.1.2 to ^1.1.3
    * @dnpm-dip/mtb bumped from ^1.1.2 to ^1.1.3
    * @dnpm-dip/rd bumped from ^1.1.2 to ^1.1.3

## [1.1.2](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/portal-v1.1.1...portal-v1.1.2) (2024-01-25)


### Miscellaneous Chores

* **portal:** Synchronize main versions


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.1.1 to ^1.1.2
    * @dnpm-dip/kit bumped from ^1.1.1 to ^1.1.2
    * @dnpm-dip/mtb bumped from ^1.1.1 to ^1.1.2
    * @dnpm-dip/rd bumped from ^1.1.1 to ^1.1.2

## [1.1.1](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/portal-v1.1.0...portal-v1.1.1) (2024-01-25)


### Miscellaneous Chores

* **portal:** Synchronize main versions


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.1.0 to ^1.1.1
    * @dnpm-dip/kit bumped from ^1.1.0 to ^1.1.1
    * @dnpm-dip/mtb bumped from ^1.1.0 to ^1.1.1
    * @dnpm-dip/rd bumped from ^1.1.0 to ^1.1.1

## [1.1.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/portal-v1.0.0...portal-v1.1.0) (2024-01-25)


### Features

* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* move and prefix core components with letter D ([becfa81](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/becfa815683c284da58d899d5de0efbb36261619))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* replaced vue-layout with vuecs ([4e1c90d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4e1c90d3dea4d7ddbff9f46221f10a4defac7bbb))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^1.0.0 to ^1.1.0
    * @dnpm-dip/kit bumped from ^0.0.0 to ^1.1.0
    * @dnpm-dip/mtb bumped from ^0.0.0 to ^1.1.0
    * @dnpm-dip/rd bumped from ^1.0.0 to ^1.1.0

## 1.0.0 (2023-12-21)


### Features

* multi variant select support ([6671243](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6671243d0ee349f6933b8a172a1fec3a8a338278))


### Dependencies

* The following workspace dependencies were updated
  * devDependencies
    * @dnpm-dip/core bumped from ^0.0.8 to ^1.0.0
    * @dnpm-dip/rare-diseases bumped from ^0.0.8 to ^1.0.0

## 0.0.8

### Patch Changes

- [`55662f4`](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/55662f4c4d9c8c80743626bd51ff157fc33eb8cd) Thanks [@tada5hi](https://github.com/tada5hi)! - release docker image

## 0.0.5

### Patch Changes

- [`c03fb9e`](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c03fb9e3388bef2c6098044b23d5a229e8d88e49) Thanks [@tada5hi](https://github.com/tada5hi)! - next patch release

## 0.0.4

### Patch Changes

- [`1dc37fd`](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1dc37fd15da4bd3f73e4922d70eb27e1a6d0ef9e) Thanks [@tada5hi](https://github.com/tada5hi)! - docker release attempt

## 0.0.3

### Patch Changes

- [`3a3421f`](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3a3421f3ba2a685ce3bb320a76dfbad577aa755b) Thanks [@tada5hi](https://github.com/tada5hi)! - force publish

## 0.0.1

### Patch Changes

- [`17c894a`](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/17c894a2a176ced67461be77bdb94ac3281241ed) Thanks [@tada5hi](https://github.com/tada5hi)! - initial release
