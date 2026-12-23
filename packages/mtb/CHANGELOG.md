# Changelog

## [2.1.0](https://github.com/dnpm-dip/portal/compare/v2.1.0...v2.1.0) (2026-12-23)


### Features

* bump authup to beta.79 and vuecs to 4, adopt their new features ([#1396](https://github.com/dnpm-dip/portal/issues/1396)) ([da90fde](https://github.com/dnpm-dip/portal/commit/da90fde6f230b8d50b6708940a3d65f8c65ff4db))
* show the query filters in one panel ([#1398](https://github.com/dnpm-dip/portal/issues/1398)) ([87edc87](https://github.com/dnpm-dip/portal/commit/87edc878b7fd21da5fe6ff26e778053f160ea994))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#1412](https://github.com/dnpm-dip/portal/issues/1412)) ([8fbd597](https://github.com/dnpm-dip/portal/commit/8fbd597e13b8c8dd930245de9dd787b0b0d69a74))
* **deps:** bump the minorandpatch group with 2 updates ([#1386](https://github.com/dnpm-dip/portal/issues/1386)) ([dfca6d3](https://github.com/dnpm-dip/portal/commit/dfca6d3f79ca1f2ef6974442a1e7c543e6f16e99))
* **deps:** bump the minorandpatch group with 3 updates ([#1391](https://github.com/dnpm-dip/portal/issues/1391)) ([e074528](https://github.com/dnpm-dip/portal/commit/e074528f8192cb7eedcd7dff7737e312b447e523))
* **deps:** bump the minorandpatch group with 6 updates ([#1387](https://github.com/dnpm-dip/portal/issues/1387)) ([e168f75](https://github.com/dnpm-dip/portal/commit/e168f7501dd5c4080a1ef26ebd8c77755924d5b1))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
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
  * dependencies
    * @dnpm-dip/http-kit bumped from ^2.0.0 to ^2.1.0
    * @dnpm-dip/kit bumped from ^2.0.0 to ^2.1.0
    * @dnpm-dip/nuxt-kit bumped from ^2.0.0 to ^2.1.0
    * @dnpm-dip/vue bumped from ^2.0.0 to ^2.1.0

## [2.0.0](https://github.com/dnpm-dip/portal/compare/v1.35.0...v2.0.0) (2026-11-10)


### ⚠ BREAKING CHANGES

* **ui:** retire Bootstrap-compat layer for VC components + Tailwind ([#1243](https://github.com/dnpm-dip/portal/issues/1243))
* **ui:** @dnpm-dip/core no longer exports DNav and the nav helper module.

### Features

* apply ZPM feedback to MTB query summary and search form ([#1225](https://github.com/dnpm-dip/portal/issues/1225)) ([a560bfe](https://github.com/dnpm-dip/portal/commit/a560bfefa11aceb1e39b0e294026918e241af580))
* **core:** customizable column labels and per-level config for DKVTable ([#1209](https://github.com/dnpm-dip/portal/issues/1209)) ([bf0be8e](https://github.com/dnpm-dip/portal/commit/bf0be8e8809a074d1f8a554e2de8edf8baaff8f1))
* initial gene alteration distribution view ([572ad23](https://github.com/dnpm-dip/portal/commit/572ad231eba707afcccbbe80d3dd9f4c7a6615cd))
* initial gene-alterations & therapy-response-infos table ([2aa5ff0](https://github.com/dnpm-dip/portal/commit/2aa5ff0f8bb69cf21a469d76efcc5572013f9601))
* migrate UI to rapiq v2 and [@authup](https://github.com/authup) beta.54 ([#1270](https://github.com/dnpm-dip/portal/issues/1270)) ([a5e3c4c](https://github.com/dnpm-dip/portal/commit/a5e3c4c7077a592bd0b57705d86d1efb9b84a921)), closes [#1269](https://github.com/dnpm-dip/portal/issues/1269)
* **mtb:** add coarse therapy responses summary table ([#1293](https://github.com/dnpm-dip/portal/issues/1293)) ([7a1e3cc](https://github.com/dnpm-dip/portal/commit/7a1e3cc479bbd8dae99aac4e3c637306702a89d5))
* **mtb:** adjust api and domain entities due api changes ([f03a7fc](https://github.com/dnpm-dip/portal/commit/f03a7fc9246fd6e3183b3c623670e2ae70d37063))
* **mtb:** apply feedback on query results and search page ([#1337](https://github.com/dnpm-dip/portal/issues/1337)) ([a562384](https://github.com/dnpm-dip/portal/commit/a562384d4074e62e0982686d384f7e296f35ed2d))
* **mtb:** collapsible search criteria sections in MSearchForm ([d9ade60](https://github.com/dnpm-dip/portal/commit/d9ade606183658d203fb76bd271cb0f3b45fd097))
* **mtb:** make therapy response medications clickable to filter ([c6187c8](https://github.com/dnpm-dip/portal/commit/c6187c8d7b5cee1bf34b299209e8ae745429a877))
* **mtb:** render complete patient record per ETL schema ([#1261](https://github.com/dnpm-dip/portal/issues/1261)) ([40c1dd0](https://github.com/dnpm-dip/portal/commit/40c1dd0ae1d56f64a1febbc4d2a58f8ddb8cca28))
* **mtb:** support QueryGeneAlteration object keys in variant distributions ([#1191](https://github.com/dnpm-dip/portal/issues/1191)) ([9010f5f](https://github.com/dnpm-dip/portal/commit/9010f5f41fd57241affae8304e3076a6469e0b2e))
* pagination capabilities for gene-alterations & therapy-infos view ([666fd27](https://github.com/dnpm-dip/portal/commit/666fd27106de7729ab503b2f3ab477ad5f2c845c))
* **portal:** OAuth2 authorization-code (PKCE) login ([#1252](https://github.com/dnpm-dip/portal/issues/1252)) ([2070f24](https://github.com/dnpm-dip/portal/commit/2070f248178ce2780f243674342fb3621a079e3a))
* **query:** move summary sidebar into secondary horizontal nav ([#1202](https://github.com/dnpm-dip/portal/issues/1202)) ([b7f437e](https://github.com/dnpm-dip/portal/commit/b7f437e931c88cab7701a3fefa0f4d51f2b96eec))
* refactored views in mtb medication section ([9827c04](https://github.com/dnpm-dip/portal/commit/9827c04e00e49061dd1c2032b207d83db5580b73))
* remove alternative therapy response views ([a5fa516](https://github.com/dnpm-dip/portal/commit/a5fa516a5b2d97db9bcd035e34b65096aaf8c23c))
* remove custom query mode with targeted site selection ([#1331](https://github.com/dnpm-dip/portal/issues/1331)) ([cbfeed0](https://github.com/dnpm-dip/portal/commit/cbfeed0e8407716c68cb4d76cbc66f7bfff284f7))
* remove score-based default sorting from query summary tables ([#1189](https://github.com/dnpm-dip/portal/issues/1189)) ([ac37d0f](https://github.com/dnpm-dip/portal/commit/ac37d0f36b5233185d0b75c573b112dc195b1cb0))
* show total in response distribution bar ([#1123](https://github.com/dnpm-dip/portal/issues/1123)) ([b9c4daf](https://github.com/dnpm-dip/portal/commit/b9c4daf4c4c57dabd51bcdbaeff65aaac4d5e913))
* skeleton loading views for mtb/rd summary/patients ([#1186](https://github.com/dnpm-dip/portal/issues/1186)) ([a58a566](https://github.com/dnpm-dip/portal/commit/a58a5661202b817c3b9d13a74b372c40c2eb2d11))
* sortable gene-alteration and therapy-response table with Sort I… ([#1180](https://github.com/dnpm-dip/portal/issues/1180)) ([3e3832a](https://github.com/dnpm-dip/portal/commit/3e3832a9322cdc3102fbfc7b0b6d152915eb0767))
* **ui:** migrate to vuecs new majors + Tailwind v4 + validup-vue + authup beta.44 ([#1219](https://github.com/dnpm-dip/portal/issues/1219)) ([8091031](https://github.com/dnpm-dip/portal/commit/8091031e9609bfeb64dc8676eb5b2af5bd8959f7))
* unified query filter box controls with active indicator and reset ([#1201](https://github.com/dnpm-dip/portal/issues/1201)) ([8b3b832](https://github.com/dnpm-dip/portal/commit/8b3b832414d0ee0cf0758097202153da29905344))


### Bug Fixes

* add score column & updated therapy responses api path ([aad0b44](https://github.com/dnpm-dip/portal/commit/aad0b4427ac1750a8160107c44e640ada2d8d165))
* bump authup to v1.0.0-beta.71 and mount alert dialog provider ([#1333](https://github.com/dnpm-dip/portal/issues/1333)) ([0e14e29](https://github.com/dnpm-dip/portal/commit/0e14e29650ded45af710834ae691ff8d7c4fb630))
* bump authup to v1.0.0-beta.72 and resolve realm-owned permissions ([#1338](https://github.com/dnpm-dip/portal/issues/1338)) ([235127f](https://github.com/dnpm-dip/portal/commit/235127fb95acdaf295037b380986d868ba33b77e))
* change tags button color ([cf5f455](https://github.com/dnpm-dip/portal/commit/cf5f455c589f463d606400cafc901c0ded292a66))
* **deps:** bump (dev-) dependencies ([8184011](https://github.com/dnpm-dip/portal/commit/818401134f1f2ae35bd67efa31cc96bef25c654d))
* **deps:** bump [@authup](https://github.com/authup) packages to v1.0.0-beta.52 ([#1258](https://github.com/dnpm-dip/portal/issues/1258)) ([e219630](https://github.com/dnpm-dip/portal/commit/e219630951624999527deb45da1587b3e10d2b5d))
* **deps:** bump @authup/* to 1.0.0-beta.50 + hapic v3 ([#1244](https://github.com/dnpm-dip/portal/issues/1244)) ([04af2e5](https://github.com/dnpm-dip/portal/commit/04af2e502112e48cdcfada2f704d0c401f789272))
* **deps:** bump @authup/* to 1.0.0-beta.59 ([fb1d7dd](https://github.com/dnpm-dip/portal/commit/fb1d7dd577db0aeff6ac5af8df58b91b029bc857))
* **deps:** bump @authup/* to 1.0.0-beta.62 and validup to 2.x ([8aab0d2](https://github.com/dnpm-dip/portal/commit/8aab0d2a924203cff96ba5626226328aff8b2ed2))
* **deps:** bump @nuxt/kit in the majorprod group across 1 directory ([#1111](https://github.com/dnpm-dip/portal/issues/1111)) ([0c076da](https://github.com/dnpm-dip/portal/commit/0c076da557a0b0115cb8d58de6066b8f39a24ba5))
* **deps:** bump authup packages to v1.0.0-beta.67 ([#1314](https://github.com/dnpm-dip/portal/issues/1314)) ([e251ed8](https://github.com/dnpm-dip/portal/commit/e251ed8986aad42f48aeaa7b36f03a6d3ee8336a))
* **deps:** bump authup to v1.0.0-beta.28 ([438a5a5](https://github.com/dnpm-dip/portal/commit/438a5a52e2ed1acbdbc01b838be6e722b46a97cd))
* **deps:** bump authup to v1.0.0-beta.74 and require Node.js 26 ([2ef6c7e](https://github.com/dnpm-dip/portal/commit/2ef6c7e8b6ca9e2ab8cf72e6493462390823bfec))
* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#1138](https://github.com/dnpm-dip/portal/issues/1138)) ([631a93e](https://github.com/dnpm-dip/portal/commit/631a93e9bde0bd6033b069efbe33178812af26c3))
* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1133](https://github.com/dnpm-dip/portal/issues/1133)) ([70e39dc](https://github.com/dnpm-dip/portal/commit/70e39dcda239a9036e27cf458071937b99aec523))
* **deps:** bump the minorandpatch group across 1 directory with 11 updates ([#1152](https://github.com/dnpm-dip/portal/issues/1152)) ([ab4dab0](https://github.com/dnpm-dip/portal/commit/ab4dab0e888fbea0c37f7a9591fe7b822231d908))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#1174](https://github.com/dnpm-dip/portal/issues/1174)) ([308d434](https://github.com/dnpm-dip/portal/commit/308d434c583df1a96c04408db2ecbea81df4cc9a))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#1289](https://github.com/dnpm-dip/portal/issues/1289)) ([f0bf409](https://github.com/dnpm-dip/portal/commit/f0bf409191ef55bc89032e7503cb414770211ce7))
* **deps:** bump the minorandpatch group across 1 directory with 16 updates ([#1325](https://github.com/dnpm-dip/portal/issues/1325)) ([2f912f2](https://github.com/dnpm-dip/portal/commit/2f912f221b16e3a22132a526a5fd46bece4fb258))
* **deps:** bump the minorandpatch group across 1 directory with 19 updates ([#1198](https://github.com/dnpm-dip/portal/issues/1198)) ([dec2a66](https://github.com/dnpm-dip/portal/commit/dec2a669520b16cd199abf5521566b86791b3f24))
* **deps:** bump the minorandpatch group across 1 directory with 20 updates ([#1121](https://github.com/dnpm-dip/portal/issues/1121)) ([3a29fb4](https://github.com/dnpm-dip/portal/commit/3a29fb462c2689452f762954c83e821e4ff86d05))
* **deps:** bump the minorandpatch group across 1 directory with 23 updates ([#1251](https://github.com/dnpm-dip/portal/issues/1251)) ([b35fe1d](https://github.com/dnpm-dip/portal/commit/b35fe1d709213f0d42c70984311db3121a4b0f31))
* **deps:** bump the minorandpatch group across 1 directory with 26 updates ([#1166](https://github.com/dnpm-dip/portal/issues/1166)) ([2949cab](https://github.com/dnpm-dip/portal/commit/2949cabfe88c4841f19347499c20b4297b24cf37))
* **deps:** bump the minorandpatch group across 1 directory with 28 updates ([#1245](https://github.com/dnpm-dip/portal/issues/1245)) ([ece6b99](https://github.com/dnpm-dip/portal/commit/ece6b99832e224052bc761959d8f289d43541406))
* **deps:** bump the minorandpatch group across 1 directory with 45 updates ([#1348](https://github.com/dnpm-dip/portal/issues/1348)) ([3be2638](https://github.com/dnpm-dip/portal/commit/3be263852ba16c8e41f37a8822ecba25f963f87e))
* **deps:** bump the minorandpatch group across 1 directory with 8 updates ([#1145](https://github.com/dnpm-dip/portal/issues/1145)) ([91fc60a](https://github.com/dnpm-dip/portal/commit/91fc60ac778b6ad4fc675bf4907a9fd240fae646))
* **deps:** bump the minorandpatch group across 1 directory with 9 updates ([#1207](https://github.com/dnpm-dip/portal/issues/1207)) ([d66741b](https://github.com/dnpm-dip/portal/commit/d66741bc4faa9264b189401138e1a989f7c1be29))
* don't show score ([e8ba5be](https://github.com/dnpm-dip/portal/commit/e8ba5be13f2213fbe70fbfe738e4e58abf0e1983))
* flex wrap site list in query overview ([9110d4b](https://github.com/dnpm-dip/portal/commit/9110d4b51017c0846b083f0b2740253aab4f36d7))
* migrate Authup integration to beta.68 ([#1318](https://github.com/dnpm-dip/portal/issues/1318)) ([d7e8983](https://github.com/dnpm-dip/portal/commit/d7e89838b662a1afe0e205338b91f86d69afb32c))
* minor naming changes for therapy response infos view ([59c4260](https://github.com/dnpm-dip/portal/commit/59c4260c9a3b8cba6c23f2200182a412cd9b1b0c))
* mtb query feedback (filter encoding, therapy responses, count formatting) ([#1313](https://github.com/dnpm-dip/portal/issues/1313)) ([f03b07e](https://github.com/dnpm-dip/portal/commit/f03b07e69ce67ea085355854f4dcce4effefff9a))
* **mtb:** align query summary with updated result-set API ([403dbef](https://github.com/dnpm-dip/portal/commit/403dbeff868fd8083c212f15c71584ebb69dc237))
* **mtb:** enable alteration-level medication distribution navigation ([#1339](https://github.com/dnpm-dip/portal/issues/1339)) ([f7498fa](https://github.com/dnpm-dip/portal/commit/f7498faa82f9ebeea6902635e5fbbbe7b87e9468))
* paginate therapy responses and gene alterations via api ([a874cee](https://github.com/dnpm-dip/portal/commit/a874ceed96944942d2f867070cb39e5bcb679a6b))
* reading and submitting dnaChange & proteinChange ([#1137](https://github.com/dnpm-dip/portal/issues/1137)) ([7a0a64b](https://github.com/dnpm-dip/portal/commit/7a0a64b2bad494d7e1e6381a973711cc00654e4d))
* rename negated query property to wildtype ([736c84b](https://github.com/dnpm-dip/portal/commit/736c84bb05f6cb5a90dde1f756a8735cc5f02d30))
* rendering gene alteration as string ([9c744b4](https://github.com/dnpm-dip/portal/commit/9c744b41e7df3a012ca5feec097a98ba53cf0416))
* rendering gene alteration text ([17f97bf](https://github.com/dnpm-dip/portal/commit/17f97bfc66a7e41aa18b5f394642e7b164d83379))
* rendering item.medicationRecommendations in plans view ([5dfc52f](https://github.com/dnpm-dip/portal/commit/5dfc52f30e59b40bf5484e62c3fad39c1d741d0a))
* sorting for therapy response table ([263104d](https://github.com/dnpm-dip/portal/commit/263104d81be5d39eeafc1456852faabcc0efcce3))


### Code Refactoring

* **ui:** retire Bootstrap-compat layer for VC components + Tailwind ([#1243](https://github.com/dnpm-dip/portal/issues/1243)) ([f8277e8](https://github.com/dnpm-dip/portal/commit/f8277e8021a341a77138e3376bac1e40316c27dd))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/http-kit bumped from ^0.0.0 to ^2.0.0
    * @dnpm-dip/kit bumped from ^0.0.0 to ^2.0.0
    * @dnpm-dip/nuxt-kit bumped from ^1.28.1 to ^2.0.0
    * @dnpm-dip/vue bumped from ^1.35.0 to ^2.0.0

## [1.35.0](https://github.com/dnpm-dip/portal/compare/v1.34.0...v1.35.0) (2025-08-06)


### Features

* bump authup & common token hook ([26df00d](https://github.com/dnpm-dip/portal/commit/26df00dc87e3c07ec47d9268187d68cc975d0dca))
* mvh changes ([#1045](https://github.com/dnpm-dip/portal/issues/1045)) ([910ad96](https://github.com/dnpm-dip/portal/commit/910ad96c153648807ba7a8f5bad5174ee4c0f363))


### Bug Fixes

* adjust to latest mtb model changes ([b13d245](https://github.com/dnpm-dip/portal/commit/b13d245108baa0d821a7dacd3364870573a2e3ab))
* cardinality of mtb medication recommendation ([703b9d3](https://github.com/dnpm-dip/portal/commit/703b9d352ea59e90260da368ecb0dccb9a6811a3))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1067](https://github.com/dnpm-dip/portal/issues/1067)) ([5f6a7dc](https://github.com/dnpm-dip/portal/commit/5f6a7dc1bb5c03d2e462dc6b17692375f6cc3acb))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1078](https://github.com/dnpm-dip/portal/issues/1078)) ([021fa77](https://github.com/dnpm-dip/portal/commit/021fa774afd9c60fe53d612dbdd7caed7c9ef248))
* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#1093](https://github.com/dnpm-dip/portal/issues/1093)) ([d713a24](https://github.com/dnpm-dip/portal/commit/d713a24131a2e7fcd3d125acdbe907c0ab3af392))
* **deps:** bump the minorandpatch group across 1 directory with 23 updates ([#1044](https://github.com/dnpm-dip/portal/issues/1044)) ([4f807e2](https://github.com/dnpm-dip/portal/commit/4f807e2b199c95778cc850aa0127843e8a01ca7f))
* **deps:** bump the minorandpatch group across 1 directory with 6 updates ([#1054](https://github.com/dnpm-dip/portal/issues/1054)) ([7c2b3b2](https://github.com/dnpm-dip/portal/commit/7c2b3b273bf99188eec7281862e97b4bb642b8f2))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.34.0 to ^1.35.0
    * @dnpm-dip/kit bumped from ^1.28.0 to ^1.28.1

## [1.34.0](https://github.com/dnpm-dip/portal/compare/v1.33.0...v1.34.0) (2025-04-08)


### Features

* migrated to authup v1.0.0-beta.25 ([d30b4d4](https://github.com/dnpm-dip/portal/commit/d30b4d4e1057aac9ecfafb2a95cedcce97866633))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 4 updates ([#1028](https://github.com/dnpm-dip/portal/issues/1028)) ([39f9053](https://github.com/dnpm-dip/portal/commit/39f905308671c52774cbc63f054e8cc57cdea3ef))
* spelling in query modul ([37e66df](https://github.com/dnpm-dip/portal/commit/37e66df2d1a4851312fdff6707f0a36eb7b2534a))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.33.0 to ^1.34.0
    * @dnpm-dip/kit bumped from ^1.27.1 to ^1.28.0

## [1.33.0](https://github.com/dnpm-dip/portal/compare/v1.32.0...v1.33.0) (2025-03-31)


### Features

* enbale setting name for prepared queries ([#1018](https://github.com/dnpm-dip/portal/issues/1018)) ([6fe2abb](https://github.com/dnpm-dip/portal/commit/6fe2abbb28a30b709997cbe8bd59daa7059a6f24))


### Bug Fixes

* **deps:** bump bootstrap-vue-next ([#1014](https://github.com/dnpm-dip/portal/issues/1014)) ([9865190](https://github.com/dnpm-dip/portal/commit/98651905e4c5042c8efab71b00f5662cac6f935f))
* **deps:** bump bootstrap-vue-next in the minorandpatch group ([#1020](https://github.com/dnpm-dip/portal/issues/1020)) ([f84a8d8](https://github.com/dnpm-dip/portal/commit/f84a8d836873f60b9fa4a1977e4629f0801be38b))
* **deps:** bump the minorandpatch group across 1 directory with 3 updates ([#1023](https://github.com/dnpm-dip/portal/issues/1023)) ([fbfdebf](https://github.com/dnpm-dip/portal/commit/fbfdebf2a17c9b4a1eefe6cc220991494360efff))
* **deps:** bump the minorandpatch group with 3 updates ([#1024](https://github.com/dnpm-dip/portal/issues/1024)) ([488ad17](https://github.com/dnpm-dip/portal/commit/488ad179b8dce6a9f96b6ce860ffc80224c28157))
* medication submission in mtb search form ([c94ce67](https://github.com/dnpm-dip/portal/commit/c94ce673c7f97612fe4b4c09ecb922b5105f52d3))
* mtb search form submission + event trigger ([d1c56f9](https://github.com/dnpm-dip/portal/commit/d1c56f9687cbdd9a0aba4a77dcb3d45455d65c9c))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.32.1 to ^1.33.0
    * @dnpm-dip/kit bumped from ^1.27.0 to ^1.27.1

## [1.32.0](https://github.com/dnpm-dip/portal/compare/v1.31.0...v1.32.0) (2025-03-04)


### Features

* initial loading animation for mtb & rd search form ([9b1066b](https://github.com/dnpm-dip/portal/commit/9b1066bae4fea1e72fdf7c9948c656f3ab95453d))
* loading animation button for rd & mtb query submit ([#986](https://github.com/dnpm-dip/portal/issues/986)) ([a97d38c](https://github.com/dnpm-dip/portal/commit/a97d38cb628c38c48fe5d738db626e9b2bec70c6))
* validation portal ([#960](https://github.com/dnpm-dip/portal/issues/960)) ([1dce4a7](https://github.com/dnpm-dip/portal/commit/1dce4a7a447be6accc32c3ba3203614877082fee))


### Bug Fixes

* **deps:** bump authup to v1.0.0-beta.24 ([4b32e76](https://github.com/dnpm-dip/portal/commit/4b32e76f8ecb59f821c7a841e61c281837806926))
* **deps:** bump bootstrap-vue-next ([#1005](https://github.com/dnpm-dip/portal/issues/1005)) ([7987ba4](https://github.com/dnpm-dip/portal/commit/7987ba460b404af711981f06db323893879688bb))
* **deps:** bump bootstrap-vue-next ([#1014](https://github.com/dnpm-dip/portal/issues/1014)) ([9865190](https://github.com/dnpm-dip/portal/commit/98651905e4c5042c8efab71b00f5662cac6f935f))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#994](https://github.com/dnpm-dip/portal/issues/994)) ([dd35f9c](https://github.com/dnpm-dip/portal/commit/dd35f9c77f1e91105ea80d363c5d68bb864d9611))
* medication submission in mtb search form ([c94ce67](https://github.com/dnpm-dip/portal/commit/c94ce673c7f97612fe4b4c09ecb922b5105f52d3))
* mtb search form submission + event trigger ([d1c56f9](https://github.com/dnpm-dip/portal/commit/d1c56f9687cbdd9a0aba4a77dcb3d45455d65c9c))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.32.0 to ^1.32.1
    * @dnpm-dip/kit bumped from ^1.26.0 to ^1.27.0

## [1.31.0](https://github.com/dnpm-dip/portal/compare/v1.30.0...v1.31.0) (2025-02-11)


### Features

* implemented prepared queries for mtb & rd ([#980](https://github.com/dnpm-dip/portal/issues/980)) ([d89a335](https://github.com/dnpm-dip/portal/commit/d89a33515b8b3cf291ae56174e01aaa94700dc55))
* initial loading animation for mtb & rd search form ([9b1066b](https://github.com/dnpm-dip/portal/commit/9b1066bae4fea1e72fdf7c9948c656f3ab95453d))
* loading animation button for rd & mtb query submit ([#986](https://github.com/dnpm-dip/portal/issues/986)) ([a97d38c](https://github.com/dnpm-dip/portal/commit/a97d38cb628c38c48fe5d738db626e9b2bec70c6))
* render dna- & rna-fusion information of ngs-reports ([85dc19d](https://github.com/dnpm-dip/portal/commit/85dc19d73210489d889a7533bdfecf610482bf2c))
* validation portal ([#960](https://github.com/dnpm-dip/portal/issues/960)) ([1dce4a7](https://github.com/dnpm-dip/portal/commit/1dce4a7a447be6accc32c3ba3203614877082fee))


### Bug Fixes

* **deps:** bump authup to v1.0.0-beta.24 ([4b32e76](https://github.com/dnpm-dip/portal/commit/4b32e76f8ecb59f821c7a841e61c281837806926))
* **deps:** bump bootstrap-vue-next ([#1005](https://github.com/dnpm-dip/portal/issues/1005)) ([7987ba4](https://github.com/dnpm-dip/portal/commit/7987ba460b404af711981f06db323893879688bb))
* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#977](https://github.com/dnpm-dip/portal/issues/977)) ([8aefa8b](https://github.com/dnpm-dip/portal/commit/8aefa8ba0aff238e21fbf599e19f612456be8860))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#994](https://github.com/dnpm-dip/portal/issues/994)) ([dd35f9c](https://github.com/dnpm-dip/portal/commit/dd35f9c77f1e91105ea80d363c5d68bb864d9611))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.31.0 to ^1.32.0
    * @dnpm-dip/kit bumped from ^1.25.0 to ^1.26.0

## [1.30.0](https://github.com/dnpm-dip/portal/compare/v1.29.0...v1.30.0) (2025-01-09)


### Features

* adjust props of query summary nested component ([91f4633](https://github.com/dnpm-dip/portal/commit/91f4633644ba86774761ce16afc8c89d10d990ac))
* do not redirect after summary filter changes ([b8604de](https://github.com/dnpm-dip/portal/commit/b8604de5c729d43c7fb2a4b22ca231e0ac618904))
* implemented prepared queries for mtb & rd ([#980](https://github.com/dnpm-dip/portal/issues/980)) ([d89a335](https://github.com/dnpm-dip/portal/commit/d89a33515b8b3cf291ae56174e01aaa94700dc55))
* make missing medication chart tables clickable ([f8fd31a](https://github.com/dnpm-dip/portal/commit/f8fd31a08bd32264b94a650fc7d639de4254bbe6))
* mtb gene centric search ([#951](https://github.com/dnpm-dip/portal/issues/951)) ([9047772](https://github.com/dnpm-dip/portal/commit/904777203eee1e67e86d190d6186506a8b6138d9))
* notification for changed query filter ([3ca5cb6](https://github.com/dnpm-dip/portal/commit/3ca5cb638dfa48fb762a9e0b8e9c152ad81cd275))
* redesigned form-tabs ([#962](https://github.com/dnpm-dip/portal/issues/962)) ([9f8dc8f](https://github.com/dnpm-dip/portal/commit/9f8dc8f39262e9898a404eba4b3f47a4cd4dc248))
* render dna- & rna-fusion information of ngs-reports ([85dc19d](https://github.com/dnpm-dip/portal/commit/85dc19d73210489d889a7533bdfecf610482bf2c))
* reorganized mtb query session view ([#938](https://github.com/dnpm-dip/portal/issues/938)) ([1621e45](https://github.com/dnpm-dip/portal/commit/1621e451de44ba0f7b28dfb00c571913fd60829d))
* short label for mb gene alteratioon tab ([f90bb70](https://github.com/dnpm-dip/portal/commit/f90bb7046ab57f7e0535ccb710596c829b68915a))


### Bug Fixes

* bump bootstrap-vue-next to v0.26.x ([ef95fab](https://github.com/dnpm-dip/portal/commit/ef95fab5e8c398100a9b1cfc23458271a3359a85))
* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#977](https://github.com/dnpm-dip/portal/issues/977)) ([8aefa8b](https://github.com/dnpm-dip/portal/commit/8aefa8ba0aff238e21fbf599e19f612456be8860))
* **deps:** bump the minorandpatch group across 1 directory with 21 updates ([#952](https://github.com/dnpm-dip/portal/issues/952)) ([9dd812f](https://github.com/dnpm-dip/portal/commit/9dd812f43074ed8af7bc92f8026178f1e6065d45))
* **deps:** bump the minorandpatch group across 1 directory with 5 updates ([#959](https://github.com/dnpm-dip/portal/issues/959)) ([3559031](https://github.com/dnpm-dip/portal/commit/355903122a882d66798781f5d908860c262a2a97))
* **deps:** bump the minorandpatch group with 2 updates ([#961](https://github.com/dnpm-dip/portal/issues/961)) ([99615ff](https://github.com/dnpm-dip/portal/commit/99615ff66ad298e5a6bb1c18148aa0be9d798263))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.30.0 to ^1.31.0
    * @dnpm-dip/kit bumped from ^1.24.0 to ^1.25.0

## [1.29.0](https://github.com/dnpm-dip/portal/compare/v1.28.0...v1.29.0) (2024-12-12)


### Features

* adjust props of query summary nested component ([91f4633](https://github.com/dnpm-dip/portal/commit/91f4633644ba86774761ce16afc8c89d10d990ac))
* do not redirect after summary filter changes ([b8604de](https://github.com/dnpm-dip/portal/commit/b8604de5c729d43c7fb2a4b22ca231e0ac618904))
* make missing medication chart tables clickable ([f8fd31a](https://github.com/dnpm-dip/portal/commit/f8fd31a08bd32264b94a650fc7d639de4254bbe6))
* mtb gene centric search ([#951](https://github.com/dnpm-dip/portal/issues/951)) ([9047772](https://github.com/dnpm-dip/portal/commit/904777203eee1e67e86d190d6186506a8b6138d9))
* mtb medication filters implementation + filter expansion refactoring ([#898](https://github.com/dnpm-dip/portal/issues/898)) ([a0d984f](https://github.com/dnpm-dip/portal/commit/a0d984f2a6fa4ca02b3806a0920efd60157d7394))
* notification for changed query filter ([3ca5cb6](https://github.com/dnpm-dip/portal/commit/3ca5cb638dfa48fb762a9e0b8e9c152ad81cd275))
* redesigned form-tabs ([#962](https://github.com/dnpm-dip/portal/issues/962)) ([9f8dc8f](https://github.com/dnpm-dip/portal/commit/9f8dc8f39262e9898a404eba4b3f47a4cd4dc248))
* reorganized mtb query session view ([#938](https://github.com/dnpm-dip/portal/issues/938)) ([1621e45](https://github.com/dnpm-dip/portal/commit/1621e451de44ba0f7b28dfb00c571913fd60829d))
* short label for mb gene alteratioon tab ([f90bb70](https://github.com/dnpm-dip/portal/commit/f90bb7046ab57f7e0535ccb710596c829b68915a))


### Bug Fixes

* bump bootstrap-vue-next to v0.26.x ([ef95fab](https://github.com/dnpm-dip/portal/commit/ef95fab5e8c398100a9b1cfc23458271a3359a85))
* **deps:** bump @authup/client-web-kit ([#891](https://github.com/dnpm-dip/portal/issues/891)) ([182a546](https://github.com/dnpm-dip/portal/commit/182a546d5a577543771ca2cc6ee0470e865c9561))
* **deps:** bump the minorandpatch group across 1 directory with 21 updates ([#952](https://github.com/dnpm-dip/portal/issues/952)) ([9dd812f](https://github.com/dnpm-dip/portal/commit/9dd812f43074ed8af7bc92f8026178f1e6065d45))
* **deps:** bump the minorandpatch group across 1 directory with 5 updates ([#959](https://github.com/dnpm-dip/portal/issues/959)) ([3559031](https://github.com/dnpm-dip/portal/commit/355903122a882d66798781f5d908860c262a2a97))
* **deps:** bump vue from 3.5.12 to 3.5.13 ([#907](https://github.com/dnpm-dip/portal/issues/907)) ([c191dcf](https://github.com/dnpm-dip/portal/commit/c191dcf4ee7002d8a670c4523f5db01e20865de3))
* do not throw error in query handler ([55a8af7](https://github.com/dnpm-dip/portal/commit/55a8af7274c96f3a8d3c87f06fb9ff4b403a1700))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.29.0 to ^1.30.0
    * @dnpm-dip/kit bumped from ^1.23.0 to ^1.24.0

## [1.28.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.27.0...v1.28.0) (2024-11-19)


### Features

* cleanup diagnsosis filter + add selectAll/unselectAll toggle ([#857](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/857)) ([69809d3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/69809d35490d5864ad37b7a36ba5023dc23179e9))
* initial therapy response by variant table ([#858](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/858)) ([3127ca8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3127ca80b741b166f002ba3dcc4e9f46d228e2d4))
* mtb medication filters implementation + filter expansion refactoring ([#898](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/898)) ([a0d984f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a0d984f2a6fa4ca02b3806a0920efd60157d7394))
* refactored query filter components, api, ... ([b8a95bb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b8a95bb02fd1d552a03c1d7583fb0e333e5949d5))


### Bug Fixes

* **deps:** bump @authup/client-web-kit ([#891](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/891)) ([182a546](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/182a546d5a577543771ca2cc6ee0470e865c9561))
* **deps:** bump vue from 3.5.12 to 3.5.13 ([#907](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/907)) ([c191dcf](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c191dcf4ee7002d8a670c4523f5db01e20865de3))
* do not throw error in query handler ([55a8af7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/55a8af7274c96f3a8d3c87f06fb9ff4b403a1700))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.28.0 to ^1.29.0
    * @dnpm-dip/kit bumped from ^1.22.0 to ^1.23.0

## [1.27.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.26.0...v1.27.0) (2024-11-07)


### Features

* bump authup & vuecs packages ([6e433a3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6e433a3633f81cf2ef384a30f462e1cadd6ab0c2))
* cleanup diagnsosis filter + add selectAll/unselectAll toggle ([#857](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/857)) ([69809d3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/69809d35490d5864ad37b7a36ba5023dc23179e9))
* initial therapy response by variant table ([#858](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/858)) ([3127ca8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3127ca80b741b166f002ba3dcc4e9f46d228e2d4))
* mtb diagnosis filter implementation + query filter schema updated ([3de72da](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3de72da7969dbb6324dffbe215a09130f46d8a98))
* refactored build query filters (new event bus & query filter store) ([#841](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/841)) ([685d539](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/685d539b3de5652d377c9082846519064b3048f4))
* refactored query filter components, api, ... ([b8a95bb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b8a95bb02fd1d552a03c1d7583fb0e333e5949d5))
* refactored query patient filter ([6d62807](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6d62807f8aab0434f05ed80ecc32da83e4adb4e0))
* reorganized query filter store ([dc6755d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc6755d6f968ed53f02a9afc23a6f4dd43ee1a2d))
* table click event support ([52aef47](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/52aef471de01e105cb0919d6f2c05ef344e8ba14))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.27.0 to ^1.28.0
    * @dnpm-dip/kit bumped from ^1.21.0 to ^1.22.0

## [1.26.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.25.0...v1.26.0) (2024-10-29)


### Features

* bump authup & vuecs packages ([6e433a3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6e433a3633f81cf2ef384a30f462e1cadd6ab0c2))
* initial query-session-store implementation ([f8f1292](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f8f1292ff9846b0be86e2050daba5d0976cef852))
* mtb diagnosis filter implementation + query filter schema updated ([3de72da](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3de72da7969dbb6324dffbe215a09130f46d8a98))
* refactored build query filters (new event bus & query filter store) ([#841](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/841)) ([685d539](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/685d539b3de5652d377c9082846519064b3048f4))
* refactored query patient filter ([6d62807](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6d62807f8aab0434f05ed80ecc32da83e4adb4e0))
* reorganized query filter store ([dc6755d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc6755d6f968ed53f02a9afc23a6f4dd43ee1a2d))
* simplified plugin dependency definiton & fixed meta-box + navigation rendering ([6047d05](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6047d05b2bd68c501b04276c70d9461f7cf5d37a))
* table click event support ([52aef47](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/52aef471de01e105cb0919d6f2c05ef344e8ba14))


### Bug Fixes

* **deps:** bump vue from 3.5.11 to 3.5.12 ([#818](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/818)) ([a2f98ac](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a2f98acfb2aea45eecb87b0945008ded0e2ec3a4))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.26.0 to ^1.27.0
    * @dnpm-dip/kit bumped from ^1.20.0 to ^1.21.0

## [1.25.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.24.0...v1.25.0) (2024-10-14)


### Features

* change supporting variant to bar chart ([693d28c](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/693d28c109f740b9166bec1e5c0b1ba1a6a6dad2))
* initial query-session-store implementation ([f8f1292](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f8f1292ff9846b0be86e2050daba5d0976cef852))
* simplified plugin dependency definiton & fixed meta-box + navigation rendering ([6047d05](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6047d05b2bd68c501b04276c70d9461f7cf5d37a))


### Bug Fixes

* **deps:** bump vue from 3.5.10 to 3.5.11 ([#807](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/807)) ([2653c4a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2653c4ad0bb96f618118e45f6b6a29c38689a59c))
* **deps:** bump vue from 3.5.11 to 3.5.12 ([#818](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/818)) ([a2f98ac](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a2f98acfb2aea45eecb87b0945008ded0e2ec3a4))
* temporarily disable ability check in module meta card ([76a63f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/76a63f2ee19965a25936086ffb38fa660effb292))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.25.0 to ^1.26.0

## [1.24.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.23.0...v1.24.0) (2024-10-07)


### Features

* change supporting variant to bar chart ([693d28c](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/693d28c109f740b9166bec1e5c0b1ba1a6a6dad2))
* reorganize medication charts + select first item as default ([3d77c3d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3d77c3d8692e20f8e886eb88f225e97b139070b4))


### Bug Fixes

* accessing and submitting query filters ([50aa8a3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/50aa8a3a06ac2336a4f7b885f447aa1e901b759f))
* **deps:** bump authup to v1.0.0-beta.20 ([6ed2f45](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6ed2f4506762c3260da7b9bf09af8a3ab614d11b))
* **deps:** bump bootstrap-vue-next from 0.24.18 to 0.24.23 ([#793](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/793)) ([a3ff95f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a3ff95fab70f169e260b94f5bec88c0cce49b5e1))
* **deps:** bump vue from 3.5.10 to 3.5.11 ([#807](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/807)) ([2653c4a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2653c4ad0bb96f618118e45f6b6a29c38689a59c))
* **deps:** bump vue from 3.5.6 to 3.5.10 ([#796](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/796)) ([161303b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/161303b7cd3412760e8233c765b966a76c37031d))
* medication view ([c4fd5df](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c4fd5df2183899aa7db8416f07c995e84a5d47c8))
* rendering therapy response table (medication-, medicationClass-label) ([6db4793](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6db4793fffb726fe27ad9d9a11b32e012fddf3df))
* temporarily disable ability check in module meta card ([76a63f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/76a63f2ee19965a25936086ffb38fa660effb292))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.24.0 to ^1.25.0

## [1.23.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.22.0...v1.23.0) (2024-10-01)


### Features

* reorganize medication charts + select first item as default ([3d77c3d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3d77c3d8692e20f8e886eb88f225e97b139070b4))


### Bug Fixes

* accessing and submitting query filters ([50aa8a3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/50aa8a3a06ac2336a4f7b885f447aa1e901b759f))
* **deps:** bump authup to v1.0.0-beta.20 ([6ed2f45](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6ed2f4506762c3260da7b9bf09af8a3ab614d11b))
* **deps:** bump bootstrap-vue-next from 0.24.18 to 0.24.23 ([#793](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/793)) ([a3ff95f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a3ff95fab70f169e260b94f5bec88c0cce49b5e1))
* **deps:** bump vue from 3.5.6 to 3.5.10 ([#796](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/796)) ([161303b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/161303b7cd3412760e8233c765b966a76c37031d))
* medication view ([c4fd5df](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c4fd5df2183899aa7db8416f07c995e84a5d47c8))
* rendering therapy response table (medication-, medicationClass-label) ([6db4793](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6db4793fffb726fe27ad9d9a11b32e012fddf3df))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.23.0 to ^1.24.0
    * @dnpm-dip/kit bumped from ^1.19.0 to ^1.20.0

## [1.22.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.21.0...v1.22.0) (2024-09-23)


### Features

* add expandable-content component & add patient record therapies tab ([05b4056](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/05b4056f75aa21ea80dd33fd4accec8b8392a08c))
* add type to mtb form tab groups + enhanced nav tabs design ([7039581](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7039581799a81eb9fcbcd388a7d5d461562395d7))
* adjusted mtb search form (labels, checkboxes, ...) ([8bf3d6f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8bf3d6f55cb77cd355f1646e53495643296361ec))
* adjusted summary view according to api changes + minor style enhancements ([e1cf350](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e1cf35086c84a63fbb44168ac4014cf9464adc60))
* align cnv type and gene next to each other ([5398e52](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/5398e521e455331bcffa6b99dae3f1532e258024))
* align fusion 3' and 5' gene form next to each other ([beccd2e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/beccd2e166b2d37f103c6157edcb3565eb1de37b))
* align rd and mtb view ([4443732](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/44437321700e0fcd25c99e239066209fd7d25c9e))
* allow specifying support-variant option for mtb query ([c8bf125](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c8bf1253e9aecd3e0e15a72c86ca25fc94d634a4))
* apply filters to tumor morphology criteria ([a0c5e00](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a0c5e0061227d09b98c9d89147678fa8e4a51812))
* assume query criteria is null or undefined ([66e21a4](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/66e21a4b893428d50f8c67f5167feca88c96f5cb))
* avoid modifying chip array multiple times ([#620](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/620)) ([851d2bd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/851d2bd7a5454558630b54829a8264d751cf268a))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* bump nuxt to v3.13.0 and fixed pages ([ad4c47b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ad4c47bc438f68b8c848c8547ae1313db98f6fd7))
* change logical operator for medication ([2a78530](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2a785305817a6803b2506afa5db47dc9a2c59fee))
* change order of medication and response in search form ([da926b4](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/da926b4348c3256335adc8062107d3edbb8e9e9e))
* chart-table-switch component and chart refactoring ([#768](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/768)) ([2e6a0f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2e6a0f218eb1d7dfd9d6145a3684d08c676fc6f9))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* display matching criteria in query patient match list ([#324](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/324)) ([a3f2843](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a3f2843903165936e6ff1c5b4feba40c8ca55c1f))
* display therapy line on guideline therapies and guideline procedure ([#318](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/318)) ([ed63d87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ed63d87e5b4f2f44726d34f4f311d0e10a9b61a8))
* enhanced summary diagnostics view & adjusted type structure ([f72a826](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f72a82646c8af79764d013ce8d6a6324b71c0cd1))
* implemeneted infinite-scroll for form-slect-search fields ([#530](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/530)) ([36dec87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36dec87edee8482a14ff395743dbe08b1c5ccb98))
* implemented filters for valueset/codesystem entities ([36c771d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36c771d8953e5de41e8fc0038d6c575f8e20cb44))
* implemented global filter for mtb ([b74ca4f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b74ca4fe5deb4bc3c48c90390e401ccbc5ff7a5f))
* implemented internal mtb form logic and state management ([6197be4](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6197be47515f1efe0a870877baa7c2d3eb704669))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* implemented validation for protein change inputs ([#471](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/471)) ([0c38990](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0c38990f9a6c40ed5ca89ec3925b75cf0cfc4a2f))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial implementaion of query info page ([#507](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/507)) ([1a5a797](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1a5a7972c2864ee240c4bad9bba50040cb939ec5))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* initial mtb form elements/components ([8fd3720](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8fd3720fd65ab808307814233e9a184603d23d40))
* initial mtb patient-record view ([ec58fbc](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ec58fbcfe855546bb8eee80ec86c94a34489c642))
* initial patient-list & enable modification of query search ([108a3ee](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/108a3eefef45b4b191cb060e391eacdf57976f7a))
* initial permission implementation for rd & mtb use case ([9c58cf1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9c58cf1c401e68fad4db52480cc25185e7046d4a))
* initial refactoring of module registration ([70467ff](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/70467ffe45acf1423d1085122e94a0337df3ee58))
* initial site-picker implmementation ([#568](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/568)) ([bd32314](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/bd3231423dfb38a65575d543b0d231fedaf40898))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* logical operator switch for medication type ([#563](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/563)) ([9425f33](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9425f33bbe85b1ad10a74e60e2285a7aaa067eed))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* modal search ([#587](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/587)) ([7260a60](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7260a602f52e74c0389237dfa7b2825754cffd9a))
* mtb summary endpoint split ([#659](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/659)) ([c661f5f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c661f5f8fabca06aa3f15c31d03dea16ddc5eb2a))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* only display use-case modules on home screen ([2c468f3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2c468f3f159bdd08197a56ef7a90c8600b6858c0))
* or operation for variants + refactored query criteria summary ([5ca287a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/5ca287a217dc6be5332149c474089b03daa6cdef))
* query criteria summary wrapper ([ebaae60](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ebaae601aa22a9d7abde8441a5dafd4a5fb53f83))
* refactored kalpan meier survival report view ([#539](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/539)) ([49f0cde](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/49f0cde5d289ee73c14913109d781c94570d4f4b))
* refactored query summary rendering ([21acf07](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/21acf07fc163067e38588c840c40cd5b0e84f9af))
* refactoring summary logic ([4d41987](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4d4198738864b7370fc96e18192ec351fc49fe3d))
* reimplemented plugin (http-client, ...) installation and procedure ([#465](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/465)) ([dc1af34](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc1af345e5509f60a9f0a8deda678e0af5ac2f4f))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* reogranized chart views ([7a05d6a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7a05d6aa45a309a4928907ea27e2be1fbf48584e))
* reorganized query criteria summary ([89cfab5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/89cfab51fc275f0276260b18366c2bd23275280c))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))
* simplified api singleton management ([15955cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/15955cb28b7cf311510b260d70cc9ade74d9f709))
* support multiple catalogs for rd disease category ([60c558e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/60c558ee8f70eaea9779535ab49cec1a51c8b3b1))
* support registered and unregistered medication selection ([2e6b2e7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2e6b2e72908c9a06bd187519e0ab2b10596b8e37))
* therapy-response table ([#636](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/636)) ([af39643](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/af3964303d93893fceed724fd41b74ccba0a28b6))
* unified component for query criteria summary ([#627](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/627)) ([2694bb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2694bb5281f3ee9cd5cd1c8f1d774142dd9c4b4a))
* use kaplan-meier config defaults for rendering picker ([032abaf](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/032abaf7975611270db7b749431263261ff5273b))
* verbose coding display label via option + minor spelling fixes ([#463](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/463)) ([81cbd59](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/81cbd59110488b2c00ff337137869ce8737b017a))
* view for nested query summary (distribution with children) ([#569](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/569)) ([dcb6305](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dcb630519e1f628f9b15fea30c154fb849e1be08))


### Bug Fixes

* adjusted dtos to breaking backend changes ([29fb1c1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/29fb1c1fde9d2e5edb8cd4179ba6313d11fc6172))
* adjusted mtb & rd (type-) structure ([e80bd45](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e80bd45b7543dc3baf2a26d077af5111fbf1a5df))
* align headings ([63815a7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/63815a787356eef720d06dadecbf6c565d6d88a7))
* applying initial query-filters on mtb query page ([#474](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/474)) ([c4b1c90](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c4b1c90871eb192b05ae9e3807da95cf041a9c07))
* cleanup kaplan-meier option picker ([f54eb40](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f54eb406c4328b39608828687e6adfa724751709))
* **deps:** bump @authup/client-web-kit ([#560](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/560)) ([8417cec](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8417cece735865bb994510d67c33ffb3f8fad950))
* **deps:** bump @authup/client-web-kit ([#574](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/574)) ([9b574fe](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9b574fea5b905d4f3fd08312e43f5101934f527c))
* **deps:** bump bootstrap-vue-next from 0.20.0 to 0.21.0 ([#504](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/504)) ([8b40b91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b40b91907ffbda606570e8008ecc4b5343e939c))
* **deps:** bump bootstrap-vue-next from 0.21.0 to 0.21.2 ([#519](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/519)) ([d0fffb2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0fffb2e4980654751f1d6866312f211860ed381))
* **deps:** bump bootstrap-vue-next from 0.21.2 to 0.22.1 ([#548](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/548)) ([1839a77](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1839a77d6642481952fb512031d7829260100459))
* **deps:** bump bootstrap-vue-next from 0.22.1 to 0.22.2 ([#565](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/565)) ([742919b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/742919b0534ffaded3a29c21fe8be2d87d59109f))
* **deps:** bump bootstrap-vue-next from 0.22.2 to 0.23.5 ([#609](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/609)) ([0e1aed3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0e1aed385a77b9807e3c5aef03025e01e209014a))
* **deps:** bump bootstrap-vue-next from 0.23.5 to 0.24.0 ([#622](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/622)) ([c980fe3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c980fe3276989dafe0d5ca981412dbb49404b13c))
* **deps:** bump bootstrap-vue-next from 0.24.0 to 0.24.10 ([#701](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/701)) ([28db808](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/28db808c775d28407a48575c468969472ecb12b4))
* **deps:** bump bootstrap-vue-next from 0.24.11 to 0.24.17 ([#767](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/767)) ([3476d7d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3476d7d9d9b9d443ab9e38064dd22625e97a843c))
* **deps:** bump bootstrap-vue-next from 0.24.17 to 0.24.18 ([#770](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/770)) ([bc61ba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/bc61ba64ade102b7e73915c6ff572208fc17449f))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* **deps:** bump vue from 3.4.29 to 3.4.30 ([#556](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/556)) ([ba37564](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ba375640edd7ec28f6d19b8c6eeca4f7b10e11c8))
* **deps:** bump vue from 3.4.30 to 3.4.32 ([#617](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/617)) ([c0f0fa8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c0f0fa8bf71086188baea51b7330cb640f83b12b))
* **deps:** bump vue from 3.4.32 to 3.4.38 ([#690](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/690)) ([6758c86](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6758c864daf5ba461221e82966671e02238257b0))
* **deps:** bump vue from 3.5.5 to 3.5.6 ([#765](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/765)) ([93bee3f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/93bee3f35e6ccc4452542351c1acf5f0210d1836))
* enhance heading of survival reports ([8b51265](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b51265f2f9e5523a2e1576ae19c0334c8d77f4a))
* hot fix for admin section ([dfafc8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dfafc8ab4130001e260d718093dbd9272fadfc99))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* minor adjustment for summary view ([572a5cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/572a5cbee163f398594497ae06e93b62e6572e25))
* minor changes to bump version ([a716868](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7168681078dae8550c04fe06475b1561560d718))
* minor enhancement to displaying snv, cnv, rna- & dn-afusion in patient list ([8963c68](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8963c68e703be9b96cf48551ac9661558c5aa578))
* mtb (sub-) forms & form-select-search component ([ae1a986](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ae1a986ed7990646e7eeaf95b21e470db1c4dde8))
* overlay/overstretch of therapy response table ([594ad9d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/594ad9d6ee2168220a6ccfda790faa7d9989143f))
* passing medication criteria to query endpoint ([12d7087](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/12d7087cca174a5b0e49053a792198347764e41a))
* patient view rendering + better color scheme generation ([3c09a91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3c09a91c93706d506c773e33578e6885b17bb6b2))
* remove ':' after criteria in patient-list view ([496dc86](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/496dc86c12f3439191e3016581fcc82096d3157c))
* remove suffix from diagnose category label ([80413a5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/80413a579987287ee18029c69604066cafb22699))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* rendering grouped query-summary on patient-filter change ([52dad18](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/52dad187d538e090412b242ea7930f10609dfde2))
* require minimal parameters for medication query criteria ([353a956](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/353a9561827b13275874e32dd938e86ba6f7cbd1))
* restoring medication usage from query record ([#619](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/619)) ([7a87311](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7a87311e72dd325778021b5315993d8ead2383e1))
* restoring mtb mutation sub form ([#473](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/473)) ([51e99ca](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/51e99ca51a8fa90544bb36ebb58061af37c94c14))
* some spelling issues ([e80f430](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e80f430e65e0f18bc62b1dfd72a52429f6d12db9))
* supporting variant listing in patient view ([e03e4a9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e03e4a98e940299e7cd72edc341bb9707a05b7f4))
* therapy response view percentage calculation ([ac78e5a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac78e5ab01aaee0642a245e93769f0c16c424390))
* typo in follow-up tab view ([f135f8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f135f8abe425fb96b1531505cf510e10e567b984))
* updated lock file ([94b3002](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/94b30028e2d2075a1e3425a4ed4021635311937b))
* use type instead of enum import in module definition ([1ed5ae3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1ed5ae3b330cae5ed800f3c842a528a8142843cb))
* word breaks in patient view ([e866308](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e8663081b999967124b022c7e3591b2560abb06e))
* wording of mtb query form placeholders ([#464](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/464)) ([bdd31e3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/bdd31e33c8dc1443a3f98212e45b7cc1d352d092))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.22.0 to ^1.23.0
    * @dnpm-dip/kit bumped from ^1.18.0 to ^1.19.0

## [1.21.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.20.1...v1.21.0) (2024-09-20)


### Features

* chart-table-switch component and chart refactoring ([#768](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/768)) ([2e6a0f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2e6a0f218eb1d7dfd9d6145a3684d08c676fc6f9))
* reogranized chart views ([7a05d6a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7a05d6aa45a309a4928907ea27e2be1fbf48584e))


### Bug Fixes

* **deps:** bump bootstrap-vue-next from 0.24.11 to 0.24.17 ([#767](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/767)) ([3476d7d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3476d7d9d9b9d443ab9e38064dd22625e97a843c))
* **deps:** bump bootstrap-vue-next from 0.24.17 to 0.24.18 ([#770](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/770)) ([bc61ba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/bc61ba64ade102b7e73915c6ff572208fc17449f))
* **deps:** bump vue from 3.5.5 to 3.5.6 ([#765](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/765)) ([93bee3f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/93bee3f35e6ccc4452542351c1acf5f0210d1836))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.21.0 to ^1.22.0
    * @dnpm-dip/kit bumped from ^1.17.0 to ^1.18.0

## [1.20.1](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.20.0...v1.20.1) (2024-09-03)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.20.0 to ^1.21.0
    * @dnpm-dip/kit bumped from ^1.16.0 to ^1.17.0

## [1.20.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.19.0...v1.20.0) (2024-09-02)


### Features

* add type to mtb form tab groups + enhanced nav tabs design ([7039581](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7039581799a81eb9fcbcd388a7d5d461562395d7))
* align cnv type and gene next to each other ([5398e52](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/5398e521e455331bcffa6b99dae3f1532e258024))
* align fusion 3' and 5' gene form next to each other ([beccd2e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/beccd2e166b2d37f103c6157edcb3565eb1de37b))
* bump nuxt to v3.13.0 and fixed pages ([ad4c47b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ad4c47bc438f68b8c848c8547ae1313db98f6fd7))
* query criteria summary wrapper ([ebaae60](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ebaae601aa22a9d7abde8441a5dafd4a5fb53f83))
* reorganized query criteria summary ([89cfab5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/89cfab51fc275f0276260b18366c2bd23275280c))


### Bug Fixes

* **deps:** bump vue from 3.4.32 to 3.4.38 ([#690](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/690)) ([6758c86](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6758c864daf5ba461221e82966671e02238257b0))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.19.0 to ^1.20.0
    * @dnpm-dip/kit bumped from ^1.15.0 to ^1.16.0

## [1.19.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.18.0...v1.19.0) (2024-08-29)


### Features

* initial site-picker implmementation ([#568](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/568)) ([bd32314](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/bd3231423dfb38a65575d543b0d231fedaf40898))
* or operation for variants + refactored query criteria summary ([5ca287a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/5ca287a217dc6be5332149c474089b03daa6cdef))


### Bug Fixes

* **deps:** bump bootstrap-vue-next from 0.24.0 to 0.24.10 ([#701](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/701)) ([28db808](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/28db808c775d28407a48575c468969472ecb12b4))
* overlay/overstretch of therapy response table ([594ad9d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/594ad9d6ee2168220a6ccfda790faa7d9989143f))
* supporting variant listing in patient view ([e03e4a9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e03e4a98e940299e7cd72edc341bb9707a05b7f4))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.18.0 to ^1.19.0
    * @dnpm-dip/kit bumped from ^1.14.0 to ^1.15.0

## [1.18.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.17.0...v1.18.0) (2024-07-31)


### Features

* add expandable-content component & add patient record therapies tab ([05b4056](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/05b4056f75aa21ea80dd33fd4accec8b8392a08c))
* adjusted mtb search form (labels, checkboxes, ...) ([8bf3d6f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8bf3d6f55cb77cd355f1646e53495643296361ec))
* adjusted summary view according to api changes + minor style enhancements ([e1cf350](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e1cf35086c84a63fbb44168ac4014cf9464adc60))
* align rd and mtb view ([4443732](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/44437321700e0fcd25c99e239066209fd7d25c9e))
* allow specifying support-variant option for mtb query ([c8bf125](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c8bf1253e9aecd3e0e15a72c86ca25fc94d634a4))
* apply filters to tumor morphology criteria ([a0c5e00](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a0c5e0061227d09b98c9d89147678fa8e4a51812))
* assume query criteria is null or undefined ([66e21a4](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/66e21a4b893428d50f8c67f5167feca88c96f5cb))
* avoid modifying chip array multiple times ([#620](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/620)) ([851d2bd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/851d2bd7a5454558630b54829a8264d751cf268a))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* change logical operator for medication ([2a78530](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2a785305817a6803b2506afa5db47dc9a2c59fee))
* change order of medication and response in search form ([da926b4](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/da926b4348c3256335adc8062107d3edbb8e9e9e))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* display matching criteria in query patient match list ([#324](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/324)) ([a3f2843](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a3f2843903165936e6ff1c5b4feba40c8ca55c1f))
* display therapy line on guideline therapies and guideline procedure ([#318](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/318)) ([ed63d87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ed63d87e5b4f2f44726d34f4f311d0e10a9b61a8))
* enhanced summary diagnostics view & adjusted type structure ([f72a826](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f72a82646c8af79764d013ce8d6a6324b71c0cd1))
* implemeneted infinite-scroll for form-slect-search fields ([#530](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/530)) ([36dec87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36dec87edee8482a14ff395743dbe08b1c5ccb98))
* implemented filters for valueset/codesystem entities ([36c771d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36c771d8953e5de41e8fc0038d6c575f8e20cb44))
* implemented global filter for mtb ([b74ca4f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b74ca4fe5deb4bc3c48c90390e401ccbc5ff7a5f))
* implemented internal mtb form logic and state management ([6197be4](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6197be47515f1efe0a870877baa7c2d3eb704669))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* implemented validation for protein change inputs ([#471](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/471)) ([0c38990](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0c38990f9a6c40ed5ca89ec3925b75cf0cfc4a2f))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial implementaion of query info page ([#507](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/507)) ([1a5a797](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1a5a7972c2864ee240c4bad9bba50040cb939ec5))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* initial mtb form elements/components ([8fd3720](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8fd3720fd65ab808307814233e9a184603d23d40))
* initial mtb patient-record view ([ec58fbc](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ec58fbcfe855546bb8eee80ec86c94a34489c642))
* initial patient-list & enable modification of query search ([108a3ee](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/108a3eefef45b4b191cb060e391eacdf57976f7a))
* initial permission implementation for rd & mtb use case ([9c58cf1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9c58cf1c401e68fad4db52480cc25185e7046d4a))
* initial refactoring of module registration ([70467ff](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/70467ffe45acf1423d1085122e94a0337df3ee58))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* logical operator switch for medication type ([#563](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/563)) ([9425f33](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9425f33bbe85b1ad10a74e60e2285a7aaa067eed))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* modal search ([#587](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/587)) ([7260a60](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7260a602f52e74c0389237dfa7b2825754cffd9a))
* mtb summary endpoint split ([#659](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/659)) ([c661f5f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c661f5f8fabca06aa3f15c31d03dea16ddc5eb2a))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* only display use-case modules on home screen ([2c468f3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2c468f3f159bdd08197a56ef7a90c8600b6858c0))
* refactored kalpan meier survival report view ([#539](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/539)) ([49f0cde](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/49f0cde5d289ee73c14913109d781c94570d4f4b))
* refactored query summary rendering ([21acf07](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/21acf07fc163067e38588c840c40cd5b0e84f9af))
* refactoring summary logic ([4d41987](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4d4198738864b7370fc96e18192ec351fc49fe3d))
* reimplemented plugin (http-client, ...) installation and procedure ([#465](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/465)) ([dc1af34](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc1af345e5509f60a9f0a8deda678e0af5ac2f4f))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))
* simplified api singleton management ([15955cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/15955cb28b7cf311510b260d70cc9ade74d9f709))
* support multiple catalogs for rd disease category ([60c558e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/60c558ee8f70eaea9779535ab49cec1a51c8b3b1))
* support registered and unregistered medication selection ([2e6b2e7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2e6b2e72908c9a06bd187519e0ab2b10596b8e37))
* therapy-response table ([#636](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/636)) ([af39643](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/af3964303d93893fceed724fd41b74ccba0a28b6))
* unified component for query criteria summary ([#627](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/627)) ([2694bb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2694bb5281f3ee9cd5cd1c8f1d774142dd9c4b4a))
* use kaplan-meier config defaults for rendering picker ([032abaf](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/032abaf7975611270db7b749431263261ff5273b))
* verbose coding display label via option + minor spelling fixes ([#463](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/463)) ([81cbd59](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/81cbd59110488b2c00ff337137869ce8737b017a))
* view for nested query summary (distribution with children) ([#569](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/569)) ([dcb6305](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dcb630519e1f628f9b15fea30c154fb849e1be08))


### Bug Fixes

* adjusted dtos to breaking backend changes ([29fb1c1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/29fb1c1fde9d2e5edb8cd4179ba6313d11fc6172))
* adjusted mtb & rd (type-) structure ([e80bd45](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e80bd45b7543dc3baf2a26d077af5111fbf1a5df))
* align headings ([63815a7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/63815a787356eef720d06dadecbf6c565d6d88a7))
* applying initial query-filters on mtb query page ([#474](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/474)) ([c4b1c90](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c4b1c90871eb192b05ae9e3807da95cf041a9c07))
* cleanup kaplan-meier option picker ([f54eb40](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f54eb406c4328b39608828687e6adfa724751709))
* **deps:** bump @authup/client-web-kit ([#560](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/560)) ([8417cec](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8417cece735865bb994510d67c33ffb3f8fad950))
* **deps:** bump @authup/client-web-kit ([#574](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/574)) ([9b574fe](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9b574fea5b905d4f3fd08312e43f5101934f527c))
* **deps:** bump bootstrap-vue-next from 0.20.0 to 0.21.0 ([#504](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/504)) ([8b40b91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b40b91907ffbda606570e8008ecc4b5343e939c))
* **deps:** bump bootstrap-vue-next from 0.21.0 to 0.21.2 ([#519](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/519)) ([d0fffb2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0fffb2e4980654751f1d6866312f211860ed381))
* **deps:** bump bootstrap-vue-next from 0.21.2 to 0.22.1 ([#548](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/548)) ([1839a77](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1839a77d6642481952fb512031d7829260100459))
* **deps:** bump bootstrap-vue-next from 0.22.1 to 0.22.2 ([#565](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/565)) ([742919b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/742919b0534ffaded3a29c21fe8be2d87d59109f))
* **deps:** bump bootstrap-vue-next from 0.22.2 to 0.23.5 ([#609](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/609)) ([0e1aed3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0e1aed385a77b9807e3c5aef03025e01e209014a))
* **deps:** bump bootstrap-vue-next from 0.23.5 to 0.24.0 ([#622](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/622)) ([c980fe3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c980fe3276989dafe0d5ca981412dbb49404b13c))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* **deps:** bump vue from 3.4.29 to 3.4.30 ([#556](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/556)) ([ba37564](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ba375640edd7ec28f6d19b8c6eeca4f7b10e11c8))
* **deps:** bump vue from 3.4.30 to 3.4.32 ([#617](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/617)) ([c0f0fa8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c0f0fa8bf71086188baea51b7330cb640f83b12b))
* enhance heading of survival reports ([8b51265](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b51265f2f9e5523a2e1576ae19c0334c8d77f4a))
* hot fix for admin section ([dfafc8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dfafc8ab4130001e260d718093dbd9272fadfc99))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* minor adjustment for summary view ([572a5cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/572a5cbee163f398594497ae06e93b62e6572e25))
* minor changes to bump version ([a716868](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7168681078dae8550c04fe06475b1561560d718))
* minor enhancement to displaying snv, cnv, rna- & dn-afusion in patient list ([8963c68](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8963c68e703be9b96cf48551ac9661558c5aa578))
* mtb (sub-) forms & form-select-search component ([ae1a986](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ae1a986ed7990646e7eeaf95b21e470db1c4dde8))
* passing medication criteria to query endpoint ([12d7087](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/12d7087cca174a5b0e49053a792198347764e41a))
* patient view rendering + better color scheme generation ([3c09a91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3c09a91c93706d506c773e33578e6885b17bb6b2))
* remove ':' after criteria in patient-list view ([496dc86](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/496dc86c12f3439191e3016581fcc82096d3157c))
* remove suffix from diagnose category label ([80413a5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/80413a579987287ee18029c69604066cafb22699))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* rendering grouped query-summary on patient-filter change ([52dad18](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/52dad187d538e090412b242ea7930f10609dfde2))
* require minimal parameters for medication query criteria ([353a956](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/353a9561827b13275874e32dd938e86ba6f7cbd1))
* restoring medication usage from query record ([#619](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/619)) ([7a87311](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7a87311e72dd325778021b5315993d8ead2383e1))
* restoring mtb mutation sub form ([#473](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/473)) ([51e99ca](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/51e99ca51a8fa90544bb36ebb58061af37c94c14))
* some spelling issues ([e80f430](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e80f430e65e0f18bc62b1dfd72a52429f6d12db9))
* therapy response view percentage calculation ([ac78e5a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac78e5ab01aaee0642a245e93769f0c16c424390))
* typo in follow-up tab view ([f135f8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f135f8abe425fb96b1531505cf510e10e567b984))
* updated lock file ([94b3002](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/94b30028e2d2075a1e3425a4ed4021635311937b))
* use type instead of enum import in module definition ([1ed5ae3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1ed5ae3b330cae5ed800f3c842a528a8142843cb))
* word breaks in patient view ([e866308](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e8663081b999967124b022c7e3591b2560abb06e))
* wording of mtb query form placeholders ([#464](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/464)) ([bdd31e3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/bdd31e33c8dc1443a3f98212e45b7cc1d352d092))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.17.0 to ^1.18.0
    * @dnpm-dip/kit bumped from ^1.13.0 to ^1.14.0

## [1.17.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.16.1...v1.17.0) (2024-07-29)


### Features

* support registered and unregistered medication selection ([2e6b2e7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2e6b2e72908c9a06bd187519e0ab2b10596b8e37))


### Bug Fixes

* therapy response view percentage calculation ([ac78e5a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac78e5ab01aaee0642a245e93769f0c16c424390))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.16.0 to ^1.17.0
    * @dnpm-dip/kit bumped from ^1.12.2 to ^1.13.0

## [1.16.1](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.16.0...v1.16.1) (2024-07-23)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/kit bumped from ^1.12.1 to ^1.12.2

## [1.16.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.15.0...v1.16.0) (2024-07-19)


### Features

* add expandable-content component & add patient record therapies tab ([05b4056](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/05b4056f75aa21ea80dd33fd4accec8b8392a08c))
* adjusted mtb search form (labels, checkboxes, ...) ([8bf3d6f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8bf3d6f55cb77cd355f1646e53495643296361ec))
* adjusted summary view according to api changes + minor style enhancements ([e1cf350](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e1cf35086c84a63fbb44168ac4014cf9464adc60))
* align rd and mtb view ([4443732](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/44437321700e0fcd25c99e239066209fd7d25c9e))
* allow specifying support-variant option for mtb query ([c8bf125](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c8bf1253e9aecd3e0e15a72c86ca25fc94d634a4))
* apply filters to tumor morphology criteria ([a0c5e00](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a0c5e0061227d09b98c9d89147678fa8e4a51812))
* assume query criteria is null or undefined ([66e21a4](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/66e21a4b893428d50f8c67f5167feca88c96f5cb))
* avoid modifying chip array multiple times ([#620](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/620)) ([851d2bd](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/851d2bd7a5454558630b54829a8264d751cf268a))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* change logical operator for medication ([2a78530](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2a785305817a6803b2506afa5db47dc9a2c59fee))
* change order of medication and response in search form ([da926b4](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/da926b4348c3256335adc8062107d3edbb8e9e9e))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* display matching criteria in query patient match list ([#324](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/324)) ([a3f2843](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a3f2843903165936e6ff1c5b4feba40c8ca55c1f))
* display therapy line on guideline therapies and guideline procedure ([#318](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/318)) ([ed63d87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ed63d87e5b4f2f44726d34f4f311d0e10a9b61a8))
* enhanced summary diagnostics view & adjusted type structure ([f72a826](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f72a82646c8af79764d013ce8d6a6324b71c0cd1))
* implemeneted infinite-scroll for form-slect-search fields ([#530](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/530)) ([36dec87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36dec87edee8482a14ff395743dbe08b1c5ccb98))
* implemented filters for valueset/codesystem entities ([36c771d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36c771d8953e5de41e8fc0038d6c575f8e20cb44))
* implemented global filter for mtb ([b74ca4f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b74ca4fe5deb4bc3c48c90390e401ccbc5ff7a5f))
* implemented internal mtb form logic and state management ([6197be4](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6197be47515f1efe0a870877baa7c2d3eb704669))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* implemented validation for protein change inputs ([#471](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/471)) ([0c38990](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0c38990f9a6c40ed5ca89ec3925b75cf0cfc4a2f))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial implementaion of query info page ([#507](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/507)) ([1a5a797](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1a5a7972c2864ee240c4bad9bba50040cb939ec5))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* initial mtb form elements/components ([8fd3720](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8fd3720fd65ab808307814233e9a184603d23d40))
* initial mtb patient-record view ([ec58fbc](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ec58fbcfe855546bb8eee80ec86c94a34489c642))
* initial patient-list & enable modification of query search ([108a3ee](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/108a3eefef45b4b191cb060e391eacdf57976f7a))
* initial permission implementation for rd & mtb use case ([9c58cf1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9c58cf1c401e68fad4db52480cc25185e7046d4a))
* initial refactoring of module registration ([70467ff](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/70467ffe45acf1423d1085122e94a0337df3ee58))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* logical operator switch for medication type ([#563](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/563)) ([9425f33](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9425f33bbe85b1ad10a74e60e2285a7aaa067eed))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* modal search ([#587](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/587)) ([7260a60](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7260a602f52e74c0389237dfa7b2825754cffd9a))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* only display use-case modules on home screen ([2c468f3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2c468f3f159bdd08197a56ef7a90c8600b6858c0))
* refactored kalpan meier survival report view ([#539](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/539)) ([49f0cde](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/49f0cde5d289ee73c14913109d781c94570d4f4b))
* refactored query summary rendering ([21acf07](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/21acf07fc163067e38588c840c40cd5b0e84f9af))
* refactoring summary logic ([4d41987](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4d4198738864b7370fc96e18192ec351fc49fe3d))
* reimplemented plugin (http-client, ...) installation and procedure ([#465](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/465)) ([dc1af34](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc1af345e5509f60a9f0a8deda678e0af5ac2f4f))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))
* simplified api singleton management ([15955cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/15955cb28b7cf311510b260d70cc9ade74d9f709))
* support multiple catalogs for rd disease category ([60c558e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/60c558ee8f70eaea9779535ab49cec1a51c8b3b1))
* unified component for query criteria summary ([#627](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/627)) ([2694bb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2694bb5281f3ee9cd5cd1c8f1d774142dd9c4b4a))
* use kaplan-meier config defaults for rendering picker ([032abaf](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/032abaf7975611270db7b749431263261ff5273b))
* verbose coding display label via option + minor spelling fixes ([#463](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/463)) ([81cbd59](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/81cbd59110488b2c00ff337137869ce8737b017a))
* view for nested query summary (distribution with children) ([#569](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/569)) ([dcb6305](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dcb630519e1f628f9b15fea30c154fb849e1be08))


### Bug Fixes

* adjusted dtos to breaking backend changes ([29fb1c1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/29fb1c1fde9d2e5edb8cd4179ba6313d11fc6172))
* adjusted mtb & rd (type-) structure ([e80bd45](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e80bd45b7543dc3baf2a26d077af5111fbf1a5df))
* align headings ([63815a7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/63815a787356eef720d06dadecbf6c565d6d88a7))
* applying initial query-filters on mtb query page ([#474](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/474)) ([c4b1c90](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c4b1c90871eb192b05ae9e3807da95cf041a9c07))
* cleanup kaplan-meier option picker ([f54eb40](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f54eb406c4328b39608828687e6adfa724751709))
* **deps:** bump @authup/client-web-kit ([#560](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/560)) ([8417cec](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8417cece735865bb994510d67c33ffb3f8fad950))
* **deps:** bump @authup/client-web-kit ([#574](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/574)) ([9b574fe](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9b574fea5b905d4f3fd08312e43f5101934f527c))
* **deps:** bump bootstrap-vue-next from 0.20.0 to 0.21.0 ([#504](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/504)) ([8b40b91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b40b91907ffbda606570e8008ecc4b5343e939c))
* **deps:** bump bootstrap-vue-next from 0.21.0 to 0.21.2 ([#519](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/519)) ([d0fffb2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0fffb2e4980654751f1d6866312f211860ed381))
* **deps:** bump bootstrap-vue-next from 0.21.2 to 0.22.1 ([#548](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/548)) ([1839a77](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1839a77d6642481952fb512031d7829260100459))
* **deps:** bump bootstrap-vue-next from 0.22.1 to 0.22.2 ([#565](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/565)) ([742919b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/742919b0534ffaded3a29c21fe8be2d87d59109f))
* **deps:** bump bootstrap-vue-next from 0.22.2 to 0.23.5 ([#609](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/609)) ([0e1aed3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0e1aed385a77b9807e3c5aef03025e01e209014a))
* **deps:** bump bootstrap-vue-next from 0.23.5 to 0.24.0 ([#622](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/622)) ([c980fe3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c980fe3276989dafe0d5ca981412dbb49404b13c))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* **deps:** bump vue from 3.4.29 to 3.4.30 ([#556](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/556)) ([ba37564](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ba375640edd7ec28f6d19b8c6eeca4f7b10e11c8))
* **deps:** bump vue from 3.4.30 to 3.4.32 ([#617](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/617)) ([c0f0fa8](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c0f0fa8bf71086188baea51b7330cb640f83b12b))
* enhance heading of survival reports ([8b51265](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b51265f2f9e5523a2e1576ae19c0334c8d77f4a))
* hot fix for admin section ([dfafc8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dfafc8ab4130001e260d718093dbd9272fadfc99))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* minor adjustment for summary view ([572a5cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/572a5cbee163f398594497ae06e93b62e6572e25))
* minor changes to bump version ([a716868](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7168681078dae8550c04fe06475b1561560d718))
* minor enhancement to displaying snv, cnv, rna- & dn-afusion in patient list ([8963c68](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8963c68e703be9b96cf48551ac9661558c5aa578))
* mtb (sub-) forms & form-select-search component ([ae1a986](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ae1a986ed7990646e7eeaf95b21e470db1c4dde8))
* passing medication criteria to query endpoint ([12d7087](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/12d7087cca174a5b0e49053a792198347764e41a))
* patient view rendering + better color scheme generation ([3c09a91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3c09a91c93706d506c773e33578e6885b17bb6b2))
* remove ':' after criteria in patient-list view ([496dc86](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/496dc86c12f3439191e3016581fcc82096d3157c))
* remove suffix from diagnose category label ([80413a5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/80413a579987287ee18029c69604066cafb22699))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* rendering grouped query-summary on patient-filter change ([52dad18](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/52dad187d538e090412b242ea7930f10609dfde2))
* require minimal parameters for medication query criteria ([353a956](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/353a9561827b13275874e32dd938e86ba6f7cbd1))
* restoring medication usage from query record ([#619](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/619)) ([7a87311](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7a87311e72dd325778021b5315993d8ead2383e1))
* restoring mtb mutation sub form ([#473](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/473)) ([51e99ca](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/51e99ca51a8fa90544bb36ebb58061af37c94c14))
* some spelling issues ([e80f430](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e80f430e65e0f18bc62b1dfd72a52429f6d12db9))
* typo in follow-up tab view ([f135f8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f135f8abe425fb96b1531505cf510e10e567b984))
* updated lock file ([94b3002](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/94b30028e2d2075a1e3425a4ed4021635311937b))
* use type instead of enum import in module definition ([1ed5ae3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1ed5ae3b330cae5ed800f3c842a528a8142843cb))
* word breaks in patient view ([e866308](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e8663081b999967124b022c7e3591b2560abb06e))
* wording of mtb query form placeholders ([#464](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/464)) ([bdd31e3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/bdd31e33c8dc1443a3f98212e45b7cc1d352d092))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.15.0 to ^1.16.0
    * @dnpm-dip/kit bumped from ^1.12.0 to ^1.12.1

## [1.15.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.14.1...v1.15.0) (2024-07-04)


### Features

* change logical operator for medication ([2a78530](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2a785305817a6803b2506afa5db47dc9a2c59fee))
* modal search ([#587](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/587)) ([7260a60](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/7260a602f52e74c0389237dfa7b2825754cffd9a))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.14.0 to ^1.15.0

## [1.14.1](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.14.0...v1.14.1) (2024-07-01)


### Bug Fixes

* adjusted mtb & rd (type-) structure ([e80bd45](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e80bd45b7543dc3baf2a26d077af5111fbf1a5df))

## [1.14.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.13.1...v1.14.0) (2024-07-01)


### Features

* logical operator switch for medication type ([#563](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/563)) ([9425f33](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9425f33bbe85b1ad10a74e60e2285a7aaa067eed))
* view for nested query summary (distribution with children) ([#569](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/569)) ([dcb6305](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dcb630519e1f628f9b15fea30c154fb849e1be08))


### Bug Fixes

* **deps:** bump @authup/client-web-kit ([#560](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/560)) ([8417cec](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8417cece735865bb994510d67c33ffb3f8fad950))
* **deps:** bump @authup/client-web-kit ([#574](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/574)) ([9b574fe](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9b574fea5b905d4f3fd08312e43f5101934f527c))
* **deps:** bump bootstrap-vue-next from 0.21.2 to 0.22.1 ([#548](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/548)) ([1839a77](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1839a77d6642481952fb512031d7829260100459))
* **deps:** bump bootstrap-vue-next from 0.22.1 to 0.22.2 ([#565](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/565)) ([742919b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/742919b0534ffaded3a29c21fe8be2d87d59109f))
* **deps:** bump vue from 3.4.29 to 3.4.30 ([#556](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/556)) ([ba37564](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ba375640edd7ec28f6d19b8c6eeca4f7b10e11c8))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.13.1 to ^1.14.0

## [1.13.1](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.13.0...v1.13.1) (2024-06-24)


### Bug Fixes

* adjusted dtos to breaking backend changes ([29fb1c1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/29fb1c1fde9d2e5edb8cd4179ba6313d11fc6172))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.13.0 to ^1.13.1

## [1.13.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.12.0...v1.13.0) (2024-06-17)


### Features

* allow specifying support-variant option for mtb query ([c8bf125](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c8bf1253e9aecd3e0e15a72c86ca25fc94d634a4))
* implemeneted infinite-scroll for form-slect-search fields ([#530](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/530)) ([36dec87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36dec87edee8482a14ff395743dbe08b1c5ccb98))
* refactored kalpan meier survival report view ([#539](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/539)) ([49f0cde](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/49f0cde5d289ee73c14913109d781c94570d4f4b))
* refactored query summary rendering ([21acf07](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/21acf07fc163067e38588c840c40cd5b0e84f9af))
* use kaplan-meier config defaults for rendering picker ([032abaf](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/032abaf7975611270db7b749431263261ff5273b))


### Bug Fixes

* cleanup kaplan-meier option picker ([f54eb40](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f54eb406c4328b39608828687e6adfa724751709))
* **deps:** bump bootstrap-vue-next from 0.21.0 to 0.21.2 ([#519](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/519)) ([d0fffb2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/d0fffb2e4980654751f1d6866312f211860ed381))
* hot fix for admin section ([dfafc8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dfafc8ab4130001e260d718093dbd9272fadfc99))
* rendering grouped query-summary on patient-filter change ([52dad18](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/52dad187d538e090412b242ea7930f10609dfde2))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.12.1 to ^1.13.0

## [1.12.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.11.0...v1.12.0) (2024-06-07)


### Features

* add expandable-content component & add patient record therapies tab ([05b4056](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/05b4056f75aa21ea80dd33fd4accec8b8392a08c))
* adjusted mtb search form (labels, checkboxes, ...) ([8bf3d6f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8bf3d6f55cb77cd355f1646e53495643296361ec))
* adjusted summary view according to api changes + minor style enhancements ([e1cf350](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e1cf35086c84a63fbb44168ac4014cf9464adc60))
* align rd and mtb view ([4443732](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/44437321700e0fcd25c99e239066209fd7d25c9e))
* apply filters to tumor morphology criteria ([a0c5e00](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a0c5e0061227d09b98c9d89147678fa8e4a51812))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* display matching criteria in query patient match list ([#324](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/324)) ([a3f2843](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a3f2843903165936e6ff1c5b4feba40c8ca55c1f))
* display therapy line on guideline therapies and guideline procedure ([#318](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/318)) ([ed63d87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ed63d87e5b4f2f44726d34f4f311d0e10a9b61a8))
* enhanced summary diagnostics view & adjusted type structure ([f72a826](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f72a82646c8af79764d013ce8d6a6324b71c0cd1))
* implemented filters for valueset/codesystem entities ([36c771d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36c771d8953e5de41e8fc0038d6c575f8e20cb44))
* implemented global filter for mtb ([b74ca4f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b74ca4fe5deb4bc3c48c90390e401ccbc5ff7a5f))
* implemented internal mtb form logic and state management ([6197be4](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6197be47515f1efe0a870877baa7c2d3eb704669))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* implemented validation for protein change inputs ([#471](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/471)) ([0c38990](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0c38990f9a6c40ed5ca89ec3925b75cf0cfc4a2f))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial implementaion of query info page ([#507](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/507)) ([1a5a797](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1a5a7972c2864ee240c4bad9bba50040cb939ec5))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* initial mtb form elements/components ([8fd3720](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8fd3720fd65ab808307814233e9a184603d23d40))
* initial mtb patient-record view ([ec58fbc](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ec58fbcfe855546bb8eee80ec86c94a34489c642))
* initial patient-list & enable modification of query search ([108a3ee](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/108a3eefef45b4b191cb060e391eacdf57976f7a))
* initial permission implementation for rd & mtb use case ([9c58cf1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9c58cf1c401e68fad4db52480cc25185e7046d4a))
* initial refactoring of module registration ([70467ff](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/70467ffe45acf1423d1085122e94a0337df3ee58))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* only display use-case modules on home screen ([2c468f3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2c468f3f159bdd08197a56ef7a90c8600b6858c0))
* refactoring summary logic ([4d41987](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4d4198738864b7370fc96e18192ec351fc49fe3d))
* reimplemented plugin (http-client, ...) installation and procedure ([#465](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/465)) ([dc1af34](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc1af345e5509f60a9f0a8deda678e0af5ac2f4f))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))
* simplified api singleton management ([15955cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/15955cb28b7cf311510b260d70cc9ade74d9f709))
* support multiple catalogs for rd disease category ([60c558e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/60c558ee8f70eaea9779535ab49cec1a51c8b3b1))
* verbose coding display label via option + minor spelling fixes ([#463](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/463)) ([81cbd59](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/81cbd59110488b2c00ff337137869ce8737b017a))


### Bug Fixes

* align headings ([63815a7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/63815a787356eef720d06dadecbf6c565d6d88a7))
* applying initial query-filters on mtb query page ([#474](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/474)) ([c4b1c90](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c4b1c90871eb192b05ae9e3807da95cf041a9c07))
* **deps:** bump bootstrap-vue-next from 0.20.0 to 0.21.0 ([#504](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/504)) ([8b40b91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b40b91907ffbda606570e8008ecc4b5343e939c))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* enhance heading of survival reports ([8b51265](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b51265f2f9e5523a2e1576ae19c0334c8d77f4a))
* hot fix for admin section ([dfafc8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dfafc8ab4130001e260d718093dbd9272fadfc99))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* minor adjustment for summary view ([572a5cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/572a5cbee163f398594497ae06e93b62e6572e25))
* minor changes to bump version ([a716868](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7168681078dae8550c04fe06475b1561560d718))
* minor enhancement to displaying snv, cnv, rna- & dn-afusion in patient list ([8963c68](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8963c68e703be9b96cf48551ac9661558c5aa578))
* mtb (sub-) forms & form-select-search component ([ae1a986](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ae1a986ed7990646e7eeaf95b21e470db1c4dde8))
* passing medication criteria to query endpoint ([12d7087](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/12d7087cca174a5b0e49053a792198347764e41a))
* patient view rendering + better color scheme generation ([3c09a91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3c09a91c93706d506c773e33578e6885b17bb6b2))
* remove ':' after criteria in patient-list view ([496dc86](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/496dc86c12f3439191e3016581fcc82096d3157c))
* remove suffix from diagnose category label ([80413a5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/80413a579987287ee18029c69604066cafb22699))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* require minimal parameters for medication query criteria ([353a956](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/353a9561827b13275874e32dd938e86ba6f7cbd1))
* restoring mtb mutation sub form ([#473](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/473)) ([51e99ca](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/51e99ca51a8fa90544bb36ebb58061af37c94c14))
* some spelling issues ([e80f430](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e80f430e65e0f18bc62b1dfd72a52429f6d12db9))
* typo in follow-up tab view ([f135f8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f135f8abe425fb96b1531505cf510e10e567b984))
* updated lock file ([94b3002](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/94b30028e2d2075a1e3425a4ed4021635311937b))
* use type instead of enum import in module definition ([1ed5ae3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1ed5ae3b330cae5ed800f3c842a528a8142843cb))
* word breaks in patient view ([e866308](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e8663081b999967124b022c7e3591b2560abb06e))
* wording of mtb query form placeholders ([#464](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/464)) ([bdd31e3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/bdd31e33c8dc1443a3f98212e45b7cc1d352d092))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.12.0 to ^1.12.1
    * @dnpm-dip/kit bumped from ^1.11.0 to ^1.12.0

## [1.11.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.10.1...v1.11.0) (2024-06-07)


### Features

* initial implementaion of query info page ([#507](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/507)) ([1a5a797](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1a5a7972c2864ee240c4bad9bba50040cb939ec5))
* initial permission implementation for rd & mtb use case ([9c58cf1](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/9c58cf1c401e68fad4db52480cc25185e7046d4a))
* initial refactoring of module registration ([70467ff](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/70467ffe45acf1423d1085122e94a0337df3ee58))
* only display use-case modules on home screen ([2c468f3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2c468f3f159bdd08197a56ef7a90c8600b6858c0))


### Bug Fixes

* **deps:** bump bootstrap-vue-next from 0.20.0 to 0.21.0 ([#504](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/504)) ([8b40b91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b40b91907ffbda606570e8008ecc4b5343e939c))
* minor enhancement to displaying snv, cnv, rna- & dn-afusion in patient list ([8963c68](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8963c68e703be9b96cf48551ac9661558c5aa578))
* patient view rendering + better color scheme generation ([3c09a91](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/3c09a91c93706d506c773e33578e6885b17bb6b2))
* remove ':' after criteria in patient-list view ([496dc86](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/496dc86c12f3439191e3016581fcc82096d3157c))
* remove suffix from diagnose category label ([80413a5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/80413a579987287ee18029c69604066cafb22699))
* use type instead of enum import in module definition ([1ed5ae3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1ed5ae3b330cae5ed800f3c842a528a8142843cb))
* word breaks in patient view ([e866308](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e8663081b999967124b022c7e3591b2560abb06e))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.11.0 to ^1.12.0
    * @dnpm-dip/kit bumped from ^1.10.0 to ^1.11.0

## [1.10.1](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.10.0...v1.10.1) (2024-05-21)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.10.0 to ^1.11.0

## [1.10.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.9.0...v1.10.0) (2024-05-21)


### Features

* add expandable-content component & add patient record therapies tab ([05b4056](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/05b4056f75aa21ea80dd33fd4accec8b8392a08c))
* adjusted mtb search form (labels, checkboxes, ...) ([8bf3d6f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8bf3d6f55cb77cd355f1646e53495643296361ec))
* adjusted summary view according to api changes + minor style enhancements ([e1cf350](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e1cf35086c84a63fbb44168ac4014cf9464adc60))
* align rd and mtb view ([4443732](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/44437321700e0fcd25c99e239066209fd7d25c9e))
* apply filters to tumor morphology criteria ([a0c5e00](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a0c5e0061227d09b98c9d89147678fa8e4a51812))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* display matching criteria in query patient match list ([#324](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/324)) ([a3f2843](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a3f2843903165936e6ff1c5b4feba40c8ca55c1f))
* display therapy line on guideline therapies and guideline procedure ([#318](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/318)) ([ed63d87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ed63d87e5b4f2f44726d34f4f311d0e10a9b61a8))
* enhanced summary diagnostics view & adjusted type structure ([f72a826](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f72a82646c8af79764d013ce8d6a6324b71c0cd1))
* implemented filters for valueset/codesystem entities ([36c771d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36c771d8953e5de41e8fc0038d6c575f8e20cb44))
* implemented global filter for mtb ([b74ca4f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b74ca4fe5deb4bc3c48c90390e401ccbc5ff7a5f))
* implemented internal mtb form logic and state management ([6197be4](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6197be47515f1efe0a870877baa7c2d3eb704669))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* implemented validation for protein change inputs ([#471](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/471)) ([0c38990](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/0c38990f9a6c40ed5ca89ec3925b75cf0cfc4a2f))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* initial mtb form elements/components ([8fd3720](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8fd3720fd65ab808307814233e9a184603d23d40))
* initial mtb patient-record view ([ec58fbc](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ec58fbcfe855546bb8eee80ec86c94a34489c642))
* initial patient-list & enable modification of query search ([108a3ee](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/108a3eefef45b4b191cb060e391eacdf57976f7a))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* refactoring summary logic ([4d41987](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4d4198738864b7370fc96e18192ec351fc49fe3d))
* reimplemented plugin (http-client, ...) installation and procedure ([#465](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/465)) ([dc1af34](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc1af345e5509f60a9f0a8deda678e0af5ac2f4f))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))
* simplified api singleton management ([15955cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/15955cb28b7cf311510b260d70cc9ade74d9f709))
* support multiple catalogs for rd disease category ([60c558e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/60c558ee8f70eaea9779535ab49cec1a51c8b3b1))
* verbose coding display label via option + minor spelling fixes ([#463](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/463)) ([81cbd59](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/81cbd59110488b2c00ff337137869ce8737b017a))


### Bug Fixes

* align headings ([63815a7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/63815a787356eef720d06dadecbf6c565d6d88a7))
* applying initial query-filters on mtb query page ([#474](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/474)) ([c4b1c90](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/c4b1c90871eb192b05ae9e3807da95cf041a9c07))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* enhance heading of survival reports ([8b51265](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b51265f2f9e5523a2e1576ae19c0334c8d77f4a))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* minor adjustment for summary view ([572a5cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/572a5cbee163f398594497ae06e93b62e6572e25))
* minor changes to bump version ([a716868](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7168681078dae8550c04fe06475b1561560d718))
* mtb (sub-) forms & form-select-search component ([ae1a986](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ae1a986ed7990646e7eeaf95b21e470db1c4dde8))
* passing medication criteria to query endpoint ([12d7087](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/12d7087cca174a5b0e49053a792198347764e41a))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* require minimal parameters for medication query criteria ([353a956](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/353a9561827b13275874e32dd938e86ba6f7cbd1))
* restoring mtb mutation sub form ([#473](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/473)) ([51e99ca](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/51e99ca51a8fa90544bb36ebb58061af37c94c14))
* some spelling issues ([e80f430](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e80f430e65e0f18bc62b1dfd72a52429f6d12db9))
* typo in follow-up tab view ([f135f8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f135f8abe425fb96b1531505cf510e10e567b984))
* updated lock file ([94b3002](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/94b30028e2d2075a1e3425a4ed4021635311937b))
* wording of mtb query form placeholders ([#464](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/464)) ([bdd31e3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/bdd31e33c8dc1443a3f98212e45b7cc1d352d092))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.9.0 to ^1.10.0
    * @dnpm-dip/kit bumped from ^1.9.0 to ^1.10.0

## [1.9.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/mtb-v1.8.0...mtb-v1.9.0) (2024-05-17)


### Features

* add expandable-content component & add patient record therapies tab ([05b4056](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/05b4056f75aa21ea80dd33fd4accec8b8392a08c))
* adjusted mtb search form (labels, checkboxes, ...) ([8bf3d6f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8bf3d6f55cb77cd355f1646e53495643296361ec))
* adjusted summary view according to api changes + minor style enhancements ([e1cf350](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e1cf35086c84a63fbb44168ac4014cf9464adc60))
* align rd and mtb view ([4443732](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/44437321700e0fcd25c99e239066209fd7d25c9e))
* apply filters to tumor morphology criteria ([a0c5e00](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a0c5e0061227d09b98c9d89147678fa8e4a51812))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* display matching criteria in query patient match list ([#324](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/324)) ([a3f2843](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a3f2843903165936e6ff1c5b4feba40c8ca55c1f))
* display therapy line on guideline therapies and guideline procedure ([#318](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/318)) ([ed63d87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ed63d87e5b4f2f44726d34f4f311d0e10a9b61a8))
* enhanced summary diagnostics view & adjusted type structure ([f72a826](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f72a82646c8af79764d013ce8d6a6324b71c0cd1))
* implemented filters for valueset/codesystem entities ([36c771d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36c771d8953e5de41e8fc0038d6c575f8e20cb44))
* implemented global filter for mtb ([b74ca4f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b74ca4fe5deb4bc3c48c90390e401ccbc5ff7a5f))
* implemented internal mtb form logic and state management ([6197be4](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6197be47515f1efe0a870877baa7c2d3eb704669))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* initial mtb form elements/components ([8fd3720](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8fd3720fd65ab808307814233e9a184603d23d40))
* initial mtb patient-record view ([ec58fbc](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ec58fbcfe855546bb8eee80ec86c94a34489c642))
* initial patient-list & enable modification of query search ([108a3ee](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/108a3eefef45b4b191cb060e391eacdf57976f7a))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* refactoring summary logic ([4d41987](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4d4198738864b7370fc96e18192ec351fc49fe3d))
* reimplemented plugin (http-client, ...) installation and procedure ([#465](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/465)) ([dc1af34](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/dc1af345e5509f60a9f0a8deda678e0af5ac2f4f))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))
* simplified api singleton management ([15955cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/15955cb28b7cf311510b260d70cc9ade74d9f709))
* verbose coding display label via option + minor spelling fixes ([#463](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/463)) ([81cbd59](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/81cbd59110488b2c00ff337137869ce8737b017a))


### Bug Fixes

* align headings ([63815a7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/63815a787356eef720d06dadecbf6c565d6d88a7))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* enhance heading of survival reports ([8b51265](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b51265f2f9e5523a2e1576ae19c0334c8d77f4a))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* minor adjustment for summary view ([572a5cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/572a5cbee163f398594497ae06e93b62e6572e25))
* minor changes to bump version ([a716868](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7168681078dae8550c04fe06475b1561560d718))
* mtb (sub-) forms & form-select-search component ([ae1a986](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ae1a986ed7990646e7eeaf95b21e470db1c4dde8))
* passing medication criteria to query endpoint ([12d7087](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/12d7087cca174a5b0e49053a792198347764e41a))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* require minimal parameters for medication query criteria ([353a956](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/353a9561827b13275874e32dd938e86ba6f7cbd1))
* some spelling issues ([e80f430](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e80f430e65e0f18bc62b1dfd72a52429f6d12db9))
* typo in follow-up tab view ([f135f8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f135f8abe425fb96b1531505cf510e10e567b984))
* updated lock file ([94b3002](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/94b30028e2d2075a1e3425a4ed4021635311937b))
* wording of mtb query form placeholders ([#464](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/464)) ([bdd31e3](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/bdd31e33c8dc1443a3f98212e45b7cc1d352d092))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.8.0 to ^1.9.0
    * @dnpm-dip/kit bumped from ^1.8.0 to ^1.9.0

## [1.8.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/v1.7.0...v1.8.0) (2024-05-09)


### Features

* add expandable-content component & add patient record therapies tab ([05b4056](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/05b4056f75aa21ea80dd33fd4accec8b8392a08c))
* adjusted mtb search form (labels, checkboxes, ...) ([8bf3d6f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8bf3d6f55cb77cd355f1646e53495643296361ec))
* adjusted summary view according to api changes + minor style enhancements ([e1cf350](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e1cf35086c84a63fbb44168ac4014cf9464adc60))
* align rd and mtb view ([4443732](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/44437321700e0fcd25c99e239066209fd7d25c9e))
* bump authup & vuecs dependencies ([f9fc12b](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f9fc12bcb427e2fb1a4eff0f31dd52ba19a5d410))
* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* display matching criteria in query patient match list ([#324](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/324)) ([a3f2843](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a3f2843903165936e6ff1c5b4feba40c8ca55c1f))
* display therapy line on guideline therapies and guideline procedure ([#318](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/318)) ([ed63d87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ed63d87e5b4f2f44726d34f4f311d0e10a9b61a8))
* enhanced summary diagnostics view & adjusted type structure ([f72a826](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f72a82646c8af79764d013ce8d6a6324b71c0cd1))
* implemented filters for valueset/codesystem entities ([36c771d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36c771d8953e5de41e8fc0038d6c575f8e20cb44))
* implemented global filter for mtb ([b74ca4f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b74ca4fe5deb4bc3c48c90390e401ccbc5ff7a5f))
* implemented internal mtb form logic and state management ([6197be4](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6197be47515f1efe0a870877baa7c2d3eb704669))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* initial mtb form elements/components ([8fd3720](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8fd3720fd65ab808307814233e9a184603d23d40))
* initial mtb patient-record view ([ec58fbc](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ec58fbcfe855546bb8eee80ec86c94a34489c642))
* initial patient-list & enable modification of query search ([108a3ee](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/108a3eefef45b4b191cb060e391eacdf57976f7a))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))
* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* refactoring summary logic ([4d41987](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4d4198738864b7370fc96e18192ec351fc49fe3d))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))
* simplified api singleton management ([15955cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/15955cb28b7cf311510b260d70cc9ade74d9f709))


### Bug Fixes

* align headings ([63815a7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/63815a787356eef720d06dadecbf6c565d6d88a7))
* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))
* **deps:** bump nuxt to v3.11.1 ([56b6c82](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56b6c82db62519db6edc40ebb33cfceb10e9dedf))
* enhance heading of survival reports ([8b51265](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b51265f2f9e5523a2e1576ae19c0334c8d77f4a))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* minor adjustment for summary view ([572a5cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/572a5cbee163f398594497ae06e93b62e6572e25))
* minor changes to bump version ([a716868](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7168681078dae8550c04fe06475b1561560d718))
* mtb (sub-) forms & form-select-search component ([ae1a986](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ae1a986ed7990646e7eeaf95b21e470db1c4dde8))
* passing medication criteria to query endpoint ([12d7087](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/12d7087cca174a5b0e49053a792198347764e41a))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* require minimal parameters for medication query criteria ([353a956](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/353a9561827b13275874e32dd938e86ba6f7cbd1))
* some spelling issues ([e80f430](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e80f430e65e0f18bc62b1dfd72a52429f6d12db9))
* typo in follow-up tab view ([f135f8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f135f8abe425fb96b1531505cf510e10e567b984))
* updated lock file ([94b3002](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/94b30028e2d2075a1e3425a4ed4021635311937b))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.7.0 to ^1.8.0
    * @dnpm-dip/kit bumped from ^1.7.0 to ^1.8.0

## [1.7.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/mtb-v1.6.0...mtb-v1.7.0) (2024-03-13)


### Features

* consistent component naming + minor style and component issues ([#323](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/323)) ([2ed563e](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2ed563ed71ce36551852bcd57b7909fb9dd2690e))
* display therapy line on guideline therapies and guideline procedure ([#318](https://github.com/KohlbacherLab/dnpm-dip-portal/issues/318)) ([ed63d87](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ed63d87e5b4f2f44726d34f4f311d0e10a9b61a8))
* implemented filters for valueset/codesystem entities ([36c771d](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/36c771d8953e5de41e8fc0038d6c575f8e20cb44))
* remove components & upgraded vuecs/form-controls ([ff634f2](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ff634f20283f743c79a3938e4878210e64b56b20))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.6.0 to ^1.7.0
    * @dnpm-dip/kit bumped from ^1.6.0 to ^1.7.0

## [1.6.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/mtb-v1.5.0...mtb-v1.6.0) (2024-03-07)


### Features

* minor adjustments to patient-record view ([91bde67](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/91bde67e52b6bf7984f74090b4d00bc41dcd0f3a))
* set search form to full width ([1302025](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/1302025255f466dad9a32ff4a9348e30a1ae9af6))


### Bug Fixes

* typo in follow-up tab view ([f135f8a](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f135f8abe425fb96b1531505cf510e10e567b984))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.5.0 to ^1.6.0
    * @dnpm-dip/kit bumped from ^1.5.0 to ^1.6.0

## [1.5.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/mtb-v1.4.0...mtb-v1.5.0) (2024-02-29)


### Features

* align rd and mtb view ([4443732](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/44437321700e0fcd25c99e239066209fd7d25c9e))


### Bug Fixes

* align headings ([63815a7](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/63815a787356eef720d06dadecbf6c565d6d88a7))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.4.0 to ^1.5.0
    * @dnpm-dip/kit bumped from ^1.4.0 to ^1.5.0

## [1.4.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/mtb-v1.3.0...mtb-v1.4.0) (2024-02-29)


### Features

* add expandable-content component & add patient record therapies tab ([05b4056](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/05b4056f75aa21ea80dd33fd4accec8b8392a08c))
* implemented patient-record view ([ac72d56](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ac72d560bfa23206e816266879210281a62dd6f4))
* initial mtb patient-record view ([ec58fbc](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ec58fbcfe855546bb8eee80ec86c94a34489c642))
* kaplan-meier survival statistics ([56de499](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/56de499a739c62c28db06101507b237af3ac1beb))


### Bug Fixes

* enhance heading of survival reports ([8b51265](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8b51265f2f9e5523a2e1576ae19c0334c8d77f4a))
* layout in mtb and rd module ([b968ac9](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b968ac9e58f25fdb294698ee08ad0dea794c07ca))
* some spelling issues ([e80f430](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e80f430e65e0f18bc62b1dfd72a52429f6d12db9))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.3.0 to ^1.4.0
    * @dnpm-dip/kit bumped from ^1.3.0 to ^1.4.0

## [1.3.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/mtb-v1.2.0...mtb-v1.3.0) (2024-02-15)


### Features

* implemented global filter for mtb ([b74ca4f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/b74ca4fe5deb4bc3c48c90390e401ccbc5ff7a5f))
* initial patient-list & enable modification of query search ([108a3ee](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/108a3eefef45b4b191cb060e391eacdf57976f7a))


### Bug Fixes

* minor adjustment for summary view ([572a5cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/572a5cbee163f398594497ae06e93b62e6572e25))
* passing medication criteria to query endpoint ([12d7087](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/12d7087cca174a5b0e49053a792198347764e41a))
* rendering api client issues & toast composable for errors and custom data ([ce66cb5](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ce66cb52e5e94d6e44ea43f2c62d8bd560acaea3))
* require minimal parameters for medication query criteria ([353a956](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/353a9561827b13275874e32dd938e86ba6f7cbd1))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.2.0 to ^1.3.0
    * @dnpm-dip/kit bumped from ^1.2.0 to ^1.3.0

## [1.2.0](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/mtb-v1.1.3...mtb-v1.2.0) (2024-01-31)


### Features

* adjusted mtb search form (labels, checkboxes, ...) ([8bf3d6f](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8bf3d6f55cb77cd355f1646e53495643296361ec))
* adjusted summary view according to api changes + minor style enhancements ([e1cf350](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/e1cf35086c84a63fbb44168ac4014cf9464adc60))
* enhanced summary diagnostics view & adjusted type structure ([f72a826](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f72a82646c8af79764d013ce8d6a6324b71c0cd1))


### Bug Fixes

* **deps:** bump nuxt and reset lock file ([8de5687](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8de5687a1a170877b15f0e1ec3bd20147b0b72d8))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.1.3 to ^1.2.0
    * @dnpm-dip/kit bumped from ^1.1.3 to ^1.2.0

## [1.1.3](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/mtb-v1.1.2...mtb-v1.1.3) (2024-01-25)


### Miscellaneous Chores

* **mtb:** Synchronize main versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.1.2 to ^1.1.3
    * @dnpm-dip/kit bumped from ^1.1.2 to ^1.1.3

## [1.1.2](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/mtb-v1.1.1...mtb-v1.1.2) (2024-01-25)


### Bug Fixes

* updated lock file ([94b3002](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/94b30028e2d2075a1e3425a4ed4021635311937b))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.1.1 to ^1.1.2
    * @dnpm-dip/kit bumped from ^1.1.1 to ^1.1.2

## [1.1.1](https://github.com/KohlbacherLab/dnpm-dip-portal/compare/mtb-v1.1.0...mtb-v1.1.1) (2024-01-25)


### Bug Fixes

* minor changes to bump version ([a716868](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/a7168681078dae8550c04fe06475b1561560d718))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.1.0 to ^1.1.1
    * @dnpm-dip/kit bumped from ^1.1.0 to ^1.1.1

## 1.1.0 (2024-01-25)


### Features

* implemented internal mtb form logic and state management ([6197be4](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/6197be47515f1efe0a870877baa7c2d3eb704669))
* initial final summary view for mtb and rd ([f89e085](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/f89e08506fd7866d7fc39d1c3b690ecf033c4e63))
* initial mtb domains, pages etc + initial type refactoring + fix page schema generation ([2befba6](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/2befba6ed6e169e5c88c8038985ca7d10ed0ded5))
* initial mtb form elements/components ([8fd3720](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/8fd3720fd65ab808307814233e9a184603d23d40))
* new kit package for registering modules + initial mtb module package ([71a8384](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/71a83848a3aeb5f633fea9172f5b423d3f58df20))
* refactoring summary logic ([4d41987](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/4d4198738864b7370fc96e18192ec351fc49fe3d))
* simplified api singleton management ([15955cb](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/15955cb28b7cf311510b260d70cc9ade74d9f709))


### Bug Fixes

* mtb (sub-) forms & form-select-search component ([ae1a986](https://github.com/KohlbacherLab/dnpm-dip-portal/commit/ae1a986ed7990646e7eeaf95b21e470db1c4dde8))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @dnpm-dip/core bumped from ^1.0.0 to ^1.1.0
    * @dnpm-dip/kit bumped from ^0.0.0 to ^1.1.0
