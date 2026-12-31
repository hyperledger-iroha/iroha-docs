---
translation_locale: ka
translation_source: /guide/tutorials/randomness.md
translation_source_hash: 056f36e3ff888d9d6d5547e560d76421d109e6b1c42ea29f0bb070c073363183
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# დეტერმინიზმი და შემთხვევითობა Kotodama-ში {#determinism-and-randomness-in-kotodama}

ყოველმა ვალიდატორმა ერთი და იგივე შედეგი უნდა გამოითვალოს ტრანზაქციიდან და დადასტურებული მდგომარეობიდან. ხელშეკრულებას არ შეუძლია კონსენსუსის შეყვანად გამოიყენოს ლოკალური საათი, ოპერაციული სისტემის შემთხვევითი რიცხვების გენერატორი, ქსელის პასუხი ან აპარატურაზე დამოკიდებული შედეგი.

`context::block_height()` აბრუნებს აგებული ბლოკის სიმაღლეს. `context::transaction_time_ms()` აბრუნებს ხელმოწერილი ტრანზაქციის შექმნის დროს, რომელსაც ხელმომწერი კვანძის დაშვების ტოლერანტობის ფარგლებში ირჩევს; ტრიგერის გამოძახება ამის ნაცვლად ბლოკის სათაურის შექმნის დროს იღებს. ვადებისთვის, რომლებზეც ხელმომწერმა გავლენა არ უნდა მოახდინოს, გამოიყენეთ ბლოკის სიმაღლეები. ორივე მნიშვნელობა პროგნოზირებადია და ფარულ შემთხვევითობას არ იძლევა.

## ეპოქის ზუსტი თესლები (seed) {#exact-epoch-seeds}

`crypto::vrf::epoch_seed(epoch: int) -> Option<bytes>` კითხულობს დადასტურებულ თესლს ზუსტად ამ არაუარყოფითი ეპოქისთვის. არსებულ თესლს ზუსტად 32 ბაიტი აქვს. კომპილატორი დიაპაზონს გარეთ მყოფ ეპოქის ლიტერალებს უარყოფს. შესრულების დროს `0..=18446744073709551615`-ის გარეთ მყოფი ეპოქა trap-ს იწვევს; ეპოქა დადასტურებული თესლის გარეშე აბრუნებს `Option::none`-ს. უახლეს თესლზე იმპლიციტური დაბრუნება არ არსებობს. `koto test`-ში `vrf_epoch_seed(epoch, seed)` სატესტო მონაცემების მოქმედება ერთ ზუსტ ეპოქას თესლს ანიჭებს; ეპოქები სატესტო თესლის გარეშე იკითხება როგორც `Option::none`.

გამოქვეყნებული თესლი საჯაროა. მისი ჰეშირება სხვა დეტერმინისტულ საჯარო მნიშვნელობას იძლევა. პროტოკოლმა, რომელიც მომავალ თესლს იყენებს, თავისი მონაწილეები და შეყვანები ამ თესლის ცნობილ გახდომამდე უნდა დააფიქსიროს (commit) და განსაზღვროს, რა მოხდება, თუ გამოქვეყნება დაგვიანდება.

## დაფიქსირება (commit) გამჟღავნებამდე {#commit-before-reveal}

ვალდებულება (commitment) არჩევანს მალავს, სანამ მისი `nonce` არ გამჟღავნდება. კლიენტზე დააგენერირეთ არაპროგნოზირებადი `nonce`, commitment-ის ფაზაში ის გაუმჟღავნებლად შეინახეთ და დაჰეშეთ ტიპიზებული ჩანაწერი, რომელიც `choice`-ს მის `player`-სა და `contract`-თან აკავშირებს.

`codec::encode` აბრუნებს კანონიკურ Norito `EntrypointReturnRecordV1`-ს, რომელიც შეიცავს ზუსტი საჯარო მნიშვნელობის სქემის ჰეშს და კოდირებული მნიშვნელობის ატომებს. სქემის ჰეში მოიცავს ნომინალური ტიპის იდენტობას, ველების რიგს და ჩადგმული მნიშვნელობების ტიპებს. ეს თავიდან აცილებს სტრიქონების ორაზროვან შეერთებას და ანგარიშის იდენტიფიკატორებს კანონიკურ ბაიტურ წარმოდგენას ანიჭებს.

ეს მაგალითი ერთ ფიქსირებულ რაუნდს ხსნის. ის თითო მოთამაშისგან ერთ commitment-ს იღებს, commitment-ებს გამჟღავნებების დაწყებამდე ხურავს, მთლიან წინასახეს (preimage) ამოწმებს და commitment-ს მისი წარმატებული გამჟღავნების შემდეგ შლის. ის გამჟღავნებულ არჩევანს გამოსცემს; ის არ ანაწილებს პრიზებს და არჩევით გამჟღავნებას მიუკერძოებელ შემთხვევითობად არ აქცევს.

```kotodama file=commit_reveal.ko
seiyaku CommitReveal {
    error enum CommitmentError {
        InvalidWindow = 1,
        CommitClosed = 2,
        RevealClosed = 3,
        InvalidDigest = 4,
        Duplicate = 5,
        Missing = 6,
        InvalidNonce = 7,
        Mismatch = 8,
    }

    struct Commitment {
        string domain,
        bytes contract,
        AccountId player,
        int choice,
        bytes nonce,
    }

    event Revealed {
        AccountId player,
        int choice,
    }

    state int commit_deadline;
    state int reveal_deadline;
    state StateMap<AccountId, bytes> Commitments;

    hajimari(int commit_until, int reveal_until) {
        require(context::block_height() < commit_until, CommitmentError::InvalidWindow);
        require(commit_until < reveal_until, CommitmentError::InvalidWindow);
        commit_deadline = commit_until;
        reveal_deadline = reveal_until;
    }

    fn commitment_digest(bytes contract, AccountId player, int choice, bytes nonce) -> bytes {
        require(bytes::len(value: nonce) >= 32, CommitmentError::InvalidNonce);
        require(bytes::len(value: nonce) <= 256, CommitmentError::InvalidNonce);
        return crypto::blake2b256(
            value: codec::encode(
                value: Commitment {
                    domain: "KotodamaCommitRevealV1",
                    contract: contract,
                    player: player,
                    choice: choice,
                    nonce: nonce,
                },
            ),
        );
    }

    view fn address() authorize(anyone) -> bytes {
        return context::seiyaku_address();
    }

    view fn digest_for(
        bytes contract,
        AccountId player,
        int choice,
        bytes nonce,
    ) authorize(anyone) -> bytes {
        return commitment_digest(contract: contract, player: player, choice: choice, nonce: nonce);
    }

    kotoage fn commit(bytes digest) authorize(anyone) {
        require(context::block_height() <= commit_deadline, CommitmentError::CommitClosed);
        require(bytes::len(value: digest) == 32, CommitmentError::InvalidDigest);
        let player = context::authority();
        require(!Commitments.contains(key: player), CommitmentError::Duplicate);
        Commitments[player] = digest;
    }

    kotoage fn reveal(int choice, bytes nonce) authorize(anyone) {
        require(context::block_height() > commit_deadline, CommitmentError::RevealClosed);
        require(context::block_height() <= reveal_deadline, CommitmentError::RevealClosed);
        let player = context::authority();
        let expected = Commitments.get(key: player).expect(CommitmentError::Missing);
        let actual = commitment_digest(
            contract: context::seiyaku_address(),
            player: player,
            choice: choice,
            nonce: nonce,
        );
        require(actual == expected, CommitmentError::Mismatch);
        let _ = Commitments.remove(key: player);
        emit Revealed {
            player: player,
            choice: choice,
        };
    }
}
```

commitment-ის მოსამზადებლად `digest_for` ლოკალურად გაუშვით შესაბამისი არტეფაქტით. განზრახული განთავსებული მისამართი გადაეცით როგორც `contract` ბაიტების არგუმენტი: მისი კანონიკური 60-ბაიტიანი `irohac1…` ტექსტი UTF-8-ად კოდირებული, და არა Norito-ს გარსი ან ხელშეკრულების კოდის ჰეში. `address` ხედი (view) ამ საჯარო ბაიტებს აბრუნებს და ფარულ შეყვანას არ იღებს. სუფთა `digest_for` ხედი ლოკალური გამოძახების კონტექსტს არ კითხულობს, ამიტომ ქსელგარეშე VM-ს შეუძლია ზუსტად ის დაიჯესტი მოამზადოს, რომელსაც განზრახული ინსტანცია ამოწმებს. ინსტანციის სხვა მისამართი ან სხვა მოთამაშე სხვა commitment-ს იძლევა. **გამჟღავნების ფაზამდე `nonce` დისტანციურ view ბოლო წერტილზე არ გაგზავნოთ.** საბოლოო გამჟღავნების ტრანზაქციაში `nonce` შემუშავებით საჯაროა. კლიენტმა, რომელიც მნიშვნელობას თავად აკოდირებს, უნდა გამოიყენოს ზუსტი არტეფაქტის `Commitment` სქემა და Norito-ს მნიშვნელობის ჩანაწერის (value-record) კანონიკური ფორმატი.

ტესტი იყენებს მხოლოდ დეტერმინისტულ სატესტო მონაცემების ბაიტებს. საწარმოო `nonce` მნიშვნელობები დააგენერირეთ კლიენტის კრიპტოგრაფიულად უსაფრთხო შემთხვევითი რიცხვების გენერატორით.

```kotodama file=commit_reveal.test.ko test
module CommitRevealTests {
    koto_test { target: "commit_reveal.ko" }

    fixture players {
        actor("alice");
        actor("bob");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "players")]
    fn commitment_binds_the_player_and_closes_after_reveal() {
        test::invoke_kotoage_as(
            actor: "alice",
            kotoage: "hajimari",
            arguments: {
                commit_until: 10,
                reveal_until: 20,
            },
        );
        let nonce = b"0123456789abcdef0123456789abcdef";
        let player = test::actor_account(actor: "alice");
        let target = test::invoke_kotoage(kotoage: "address", arguments: {});
        let digest = test::invoke_kotoage(
            kotoage: "digest_for",
            arguments: {
                contract: target,
                player: player,
                choice: 7,
                nonce: nonce,
            },
        );
        let other_a = test::invoke_kotoage(
            kotoage: "digest_for",
            arguments: {
                contract: b"irohac1qyqqqqqqqqqqqq8y2pcrtkxvkrn5nt74kjjkjcst6kc56qcqa2dqp",
                player: player,
                choice: 7,
                nonce: nonce,
            },
        );
        let other_b = test::invoke_kotoage(
            kotoage: "digest_for",
            arguments: {
                contract: b"irohac1qyqqqqqqqqqqqqpze5aq5vfxha4qlvu4q80e0ff4yesw50c37z96q",
                player: player,
                choice: 7,
                nonce: nonce,
            },
        );
        test::assert(other_a != other_b);
        test::invoke_kotoage_as(actor: "alice", kotoage: "commit", arguments: { digest: digest });
        test::expect_reject_as(
            actor: "alice",
            kotoage: "commit",
            arguments: { digest: digest },
            expected: CommitmentError::Duplicate,
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
            expected: CommitmentError::RevealClosed,
        );
        test::invoke_kotoage_as(actor: "bob", kotoage: "commit", arguments: { digest: digest });
        test::set_block_height(height: 11);
        test::expect_reject_as(
            actor: "bob",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
            expected: CommitmentError::Mismatch,
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 8,
                nonce: nonce,
            },
            expected: CommitmentError::Mismatch,
        );
        test::invoke_kotoage_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: nonce,
            },
            expected: CommitmentError::Missing,
        );
    }

    #[test(fixture = "players")]
    fn deadlines_and_nonce_bounds_are_enforced() {
        test::expect_reject_as(
            actor: "alice",
            kotoage: "hajimari",
            arguments: {
                commit_until: 0,
                reveal_until: 20,
            },
            expected: CommitmentError::InvalidWindow,
        );
        test::invoke_kotoage_as(
            actor: "alice",
            kotoage: "hajimari",
            arguments: {
                commit_until: 10,
                reveal_until: 20,
            },
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "commit",
            arguments: { digest: b"short" },
            expected: CommitmentError::InvalidDigest,
        );
        let player = test::actor_account(actor: "alice");
        let target = test::invoke_kotoage(kotoage: "address", arguments: {});
        test::expect_reject_as(
            actor: "alice",
            kotoage: "digest_for",
            arguments: {
                contract: target,
                player: player,
                choice: 7,
                nonce: b"short",
            },
            expected: CommitmentError::InvalidNonce,
        );
        test::set_block_height(height: 21);
        test::expect_reject_as(
            actor: "alice",
            kotoage: "commit",
            arguments: { digest: b"0123456789abcdef0123456789abcdef" },
            expected: CommitmentError::CommitClosed,
        );
        test::expect_reject_as(
            actor: "alice",
            kotoage: "reveal",
            arguments: {
                choice: 7,
                nonce: b"0123456789abcdef0123456789abcdef",
            },
            expected: CommitmentError::RevealClosed,
        );
    }
}
```

მონაწილეებს შეუძლიათ სხვა არჩევანის ნახვის შემდეგ თავიანთი გამჟღავნებები შეაკავონ. აპლიკაციებს, რომლებიც გამჟღავნებებს აერთიანებს, სჭირდება ცხადი ვადა, გამოუმჟღავნებლობის წესი და ნებისმიერი ეკონომიკური ჯარიმა, რასაც მათი პროტოკოლი მოითხოვს. მხოლოდ Commit–reveal ამ სტიმულის პრობლემას ვერ წყვეტს.

ენისა და ტესტების საბაზისო სინტაქსისთვის იხილეთ [Kotodama-ს ტური](./kotodama.md). იგივე ხელშეკრულება და ტესტი ფიქსირებულ კომიტში აღრიცხულია როგორც [`20_commit_reveal.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.ko) და [`20_commit_reveal.test.ko`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/20_commit_reveal.test.ko).
