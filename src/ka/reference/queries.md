---
translation_locale: ka
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# მოთხოვნები {#queries}

Iroha-ს მოთხოვნები რეესტრის მდგომარეობას მისი შეცვლის გარეშე კითხულობს. მონაცემთა მიმდინარე მოდელში მოთხოვნების ორი ძირითადი სახეა:

- **ერთეული მოთხოვნები**, რომლებიც ერთ ობიექტს ან ერთ მნიშვნელობას აბრუნებს
- **იტერირებადი მოთხოვნები**, რომლებიც მთლიანი ელემენტების პაკეტებს აბრუნებს

მოთხოვნების კონტეინერების ხელით აწყობის ნაცვლად SDK-ის ტიპიზებული ამგები ფუნქციები ან CLI გამოიყენეთ. ქვემოთ მოცემული სახელები მოთხოვნების მიმდინარე ტიპებია, რომლებსაც `iroha_data_model::query` გვთავაზობს.

აპლიკაციის ჩამონათვალებისთვის გამოიყენეთ [Torii-ის კოლექციების მოთხოვნები](/ka/cookbook/query-ledger-state.md), რომლებიც უზრუნველყოფს ფილტრაციას, დალაგებას, არჩეულ ველებს, აგრეგატებს და კურსორით გვერდებად დაყოფას. ხელმოწერილი `POST /v1/query` უშვებს ერთეულოვან მოთხოვნებს და ათ იტერირებად საწყის მოთხოვნას. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` და `FindAssetEscrowsByAssetDefinitionV1` მოითხოვს ეფემერული კურსორის რეჟიმს, რომელიც პირველ პაკეტს გაგრძელების გარეშე აბრუნებს. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` და `FindAssetFiLinkV1` ასევე უშვებს შენახულ კურსორებს. ათივე მოითხოვს ყველაფრის შესატყვის პრედიკატს, შეზღუდულ დათვლას, ნულოვან წანაცვლებას და მეტამონაცემებით დალაგების არარსებობას. Torii ყველა სხვა იტერირებად ფორმას უარყოფს HTTP 400 `query_validation_failed`-ით და შეტყობინებით, რომელიც `signed_query_shape_not_admitted`-ით იწყება, ასახელებს მოთხოვნას და ჩამოთვლის კოლექციების ბოლო წერტილებს. ქვემოთ მოცემული კატალოგი ასევე მოიცავს ჯაჭვზე შესრულებისას გამოყენებულ მოთხოვნებს; მოთხოვნის აქ ყოფნა არ ნიშნავს, რომ ხელმოწერილი `/v1/query` მას უშვებს.

## ვის შეუძლია მოთხოვნის შესრულება {#who-can-run-a-query}

მოთხოვნას რეგისტრირებული ანგარიში აწერს ხელს, შემსრულებელი კი ამოწმებს, რისი წაკითხვა შეუძლია ამ ანგარიშს. ნაგულისხმევი შემსრულებლის შემთხვევაში თითოეული ცხრილის სვეტი **წვდომა** ამ მნიშვნელობებს იყენებს:

| წვდომა | ვის შეუძლია მოთხოვნის შესრულება |
| --- | --- |
| ნებისმიერი ანგარიში | ყველა რეგისტრირებულ ანგარიშს. |
| სუბიექტი | ანგარიშს, რომელსაც მოთხოვნა ეხება, ამ ანგარიშისთვის `CanReadAccountData`-ს მფლობელს ან `CanReadAllLedgerData`-ს მფლობელს. |
| მთელი რეესტრი | `CanReadAllLedgerData`-ს მფლობელს. |

სხვა მნიშვნელობები საჭირო ანგარიშს ან [უფლების ტოკენს](/ka/reference/permissions.md) ასახელებს. `CanReadAllLedgerData`-ს მინიჭება მხოლოდ გენეზისის ბლოკში შეიძლება, ამიტომ მისი მფლობელები ქსელის გაშვებამდე აირჩიეთ.

## შესრულების გარემო და კონფიგურაცია {#runtime-and-configuration}

| მოთხოვნა | დანიშნულება | წვდომა |
| --- | --- | --- |
| `FindAbiVersion` | აბრუნებს შემსრულებლის ABI ვერსიას. | ნებისმიერი ანგარიში |
| `FindExecutorDataModel` | აბრუნებს შემსრულებლის მონაცემთა მოდელის აღწერას. | ნებისმიერი ანგარიში |
| `FindParameters` | აბრუნებს ჯაჭვზე არსებულ შემსრულებლის კონფიგურაციის პარამეტრებს. | ნებისმიერი ანგარიში |

## ანგარიშები და უფლებები {#accounts-and-permissions}

| მოთხოვნა | დანიშნულება | წვდომა |
| --- | --- | --- |
| `FindAccountById` | პოულობს ერთ ანგარიშს მისი კანონიკური ID-ით. | სუბიექტი |
| `FindAccountController` | აბრუნებს გასაღებს ან მრავალხელმოწერიან პოლიტიკას, რომელიც ანგარიშს აკონტროლებს. | სუბიექტი |
| `FindAccountByAlias` | ადგენს ანგარიშს მისი ფსევდონიმით. | `CanResolveAccountAlias` |
| `FindAccounts` | ჩამოთვლის რეგისტრირებულ ანგარიშებს. | მთელი რეესტრი |
| `FindAccountIds` | ჩამოთვლის რეგისტრირებული ანგარიშების ID-ს. | მთელი რეესტრი |
| `FindAccountsWithAsset` | ჩამოთვლის ანგარიშებს, რომლებიც მოცემული განსაზღვრების აქტივს ფლობენ. | მთელი რეესტრი |
| `FindAliasesByAccountId` | ჩამოთვლის ანგარიშზე მიბმულ ფსევდონიმებს. | სუბიექტი და `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | პოულობს ფსევდონიმის აღდგენის პოლიტიკას. | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | პოულობს ფსევდონიმის აღდგენის მოთხოვნას. | `CanResolveAccountAlias` |
| `FindRoles` | ჩამოთვლის როლებს. | მთელი რეესტრი |
| `FindRoleIds` | ჩამოთვლის როლების ID-ს. | მთელი რეესტრი |
| `FindRolesByAccountId` | ჩამოთვლის ანგარიშისთვის მინიჭებულ როლებს. | სუბიექტი |
| `FindPermissionsByAccountId` | ჩამოთვლის ანგარიშისთვის მინიჭებულ უფლებებს. | სუბიექტი |

## დომენები და კვანძები {#domains-and-peers}

| მოთხოვნა | დანიშნულება | წვდომა |
| --- | --- | --- |
| `FindDomainById` | პოულობს ერთ დომენს `DomainId`-ით. | ნებისმიერი ანგარიში |
| `FindDomains` | ჩამოთვლის რეგისტრირებულ დომენებს. | ნებისმიერი ანგარიში |
| `FindDomainsByAccountId` | ჩამოთვლის ანგარიშის მფლობელობაში მყოფ დომენებს. | სუბიექტი |
| `FindDomainEndorsements` | ჩამოთვლის დომენების დადასტურების ჩანაწერებს. | მთელი რეესტრი |
| `FindDomainEndorsementPolicy` | აბრუნებს დომენის დადასტურების პოლიტიკას. | ნებისმიერი ანგარიში |
| `FindDomainCommittee` | აბრუნებს დომენის კომიტეტს. | ნებისმიერი ანგარიში |
| `FindPeers` | ჩამოთვლის რეესტრისთვის ცნობილ სანდო კვანძებს. | მთელი რეესტრი |

## აქტივები, NFT და RWA {#assets-nfts-and-rwas}

| მოთხოვნა | დანიშნულება | წვდომა |
| --- | --- | --- |
| `FindAssets` | ჩამოთვლის აქტივების ბალანსებს. | მთელი რეესტრი |
| `FindAssetDefinitions` | ჩამოთვლის აქტივების განსაზღვრებებს. | მთელი რეესტრი |
| `FindAssetsByAccountId` | ჩამოთვლის ანგარიშის კუთვნილ აქტივებს. | სუბიექტი |
| `FindAssetById` | პოულობს აქტივის ერთ ბალანსს `AssetId`-ით. | სუბიექტი (ბალანსის მფლობელი) |
| `FindAssetDefinitionById` | პოულობს აქტივის ერთ განსაზღვრებას ID-ით. | ნებისმიერი ანგარიში |
| `FindAssetDefinitionDirectHome` | პოულობს მონაცემთა სივრცეს, რომელიც აქტივის განსაზღვრებას უშუალოდ ფლობს. | ნებისმიერი ანგარიში |
| `FindNfts` | ჩამოთვლის NFT-ს. | მთელი რეესტრი |
| `FindNftById` | პოულობს ერთ NFT-ს ID-ით. | მთელი რეესტრი |
| `FindNftsByAccountId` | ჩამოთვლის ანგარიშის მფლობელობაში მყოფ NFT-ს. | სუბიექტი |
| `FindNftSaleOfferById` | პოულობს NFT-ის გაყიდვის ერთ შეთავაზებას. | მთელი რეესტრი |
| `FindRwas` | ჩამოთვლის რეალური აქტივების რეგისტრირებულ პარტიებს. | მთელი რეესტრი |

ეს მოთხოვნები კითხულობს იდენტობისა და დაწესებულებების ჩანაწერებს, რომლებიც აქტივის მფლობელს შეუძლია განსაზღვრებას დაურთოს:

| მოთხოვნა | დანიშნულება | წვდომა |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | ჩამოთვლის აქტივის პოლიტიკებს თითოეული პირისთვის ან ირჩევს ერთს. | განსაზღვრების მფლობელი |
| `FindAssetUidEnrollmentV1` | აჩვენებს, მოითხოვს თუ არა აქტივი ყველა მფლობელის რეგისტრაციას. | განსაზღვრების მფლობელი |
| `FindAssetFiContextV1` | აბრუნებს აქტივის ფინანსური დაწესებულების კონტექსტს. | განსაზღვრების მფლობელი |
| `FindAssetFiLinkV1` | აბრუნებს დაწესებულებას, რომელთანაც საფულე მოცემული აქტივისთვის არის დაკავშირებული. | განსაზღვრების მფლობელი ან საფულე |
| `FindAssetFiTransferReceiptV1` | პოულობს დაწესებულების გადარიცხვის ერთ ქვითარს. | განსაზღვრების მფლობელი ან საფულე |

## ფინანსური ინსტრუმენტები {#financial-instruments}

ინსტრუქციები, რომლებიც ამ ჩანაწერებს ქმნის, იხილეთ გვერდზე [ფინანსური ინსტრუმენტები](/ka/blockchain/financial-instruments.md).

| მოთხოვნა | დანიშნულება | წვდომა |
| --- | --- | --- |
| `FindBonds` | ჩამოთვლის ობლიგაციებს. | მთელი რეესტრი |
| `FindBondById` | პოულობს ერთ ობლიგაციას. | მთელი რეესტრი |
| `FindRepoAgreements` | ჩამოთვლის რეპო შეთანხმებებს. | მთელი რეესტრი |
| `FindSettlementReceiptById` | პოულობს ერთი დასრულებული ანგარიშსწორების ქვითარს. | სუბიექტი (ანგარიშსწორების ID-ში მითითებული ანგარიში) |
| `FindFxCorridorPolicyRegistry` | აბრუნებს სავალუტო (FX) კორიდორების ყველა პოლიტიკას. | მთელი რეესტრი |
| `FindFxCorridorPolicyById` | პოულობს სავალუტო (FX) კორიდორის ერთ პოლიტიკას. | მთელი რეესტრი |

## ესქროუსა და მტკიცებულებების ჩანაწერები {#escrow-and-proof-records}

ესქროუს მოთხოვნები ამოწმებს ჩანაწერებს, რომლებსაც [აქტივის ჩაშენებული ესქროუს ISI](/ka/blockchain/escrow.md) ქმნის, მათ შორის მარკეტპლეისის ესქროუებს, აქტივის ზოგად ჩაკეტვებსა და პირობით ესქროუებს.

| მოთხოვნა | დანიშნულება | წვდომა |
| --- | --- | --- |
| `FindAssetEscrows` | ჩამოთვლის აქტივების ესქროუს ჩანაწერებს. | მთელი რეესტრი |
| `FindAssetEscrowById` | პოულობს აქტივის ერთ ესქროუს ID-ით. | მთელი რეესტრი |
| `FindAssetEscrowsBySeller` | ჩამოთვლის აქტივების ესქროუებს გამყიდველის მიხედვით. | სუბიექტი (გამყიდველი) |
| `FindAssetEscrowsByBuyer` | ჩამოთვლის აქტივების ესქროუებს მყიდველის მიხედვით. | სუბიექტი (მყიდველი) |
| `FindAssetEscrowsByStatus` | ჩამოთვლის აქტივების ესქროუებს სტატუსის მიხედვით. | მთელი რეესტრი |
| `FindAssetEscrowsByAssetDefinitionV1` | ჩამოთვლის აქტივის ერთი განსაზღვრების ყველა ესქროუს. | განსაზღვრების მფლობელი |
| `FindProofRecordById` | პოულობს მტკიცებულების ერთ ჩანაწერს ID-ით. | მთელი რეესტრი |
| `FindProofRecords` | ჩამოთვლის მტკიცებულებების ჩანაწერებს. | მთელი რეესტრი |
| `FindProofRecordsByBackend` | ჩამოთვლის მტკიცებულებების ჩანაწერებს მტკიცებულების ბექენდის მიხედვით. | მთელი რეესტრი |
| `FindProofRecordsByStatus` | ჩამოთვლის მტკიცებულებების ჩანაწერებს სტატუსის მიხედვით. | მთელი რეესტრი |
| `FindExecutionProofVerificationById` | პოულობს შესრულების ერთი შემოწმებული მტკიცებულების ქვითარს. | ნებისმიერი ანგარიში |

## SORA Nexus, მონაცემთა ხელმისაწვდომობა და პაკეტები {#nexus-data-availability-and-packages}

| მოთხოვნა | დანიშნულება | წვდომა |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | ჩამოთვლის საკომისიოს სპონსორობის პროგრამებს. | მთელი რეესტრი |
| `FindFeeSponsorProgramIds` | ჩამოთვლის საკომისიოს სპონსორობის პროგრამების ID-ს. | მთელი რეესტრი |
| `FindFeeSponsorProgramById` | პოულობს საკომისიოს სპონსორობის ერთ პროგრამას. | სუბიექტი (სპონსორი) |
| `FindFeeSponsorProgramsBySponsor` | ჩამოთვლის ერთი სპონსორის პროგრამებს. | სუბიექტი (სპონსორი) |
| `FindDataspaceNameOwnerById` | ადგენს მონაცემთა სივრცის სახელის მფლობელს. | ნებისმიერი ანგარიში |
| `FindDaPinIntentByTicket` | პოულობს მონაცემთა ხელმისაწვდომობის დამაგრების განზრახვას ბილეთით. | მთელი რეესტრი |
| `FindDaPinIntentByManifest` | პოულობს დამაგრების განზრახვას მანიფესტის მითითებით. | მთელი რეესტრი |
| `FindDaPinIntentByAlias` | პოულობს დამაგრების განზრახვას ფსევდონიმით. | მთელი რეესტრი |
| `FindDaPinIntentByLaneEpochSequence` | პოულობს დამაგრების განზრახვას ზოლის, ეპოქისა და რიგითი ნომრის მიხედვით. | მთელი რეესტრი |
| `FindMusubiExactPackageV1` | კითხულობს ზუსტად ერთი პაკეტის ჩანაწერს და მის მიმდინარე რევიზიებს. | ნებისმიერი ანგარიში |
| `FindMusubiExactReleaseV1` | კითხულობს ზუსტად ერთი ვერსიის სნეპშოტს. | ნებისმიერი ანგარიში |
| `FindMusubiProviderBundleAttestationV1` | კითხულობს ერთი პროვაიდერის მიერ არქივის ნაკრების დამოწმებას. | ნებისმიერი ანგარიში |
| `FindMusubiResolverIndexV1` | გვერდებად გასცემს დამოკიდებულებების დამდგენის საბოლოოდ დადასტურებულ ინდექსს. | ნებისმიერი ანგარიში |
| `FindMusubiVersionsV1` | გვერდებად გასცემს ერთი პაკეტის საბოლოოდ დადასტურებულ ვერსიებს. | ნებისმიერი ანგარიში |
| `FindMusubiMaintainersV1` | გვერდებად გასცემს პაკეტის დამტკიცებულ მეინთეინერებსა და მომლოდინე მოწვევებს. | ნებისმიერი ანგარიში |
| `FindMusubiArchiveLocationsV1` | გვერდებად გასცემს ერთი არქივის საბოლოოდ დადასტურებულ SoraFS მდებარეობებს. | ნებისმიერი ანგარიში |
| `FindMusubiArchiveRetentionV1` | გვერდებად გასცემს არქივის შენახვის ვადის ჩანაწერებს. | ნებისმიერი ანგარიში |
| `FindMusubiAliasV1` | კითხულობს გლობალური ფსევდონიმის მიმდინარე სამიზნესა და რევიზიას. | ნებისმიერი ანგარიში |
| `FindMusubiAliasHistoryV1` | გვერდებად გასცემს გლობალური ფსევდონიმის სამიზნის ცვლილებების უცვლელ ისტორიას. | ნებისმიერი ანგარიში |
| `FindMusubiOrderedPrefixV1` | გვერდებად გასცემს პაკეტებს ერთი დალაგებული სტრუქტურული პრეფიქსის ქვეშ. | ნებისმიერი ანგარიში |

## ორაკულები და სოციალური მიბმები {#oracles-and-social-bindings}

| მოთხოვნა | დანიშნულება | წვდომა |
| --- | --- | --- |
| `FindOracleFeeds` | ჩამოთვლის ორაკულის მონაცემთა არხებს. | ნებისმიერი ანგარიში |
| `FindOracleFeedById` | პოულობს ორაკულის ერთ მონაცემთა არხს. | ნებისმიერი ანგარიში |
| `FindOracleHistoryByFeedId` | ჩამოთვლის მონაცემთა არხის შენახულ ისტორიას. | მთელი რეესტრი |
| `FindOracleProviderStatsByFeedId` | ჩამოთვლის მონაცემთა არხის პროვაიდერების სტატისტიკას. | მთელი რეესტრი |
| `FindOracleProviderStatsByKey` | პოულობს ერთი პროვაიდერის სტატისტიკას ერთი მონაცემთა არხისთვის. | მთელი რეესტრი |
| `FindOracleDisputes` | ჩამოთვლის ორაკულის შესახებ დავებს. | მთელი რეესტრი |
| `FindOracleDisputesByFeedId` | ჩამოთვლის მონაცემთა არხის შესახებ დავებს. | მთელი რეესტრი |
| `FindOracleDisputeById` | პოულობს ერთ დავას. | მთელი რეესტრი |
| `FindOracleChanges` | ჩამოთვლის მონაცემთა არხების შეთავაზებულ ცვლილებებს. | მთელი რეესტრი |
| `FindOracleChangeById` | პოულობს მონაცემთა არხის ერთ შეთავაზებულ ცვლილებას. | მთელი რეესტრი |
| `FindDefiOracleAttestationsByKey` | ჩამოთვლის DeFi ორაკულის დამოწმებებს დომენისა და სუბიექტისთვის. | მთელი რეესტრი |
| `FindLatestDefiOracleAttestation` | პოულობს DeFi ორაკულის უახლეს დამოწმებას დომენისა და სუბიექტისთვის. | მთელი რეესტრი |
| `FindTwitterBindingByHash` | ადგენს Twitter-ის მიბმას ჰეშით. | მთელი რეესტრი |
| `FindTwitterBindingsByUaid` | ჩამოთვლის უნივერსალური ანგარიშის Twitter-ის მიბმებს. | მთელი რეესტრი |

## ტრიგერები, კონტრაქტები, ტრანზაქციები და ბლოკები {#triggers-contracts-transactions-and-blocks}

| მოთხოვნა | დანიშნულება | წვდომა |
| --- | --- | --- |
| `FindActiveTriggerIds` | ჩამოთვლის აქტიური ტრიგერების ID-ს. | მთელი რეესტრი |
| `FindTriggers` | ჩამოთვლის ტრიგერებს. | მთელი რეესტრი |
| `FindTriggerById` | პოულობს ერთ ტრიგერს ID-ით. | მთელი რეესტრი |
| `FindContractManifestByArtifactId` | პოულობს სმარტ-კონტრაქტის მანიფესტს მონაცემთა სივრცისა და კოდის ჰეშის მიხედვით. | ნებისმიერი ანგარიში |
| `FindGameSessionById` | პოულობს ერთ სათამაშო სესიას. | ნებისმიერი ანგარიში |
| `FindReplayGameSessionById` | პოულობს ხელახლა შესასრულებელ ერთ სათამაშო სესიას მის ხელმოწერილ შემავალ მონაცემებთან ერთად. | ნებისმიერი ანგარიში |
| `FindTransactions` | ჩამოთვლის დაფიქსირებულ ტრანზაქციებს. | მთელი რეესტრი ან სუბიექტი, როცა ფილტრი ზუსტად ერთ უფლებამოსილ ანგარიშს ირჩევს |
| `FindBlocks` | ჩამოთვლის ბლოკებს. | მთელი რეესტრი |
| `FindBlockHeaders` | ჩამოთვლის ბლოკების სათაურებს. | მთელი რეესტრი |

## SoraFS {#sorafs}

SoraFS-ის მოთხოვნები კითხულობს საცავის ჩანაწერებს, რომლებსაც რეესტრი ინახავს.

| მოთხოვნა | დანიშნულება | წვდომა |
| --- | --- | --- |
| `FindSorafsProviderOwner` | ადგენს SoraFS პროვაიდერის მფლობელს. | ნებისმიერი ანგარიში |
| `FindSorafsPinManifest`, `FindSorafsPinManifests` | კითხულობს დამაგრების ერთ მანიფესტს ან მათ გვერდებად გასცემს. | ნებისმიერი ანგარიში |
| `FindSorafsOrderbookPolicy`, `FindSorafsOrderbookStatus` | კითხულობს საცავის ორდერების წიგნის პოლიტიკასა და მთვლელებს. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`, `FindSorafsOrderbookOrders` | კითხულობს შეკვეთებს. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | კითხულობს შეკვეთის გაუქმების ჩანაწერს. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`, `FindSorafsOrderbookTrades` | კითხულობს გარიგებებს. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`, `FindSorafsOrderbookReceipts` | კითხულობს ანგარიშსწორების ქვითრებს. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`, `FindSorafsOrderbookChannels` | კითხულობს ანგარიშსწორების არხებს. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | გვერდებად გასცემს ორდერების წიგნის მოვლენებს. | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | კითხულობს რეზერვისა და იჯარის საფასურის პოლიტიკას. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`, `FindSorafsReserveProviders` | კითხულობს პროვაიდერების სარეზერვო ანგარიშებს. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`, `FindSorafsReserveMovements` | კითხულობს რეზერვის მოძრაობებს. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`, `FindSorafsReserveAppeals` | კითხულობს რეზერვთან დაკავშირებულ საჩივრებს. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | გვერდებად გასცემს რეზერვის მოვლენებს. | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`, `FindSorafsRepairTasks` | კითხულობს აღდგენის ამოცანებს. | ნებისმიერი ანგარიში |
| `FindSorafsRepairStatus`, `FindSorafsRepairEvents` | კითხულობს აღდგენის მთვლელებსა და მოვლენებს. | ნებისმიერი ანგარიში |
| `FindSorafsProofOutcome`, `FindSorafsProofOutcomeEvents` | კითხულობს საცავის მტკიცებულებების შედეგებს. | ნებისმიერი ანგარიში |
| `FindSorafsPopIssuerPolicy`, `FindSorafsPopRegistryStatus` | კითხულობს PoP გამცემის პოლიტიკასა და რეგისტრის მთვლელებს. | ნებისმიერი ანგარიში |
| `FindSorafsPopCredentialCommitmentByDigest`, `FindSorafsPopCommitmentRootByVersion` | კითხულობს PoP მოწმობების კომიტმენტებს. | ნებისმიერი ანგარიში |
| `FindSorafsPopRevocationPublicationByVersion`, `FindSorafsPopRevocationByNonceCommitment` | კითხულობს PoP მოწმობების გაუქმებებს. | ნებისმიერი ანგარიში |
| `FindSorafsPopAuditDigestBySequence` | კითხულობს PoP აუდიტის ერთ ჩანაწერს. | ნებისმიერი ანგარიში |
| `FindSorafsCitizenBondBySerialCommitment`, `FindSorafsCitizenBondSnapshot` | კითხულობს მოქალაქის გირაოს კომიტმენტებს. | მთელი რეესტრი |
| `FindSorafsReputationJournalAuthorityPolicy` | კითხულობს რეპუტაციის ჩამწერის პოლიტიკას. | `CanManageSorafsReputationJournalPolicy`, `CanRecordSorafsReputationJournal` ან `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`, `FindSorafsReputationJournalEvents` | კითხულობს რეპუტაციის ჩანაწერებს. | ნებისმიერი ანგარიში |
| `FindSorafsModerationPolicy`, `FindSorafsModerationStatus` | კითხულობს მოდერაციის პოლიტიკასა და მთვლელებს. | ნებისმიერი ანგარიში |
| `FindSorafsModerationAppeal`, `FindSorafsModerationCase` | კითხულობს ერთ საჩივარს ან საქმეს. | ნებისმიერი ანგარიში |
| `FindSorafsModerationCommit`, `FindSorafsModerationReveal` | კითხულობს ნაფიცი მსაჯულის კომიტმენტს ან მის გახსნას. | ნებისმიერი ანგარიში |
| `FindSorafsModerationChallenge`, `FindSorafsModerationOutcome` | კითხულობს გაპროტესტებას ან შედეგს. | ნებისმიერი ანგარიში |
| `FindSorafsModerationNoShow`, `FindSorafsModerationEvents` | კითხულობს გამოუცხადებლობის ჯარიმებსა და მოვლენებს. | ნებისმიერი ანგარიში |
| `FindSorafsModerationJurorEligibility` | კითხულობს, აკმაყოფილებს თუ არა ნაფიცი მსაჯული მოთხოვნებს. | ნაფიცი მსაჯული ან `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | კითხულობს მოდერაციის სრულ სნეპშოტს. | `CanManageSorafsModeration` |

## ფილტრაცია და გვერდებად დაყოფა {#filtering-and-pagination}

ფილტრაციისთვის, დალაგებისთვის, ველების არჩევისთვის და ჩამონათვალის კურსორების მისადევნებლად გამოიყენეთ კოლექციების SDK-ის კონსტრუქტორები ან CLI-ის `list` ბრძანებები. ხელმოწერილი იტერირებადი მოთხოვნები მთლიან ელემენტებს აბრუნებს: მათ სელექტორს მონაცემების გარეშე ერთი განლაგება აქვს და არასოდეს აპროეცირებს. JSON-ის შედგენის კონვერტი უარყოფს უცნობ პარამეტრებს, მათ შორის `ids_projection`-ს, `lane_id`-სა და `dsid`-ს. შენახული კურსორი არსებობს მხოლოდ იმ Torii-ის პროცესში, რომელმაც პირველი მოთხოვნა მოემსახურა, ამიტომ ყოველი გაგრძელება იმავე ინსტანციას გაუგზავნეთ, სანამ კურსორი აღარ დარჩება; გადატვირთვის ან failover-ის შემდეგ მოთხოვნა თავიდან დაიწყეთ.

| პარამეტრი | აღწერა |
| --- | --- |
| `limit`, `offset` | სულ რამდენი სტრიქონი დაბრუნდეს და თავიდან რამდენი გამოიტოვოს. |
| `fetch_size` | რამდენი სტრიქონი დაბრუნდეს ერთ ჯგუფში. ნაგულისხმევი მნიშვნელობაა 100, მაქსიმალური — 10,000. |
| `sort_by_metadata_key`, `order` | სტრიქონების დალაგება მეტამონაცემების გასაღების მიხედვით, ზრდადობით ან კლებადობით. |

თუ სტრიქონები კიდევ დარჩა, პასუხი კურსორს შეიცავს. შემდეგი ჯგუფის წასაკითხად გაგზავნეთ კურსორი Torii-ს იმავე ენდპოინტზე, იმავე ანგარიშის ხელმოწერით.
