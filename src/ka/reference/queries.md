---
translation_locale: ka
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---
# კითხვები {#queries}

Iroha შეკითხვები ბლოკჩეინის რეესტრის მდგომარეობას უმოქმედებენ. მიმდინარე მონაცემთა მოდელი გამოყოფს ორ ფართო შეკითხვის ფორმას:

- ცალკეული მოთხოვნები, რომლებიც უბრუნებენ ერთ ობიექტს ან ერთ ღირებულებას
- **იტერირებადი მოთხოვნები**, რომლებიც მთლიანი ელემენტების პაკეტებს აბრუნებს

გამოიყენეთ SDK ტიპირებული კონსტრუქტორები ან CLI, იმის ნაცვლად, რომ შეკითხვის მონაცემების კონტეინერები ხელით შექმნათ. ქვემოთ მოცემული სახელები არის მიმდინარე შეკითხვების ტიპები, რომლებიც გამოქვეყნებულია `iroha_data_model::query`.

აპლიკაციის ჩამონათვალებისთვის გამოიყენეთ [Torii-ის კოლექციების მოთხოვნები](/ka/cookbook/query-ledger-state.md), რომლებიც უზრუნველყოფს ფილტრაციას, დალაგებას, არჩეულ ველებს, აგრეგატებს და კურსორით გვერდებად დაყოფას. ხელმოწერილი `POST /v1/query` უშვებს ერთეულოვან მოთხოვნებს და ათ იტერირებად საწყის მოთხოვნას. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` და `FindAssetEscrowsByAssetDefinitionV1` მოითხოვს ეფემერული კურსორის რეჟიმს, რომელიც პირველ პაკეტს გაგრძელების გარეშე აბრუნებს. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` და `FindAssetFiLinkV1` ასევე უშვებს შენახულ კურსორებს. ათივე მოითხოვს ყველაფრის შესატყვის პრედიკატს, შეზღუდულ დათვლას, ნულოვან წანაცვლებას და მეტამონაცემებით დალაგების არარსებობას. Torii ყველა სხვა იტერირებად ფორმას უარყოფს HTTP 400 `query_validation_failed`-ით და შეტყობინებით, რომელიც `signed_query_shape_not_admitted`-ით იწყება, ასახელებს მოთხოვნას და ჩამოთვლის კოლექციების ბოლო წერტილებს. ქვემოთ მოცემული კატალოგი ასევე მოიცავს ჯაჭვზე შესრულებისას გამოყენებულ მოთხოვნებს; მოთხოვნის აქ ყოფნა არ ნიშნავს, რომ ხელმოწერილი `/v1/query` მას უშვებს.

## შესრულების გარემო და კონფიგურაცია {#runtime-and-configuration}

|კითხვა |მიზანი |
| --- | --- |
|`FindAbiVersion` |დააბრუნეთ ABI ვერსია. |
|`FindExecutorDataModel` |დააბრუნეთ აღმასრულებელი მონაცემთა მოდელი აღწერა. |
|`FindParameters` |დაბრუნება ქსელში აღმასრულებელი კონფიგურაციის პარამეტრები. |

## ანგარიშები და ნებართვები {#accounts-and-permissions}

|კითხვა |მიზანი |
| --- | --- |
|`FindAccountById` |მოძებნეთ ერთი ანგარიში კანონიკური ანგარიშის ID-ით. |
|`FindAccountByAlias` |ალიასის მიხედვით შესაბამისი ანგარიშის პოვნა.|
|`FindAccounts` |აღწერეთ რეგისტრირებული ანგარიშები. |
|`FindAccountIds` |ჩამოთვალეთ რეგისტრირებული ანგარიშის ID. |
|`FindAccountsWithAsset` |ჩამოთვალეთ ანგარიშები, რომლებსაც აქვთ მოცემული აქტივების განსაზღვრა. |
|`FindAliasesByAccountId` |შეაწერეთ ანალოგიური ალიასები ანგარიშზე. |
|`FindAccountRecoveryPolicyByAlias` |ალიასისთვის აღდგენის პოლიტიკის პოვნა. |
|`FindAccountRecoveryRequestByAlias` |ალიასისთვის აღდგენის მოთხოვნის პოვნა. |
|`FindRoles` |როლების სია. |
|`FindRoleIds` |როლების იდენტიფიკაციის ჩამონათვალი.|
|`FindRolesByAccountId` |ანგარიშისათვის მინიჭებული როლების ჩამონათვალი |
|`FindPermissionsByAccountId` |ჩამოთვალეთ ანგარიშზე მინიჭებული ნებართვები. |

## დომენები და ქსელის კვანძები {#domains-and-peers}

|კითხვა |მიზანი |
| --- | --- |
|`FindDomainById` |მოძებნეთ ერთი დომენი `DomainId`. |
|`FindDomains` |რეგისტრირებული დომენების ჩამონათვალი. |
|`FindDomainsByAccountId` |ჩამოთვალეთ დომენები, რომლებიც ეკუთვნის ანგარიშს. |
|`FindDomainEndorsements` |დომენის დამტკიცების ჩანაწერები. |
|`FindDomainEndorsementPolicy` |დომენის დამტკიცების პოლიტიკის დაბრუნება. |
|`FindDomainCommittee` |დომენის კომიტეტის დაბრუნება. |
|`FindPeers` |დაასახელეთ საიმედო ქსელის კვანძები, რომლებიც ცნობილია ბლოკჩეინების რეესტრში. |

## აქტივები, NFTs და RWAs {#assets-nfts-and-rwas}

|კითხვა |მიზანი |
| --- | --- |
|`FindAssets` |დასახელება აქტივების სალანსები. |
|`FindAssetDefinitions` |განსაზღვრული აქტივების ჩამონათვალი. |
|`FindAssetsByAccountId` |ანგარიშზე არსებული აქტივების ჩამონათვალი. |
|`FindAssetById` |მოძებნეთ ერთი აქტივის ბალანსი `AssetId`. |
|`FindAssetDefinitionById` |მოძებნეთ ერთი აქტივის განსაზღვრა ID-ით. |
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | ჩამოთვალეთ აქტივის ერთი განსაზღვრების UID პოლიტიკები. სურვილისამებრ სია გაფილტრეთ UID-ის მიხედვით. მათი წაკითხვა მხოლოდ აქტივის განსაზღვრების მფლობელს შეუძლია. |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | აჩვენეთ აქტივის განსაზღვრების მფლობელს, მოქმედებს თუ არა ყველა მფლობელისთვის UID-ის სავალდებულო რეგისტრაცია. |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | შეამოწმეთ ფინანსური დაწესებულების უფლებამოსილება, მის მიერ გაუმჭვირვალე მითითებისთვის გაცემული დამოწმება და საფულის მიმდინარე კავშირი. |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | მოძებნეთ გადარიცხვის უცვლელი ქვითარი აქტივის განსაზღვრების, მისი კონკრეტული ეგზემპლარის, გამგზავნის საფულის, შესრულების გამოძახების ჰეშისა და გამოძახების ჩანაწერში ინდექსის მიხედვით. |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | აქტივის მოსალოდნელი ეგზემპლარისა და UID-ის მითითებით წაიკითხეთ ფინანსური დაწესებულების მიმდინარე კონტექსტი კონკრეტული კავშირის დამტკიცების ან გადარიცხვისთვის. |
|`FindNfts` |სია NFTs. |
|`FindNftsByAccountId` |სია NFTs, რომელიც ანგარიშის საკუთრებაშია. |
|`FindRwas` |ნუსხა დარეგისტრირებული რეალური სამყაროს აქტივების ნაკვეთები. |

## საფინანსო და მტკიცებულების დოკუმენტები {#escrow-and-proof-records}

ესქროს მოთხოვნები ამოწმებს [ადგილობრივი აქტივების ესქროს ISIs](/ka/blockchain/escrow.md)-ის მიერ შექმნილ ჩანაწერებს, მათ შორის მარკეტპლეისის ესქროებს, აქტივების ზოგად საკეტებსა და პირობით ესქროებს.

|კითხვა |მიზანი |
| --- | --- |
|`FindAssetEscrows` |დაწერთ აქტივების ესქროები. |
|`FindAssetEscrowById` |იპოვნეთ ერთი ქონების დაფარვა ID-ით.|
|`FindAssetEscrowsBySeller` |ჩამოთვალეთ აქტივების დაფარვა გამყიდველის მიხედვით. |
|`FindAssetEscrowsByBuyer` |მყიდველის მიერ დაფარული აქტივების ჩამონათვალი. |
|`FindAssetEscrowsByStatus` |ჩამოთვალეთ აქტივების აღრიცხვა სტატუსის მიხედვით. |
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | აქტივის ერთი ეგზემპლარისთვის წაიკითხეთ ესქროს ინიციალიზებული არე და მასში არსებული ყველა ჩანაწერი, მაშინაც კი, როცა ჩანაწერების რაოდენობა ნულია. |
|`FindProofRecordById` |ნაპაგეთ ერთი მტკიცებულების ჩანაწერი იდენტობის მიხედვით. |
|`FindProofRecords` |მტკიცებულებათა ჩანაწერების სია. |
|`FindProofRecordsByBackend` |ჩამოთვალეთ მტკიცებულების ჩანაწერები მტკიცებულებების უკანასკნელი |
|`FindProofRecordsByStatus` |ჩამოთვალეთ მტკიცებულებების ჩანაწერები სტატუსის მიხედვით. |

## SORA Nexus, მონაცემთა ხელმისაწვდომობა და პაკეტები {#nexus-data-availability-and-packages}

|კითხვა |მიზანი |
| --- | --- |
|`FindRepoAgreements` |ჩამოთვალეთ ჯაჭვში შენახული რეპო და უკუ-რეპო შეთანხმებები. |
|`FindTwitterBindingByHash` |გადაწყვიტეთ Twitter- ის ბინდირება კრიპტოგრაფიული ჰეშით. |
|`FindDaPinIntentByTicket` |ეძიეთ მონაცემთა ხელმისაწვდომობის პინი ბილეთის მიხედვით. |
|`FindDaPinIntentByManifest` |იპოვნეთ პინი განზრახვა ტექნიკური მანიფესტი მითითებით. |
|`FindDaPinIntentByAlias` |ნაპაგრაჟა ეა ჟვ ოპვკაგაქ.|
|`FindDaPinIntentByLaneEpochSequence` |მიმაგრების განზრახვის პოვნა არხის, ეპოქისა და მიმდევრობის მიხედვით. |
|`FindSorafsProviderOwner` |SoraFS მომწოდებლის მფლობელის განსაზღვრა. |
|`FindDataspaceNameOwnerById` |მონაცემთა სივრცის ალიასის აქტიური SNS მფლობელის დადგენა. |
|`FindMusubiExactPackageV1` |წაიკითხეთ ერთი ზუსტი ჩანაწერი და მისი ამჟამინდელი რევიზიები. |
|`FindMusubiExactReleaseV1` |წაკითხეთ ერთი ზუსტი გამოსვლის სურათი. |
|`FindMusubiProviderBundleAttestationV1` |წაიკითხეთ ერთ-ერთი პროვაიდერის არქივური ბუნდის ატესტაცია. |
|`FindMusubiResolverIndexV1` |საიტი საბოლოო მრეცხველის ინდექსი. |
|`FindMusubiVersionsV1` |გვერდი დასრულებული ვერსიები ერთი პაკეტი. |
|`FindMusubiMaintainersV1` |პაიჟმა მიიღო მენეჯერები და მოქმედ მოწვევები. |
|`FindMusubiArchiveLocationsV1` |გვერდი დაასრულა SoraFS ადგილმდებარეობა ერთი არქივის. |
|`FindMusubiArchiveRetentionV1` |გვერდის არქივის შენახვის ჩანაწერები. |
|`FindMusubiAliasV1` |წაიკითხეთ ამჟამინდელი მიზანი და რევიზია გლობალური ალიასის. |
|`FindMusubiAliasHistoryV1` |პაჟი გლობალური ალიასის შეუცვლელი მიზნის შეცვლა ისტორიის. |
|`FindMusubiOrderedPrefixV1` |გვერდის პაკეტები ერთი დალაგებული სტრუქტურული პრეფიქსით. |

## ტრიგერები, ხელშეკრულებები, ოპერაციები და ბლოკები {#triggers-contracts-transactions-and-blocks}

|კითხვა |მიზანი |
| --- | --- |
|`FindActiveTriggerIds` |სცენარზე აქტიური გამამოძრავებელი ID. |
|`FindTriggers` |სია მაშველებს. |
|`FindTriggerById` |ID-ით ერთი ტრიგერის პოვნა.|
|`FindContractManifestByArtifactId` |ჭკვიანი კონტრაქტის მანიფესტის პოვნა მისი მონაცემთა სივრცის არტეფაქტის ID-ით. |
|`FindTransactions` |განხორციელებული ოპერაციების ჩამონათვალი. |
|`FindBlocks` |ბლოკების ჩამონათვალი.|
|`FindBlockHeaders` |ბლოგის სათაურების ჩამონათვალი.|

## ფილტრირება და გვერდების გაფორმება {#filtering-and-pagination}

ფილტრაციისთვის, დალაგებისთვის, ველების არჩევისთვის და ჩამონათვალის კურსორების მისადევნებლად გამოიყენეთ კოლექციების SDK-ის კონსტრუქტორები ან CLI-ის `list` ბრძანებები. ხელმოწერილი იტერირებადი მოთხოვნები მთლიან ელემენტებს აბრუნებს: მათ სელექტორს მონაცემების გარეშე ერთი განლაგება აქვს და არასოდეს აპროეცირებს. JSON-ის შედგენის კონვერტი უარყოფს უცნობ პარამეტრებს, მათ შორის `ids_projection`-ს, `lane_id`-სა და `dsid`-ს. შენახული კურსორი არსებობს მხოლოდ იმ Torii-ის პროცესში, რომელმაც პირველი მოთხოვნა მოემსახურა, ამიტომ ყოველი გაგრძელება იმავე ინსტანციას გაუგზავნეთ, სანამ კურსორი აღარ დარჩება; გადატვირთვის ან failover-ის შემდეგ მოთხოვნა თავიდან დაიწყეთ.
