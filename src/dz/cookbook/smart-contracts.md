---
translation_locale: dz
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+human-reviewed+claude-opus-5-5+reviewed-supplemental-naming-link
---

# རིག་རྩལ་གན་རྒྱ་བཟོ་སྐྲུན་དང་བཀྲམ་སྤེལ་འབད་ནི {#build-and-deploy-a-smart-contract}

## གྲུབ་འབྲས {#outcome}

Kotodama གན་རྒྱ་ཆུང་ཀུ་ཅིག་བྲིས་ རང་གི་གློག་རིག་གུ་བརྟག་དཔྱད་འབད་ ས་གནས་ཡོངས་འབྲེལ་གུ་བཀྲམ་སྤེལ་འབད་དེ་འབོད། གན་རྒྱ་དེ་གིས་རྩིས་དེབ་ཀྱི་གནས་སྟངས་ནང་ཁམས་འདྲིའི་གྱངས་ཁ་རྐྱབ་ཨིན།

## སྔོན་དགོས {#prerequisites}

- ཀོ་མིཊི་ `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` གུའི་ Iroha འབྱུང་ཁུངས་ཀོཌི་གི་འདྲ་བཤུས་ཅིག་དང་ བཟོ་སྐྲུན་གཅིག་པ་ལས་ཐོན་མི་ `kagami`, `iroha3d` དང་ `iroha` ཁྱོད་ཀྱི་ `PATH` ནང་དགོ། [Iroha གཞི་བཙུགས་འབད་ནི](/dz/get-started/install-iroha.md) བལྟ།
- ཤོག་ལེབ་དེ་ར་ལས་ `koto` ཕྱོགས་སྒྲིག་པ།
- `jq`.

ཁྱོད་ལུ་དངུལ་བཙུགས་ཡོད་པའི་རྩིས་ཐོ་མི་དགོ། བཀྲམ་སྤེལ་འབདཝ་ད་ `kagami` གིས་དངུལ་བཙུགས་ཡོད་པའི་གསར་བཟོ་པའི་རྩིས་ཐོ་ཅན་གྱི་ས་གནས་ཡོངས་འབྲེལ་ཅིག་བཟོཝ་ཨིན།

ལག་ཆས་འདི་ཚུ་གིས་ལཱ་བགོ་སྟེ་འབདཝ་ཨིན།

| ལག་ཆས | ལག་ལེན |
| --- | --- |
| `koto` | Kotodama ཡིག་སྣོད་རེ་རེ་སྦེ་ཞིབ་དཔྱད་ བརྟག་དཔྱད་ རྩ་སྒྲིག་སྒྲིག་ནི་དང་ཕྱོགས་སྒྲིག་འབད་ནི |
| `kagami contract` | ས་གནས་ཡོངས་འབྲེལ་གུ་གན་རྒྱ་བཀྲམ་སྤེལ་འབད་ནི་དང་འབོད་ནི |
| `musubi` | གན་རྒྱ་ཐུམ་སྒྲིལ་སྦེ་འཛིན་སྐྱོང་འཐབ་སྟེ་ Taira ཡང་ན་ཡོངས་འབྲེལ་གཞན་གུ་བཀྲམ་སྤེལ་འབད་ནི |
| `iroha contract` | རང་གི་གློག་རིག་གུ་བཱའིཊི་ཀོཌི་གི་སྐྱོན་སེལ་ནི་དང་ཡོངས་འབྲེལ་ག་འདི་གུ་ཡང་གན་རྒྱ་ལྷག་ནི |

## རིམ་པ་ཚུ {#steps}

### 1. གན་རྒྱ་འབྲི་ནི {#_1-write-the-contract}

རང་གི་ Git ཀོཌི་མཛོད་ནང་སྣོད་ཐོ་ཅིག་བཟོ་སྟེ་ཡིག་སྣོད་འདི་ `contracts/hello.ko` སྦེ་ཉར་བཞག། འདི་ Iroha ཀོཌི་མཛོད་ནང་གི་ [`hello` དཔེ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko) ཨིན།

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| གཙོ་ཚིག | གོ་དོན |
| --- | --- |
| `seiyaku` | གན་རྒྱ་ཅིག |
| `state` | འབོད་ཐེངས་ཚུ་གི་བར་ན་རྩིས་དེབ་ཀྱིས་ཉར་བཞག་མི་གནས་གོང་ |
| `hajimari` | འགོ་ཐོག་གནས་སྟངས་བཀོད་མི་ལས་འགན་ ཐེངས་གཅིག་གཡོག་བཀོལཝ་ཨིན |
| `kotoage fn` | ཚོང་འབྲེལ་གྱིས་འབོད་མི་མི་མང་ལས་འགན་ གནས་སྟངས་བསྒྱུར་ཚུགས |
| `view fn` | གནས་སྟངས་ལྷག་ནི་རྐྱངམ་ཅིག་གི་མི་མང་ལས་འགན་ ཚོང་འབྲེལ་མི་དགོ |
| `authorize(anyone)` | ལས་འགན་ག་གིས་འབོད་ཆོག་ག་ མི་མང་ལས་འགན་རེ་རེ་གིས་འདི་བཀོད་དགོ |

Kotodama དེ་ Iroha Virtual Machine (IVM) གི་བཱའིཊི་ཀོཌི་ལུ་ཕྱོགས་སྒྲིག་འབདཝ་ཨིན། འདི་ WASM ཡང་ན་ EVM གྱི་འབྱུང་ཁུངས་སྐད་ཡིག་མེན།

### 2. བརྟག་དཔྱད་འབད་ནི {#_2-test-it}

བརྟག་དཔྱད་ཚུ་གན་རྒྱའི་མིང་བཀོད་མི་སྡེ་ཕྲན་ལོགས་སུ་ཅིག་ནང་ཡོད། ཡིག་སྣོད་འདི་ `tests/hello.test.ko` སྦེ་ཉར་བཞག།

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

གན་རྒྱ་ཞིབ་དཔྱད་འབད་དེ་བརྟག་དཔྱད་གཡོག་བཀོལ། བརྟག་དཔྱད་ཀྱིས་ཕྱོགས་སྒྲིག་འབད་མི་གན་རྒྱ་དེ་ཡོངས་འབྲེལ་མེད་པར་ས་གནས་ IVM ནང་གཡོག་བཀོལཝ་ཨིན།

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. བཱའིཊི་ཀོཌི་ཕྱོགས་སྒྲིག་འབད་དེ་ཞིབ་ལྟ་འབད་ནི {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` གིས་ཁྱོད་ཀྱི་ཚབ་ལུ་ཕྱོགས་སྒྲིག་འབདཝ་ཨིན། གྲུབ་ཆས་ངོ་མ་བསྐྱར་ཞིབ་འབད་ནི་ཡང་ན་སྐྱོན་སེལ་ཆས་ནང་འཛུལ་ས་གཅིག་གཡོག་བཀོལ་ནི་ཨིན་པ་ཅིན་ ཡིག་སྣོད་རང་གིས་བཟོ་སྐྲུན་འབད།

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

`.to` ཡིག་སྣོད་དེ་བཱའིཊི་ཀོཌི་ཨིན། ཁ་གསལ་ཡིག་སྣོད་ནང་འཛུལ་ས་ཚུ་དང་ དེ་ཚུ་གི་ནང་འཇུག་གནས་གོང་ དེ་ལས་ག་གིས་འབོད་ཆོག་ག་ཐོ་བཀོད་ཡོད། ཤུལ་ལས་ཡིག་སྣོད་གཉིས་ཆ་ར་ད་རུང་འབྱུང་ཁུངས་ཀོཌི་དང་མཐུནམ་ངེས་གཏན་བཟོ་ནི་ལུ་ `--verify` དང་གཅིག་ཁར་བརྡ་བཀོད་ལོག་གཡོག་བཀོལ། འདི་གིས་ག་ནི་ཡང་མི་འབྲི།

### 4. ས་གནས་ཡོངས་འབྲེལ་གུ་བཀྲམ་སྤེལ་འབད་ནི {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` གིས་འབྱུང་ཁུངས་ཀོཌི་ཕྱོགས་སྒྲིག་འབད་ བཱའིཊི་ཀོཌི་ཡར་བསྐྱལ་ ཁ་གསལ་ཡིག་སྣོད་ཐོ་བཀོད་འབད་དེ་གན་རྒྱའི་དཔེ་གཟུགས་བཟོཝ་ཨིན། དེ་གིས་ཁྱོད་ཀྱི་གློག་རིག་གུ་ཚོང་འབྲེལ་རེ་རེ་ལུ་མིང་རྟགས་བཀོད་དེ་ Applied མ་འགྱོ་ཚུན་བསྒུགཔ་ཨིན། གན་རྒྱ་ལུ་མིང་གཞན་ `Hello::universal` ཐོབ་ཨིན། འདི་ `universal` གནད་སྡུད་ས་ཁོངས་ནང་གི་དེ་གི་མིང་ཨིན།

བཀྲམ་སྤེལ་ཕྱེད་ཀར་བཀག་སོང་པ་ཅིན་ `kagami contract saved` གིས་དེ་གི་ཉིན་ཐོ་སྟོནམ་ཨིན། མིང་རྟགས་ཅན་གྱི་ཚོང་འབྲེལ་དེ་ཚུ་རང་གིས་འཕྲོ་མཐུད་ནི་ལུ་ `kagami contract deploy --resume <JOURNAL>` གཡོག་བཀོལ།

### 5. འགོ་ཐོག་གནས་སྟངས་བཀོད་དེ་འབོད་ནི {#_5-initialize-and-call-it}

བཀྲམ་སྤེལ་འབདཝ་ད་ `hajimari` གཡོག་མི་བཀོལ། ཁྱོད་ཀྱིས་དེ་གཡོག་མ་བཀོལ་ཚུན་གན་རྒྱ་གིས་འབོད་ནི་གཞན་ག་ར་ངོས་ལེན་མི་འབད།

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

འབོད་ཐེངས་རེ་འཐུས་སྤྲོད་མི་ཚོང་འབྲེལ་རེ་ཨིན། `--max-fee` གིས་ཁྱོད་ཀྱིས་སྤྲོད་ནི་ལུ་ཁས་ལེན་འབད་མི་ཚད་མཐོ་ཤོས་བཀོདཔ་ཨིན། སྔོན་སྒྲིག་དེ་ཡོངས་འབྲེལ་གྱི་འཐུས་སྤྲོད་ནིའི་རྒྱུ་དངོས་ཆ་ཕྲན་ 1000 ཨིན། `--readback` གིས་གན་རྒྱ་འབོད་མི་དེ་ Applied འགྱོ་ཞིནམ་ལས་ལྷག་ནིའི་ལས་འགན་གཡོག་བཀོལ་ཏེ་གྲུབ་འབྲས་བཏོནམ་ཨིན།

ནང་འཇུག་གནས་གོང་ཚུ་ JSON དངོས་པོ་གཅིག་སྦེ་སྤྲོད། `int` གནས་གོང་ཚུ་བཅུ་ཚག་ཡིག་རྒྱུན་སྦེ་བྲིས། དཔེར་ན་ `--args '{"step":"2"}'` ཨིན།

### 6. Taira གུ་བཀྲམ་སྤེལ་འབད་ནི {#_6-deploy-to-taira}

`kagami` གིས་ཁྱོད་རང་གི་ཡོངས་འབྲེལ་ཚུ་འཛིན་སྐྱོང་འཐབ་ཨིན། Taira ལུ་གན་རྒྱ་དེ་ Musubi ཐུམ་སྒྲིལ་ཅིག་ནང་བཙུགས། དེ་གིས་གན་རྒྱ་དེ་དངུལ་ཁུག་ཅིག་དང་ཁྱོད་ལུ་དབང་མི་མངའ་ཁོངས་ནང་གི་གན་རྒྱའི་མིང་གཞན་ཅིག་ལུ་སྦྲེལཝ་ཨིན།

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

དངུལ་བཙུགས་ཡོད་པའི་རྩིས་ཐོ་སྤྱིར་བཏང་ཅིག་གིས་བཀྲམ་སྤེལ་འབད་ཚུགས། བཀོལ་སྤྱོད་པ་ལས་གནང་བ་ཞུ་མི་དགོ། མངའ་ཁོངས་ལུ་ལོ་བསྟར་གླ་ཆ་གནསཔ་ལས་སྔོན་རྩིས་ལྷག། འབོད་ནི་དང་ལྷག་ནི་ རིམ་པ་ཡར་སེང་གི་དོན་ལུ་ [Musubi ཐུམ་སྒྲིལ་ཚུ](/dz/guide/tutorials/musubi.md) བལྟ།

## བདེན་དཔྱད་འབད་ནི {#verify}

ཚོང་འབྲེལ་མེད་པར་གྱངས་ཁ་རྐྱབ་མི་ལྷག།

```bash
kagami contract view Hello::universal --entrypoint count
```

ཁམས་འདྲི་ཐེངས་གཅིག་གི་ཤུལ་ལས་གྲུབ་འབྲས་ `"1"` ཨིན། དེ་ལས་ཡོངས་འབྲེལ་དང་ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་ག་ཅི་དང་ཡང་ལཱ་འབད་བཏུབ་མི་ `iroha` CLI ཐོག་ལས་གན་རྒྱ་དེ་ར་ལྷག།

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

མིང་གཞན་ལས་འཚོལ་ཐོབ་མི་ཁ་བྱང་དེ་ `build/deployment.json` ནང་གི་ཁ་བྱང་འོང་དགོ། `kagami localnet down` གིས་ཡོངས་འབྲེལ་བཀག། དེ་གིས་རྩིས་དེབ་ཉར་བཞགཔ་ཨིན།

## དཀའ་ངལ་སེལ་ནི {#troubleshooting}

- `koto` གིས་ཕྱོགས་སྒྲིག་པའི་འཛོལ་བ་རེ་དང་གཅིག་ཁར་ཀོཌི་རེ་སྟོནམ་ཨིན། `koto explain <CODE>` གིས་དེ་གི་གོ་དོན་དང་འཛོལ་བ་སེལ་ཐངས་སྟོནམ་ཨིན།
- འགོ་ཐོག་གནས་སྟངས་མ་བཀོད་པའི་ཧེ་མ་འབོད་མི་ངོས་ལེན་མ་འབད་མི་དེ་ `hajimari` གཡོག་མ་བཀོལ་བར་ཡོདཔ་ཨིན། བཀྲམ་སྤེལ་ཕྱིར་འདོན་ནང་བརྡ་བཀོད་ཏག་ཏག་བཏོནམ་ཨིན།
- འཛུལ་ས་ནང་ `authorize(Increment)` བཟུམ་གྱི་གནང་བ་ཅིག་དགོཔ་སྦེ་བཀོད་ཡོད་པ་ཅིན་ གནང་བ་མེད་མི་ལུ་འབོད་མི་བཅུག། གན་རྒྱའི་ཇོ་བདག་གིས་ `CanUseContractPermission` ཐོག་ལས་གནང་བ་སྤྲོདཔ་ཨིན། [རིག་རྩལ་གན་རྒྱ་ཚུ](/dz/blockchain/smart-contracts.md) བལྟ།
- རྒྱུ་དངོས་སྤོ་སོར་འབད་མི་ཡང་ན་རྩིས་དེབ་ཀྱི་དངོས་པོ་གཞན་བསྒྱུར་མི་གན་རྒྱ་གིས་རང་གི་རྩིས་ཐོ་སྦེ་ལཱ་འབདཝ་ཨིན། དགོ་པའི་གནང་བ་དང་ལྷག་ལུས་ཚུ་འབོད་མི་ལུ་མེན་པར་རྩིས་ཐོ་དེ་ལུ་སྤྲོད།
- `kagami` དང་ `iroha3d` གཉིས་བཟོ་སྐྲུན་གཅིག་པ་ལས་འོང་དགོ། ལོག་བཟོ་སྐྲུན་འབད་ཞིནམ་ལས་ `localnet up` གིས་གསོག་འཇོག་འབད་མི་རྩིས་དེབ་ངོས་ལེན་མ་འབད་བ་ཅིན་ `kagami localnet reset local` གཡོག་བཀོལ།
- `deployment authority lacks CanManageAccountAlias` ཡང་ན་ ལག་བསྟར་པ་ (executor) གི་ `authority is not permitted to manage contract alias` ཟེར་མི་འདི་གིས་ རྩིས་ཐོ་དེ་གིས་ མིང་གཞན་དེ་ མཐུད་མི་ཆོག་ཟེར་ སྟོནམ་ཨིན། ཁྱོད་ཀྱིས་ བདག་དབང་འཛིན་མི་ མངའ་ཁོངས་ཅིག་ནང་གི་ མིང་གཞན་ཅིག་ ལག་ལེན་འཐབ། ཡང་ན་ མིང་གཞན་གྱི་ ཆོག་ཐམ་གནང་བ་ངེས་བདེན་ ཡང་ན་ དེ་གི་མངའ་ཁོངས་ ཡང་ན་ གནད་སྡུད་ས་སྟོང་གི་ ཆོག་ཐམ་གནང་བ་འདི་ ཁྱབ་ཚད་དེ་གི་ཇོ་བདག་ལས་ ལེན། ས་གནས་དྲ་རྒྱ་གུ་ དེ་ འགོ་ཐོག་སྡེབ་ཚན་ནང་ གནང་།
- གསལ་བཀོད་ཡིག་ཆ་ ཡང་ན་ ABI མ་མཐུན་པ་ཅིག་གིས་ བཱའིཊི་ཀོཌ་དང་ གསལ་བཀོད་ཡིག་ཆ་ དེ་ལས་ མཐུད་མཚམས་ཀྱི་ ལག་བསྟར་མཉེན་ཆས་ཚུ་གིས་ བཟོ་བསྐྲུན་ཐོན་དངོས་ གཅིག་པ་ འགྲེལ་བཤད་མི་འབདཝ་སྦེ་ སྟོནམ་ཨིན། གཏན་སྦྱར་ཡོད་པའི་ Git commit ནང་ ལོག་བཟོ་བསྐྲུན་འབད་ཞིནམ་ལས་ `--verify` དང་གཅིག་ཁར་ བཟོ་བསྐྲུན་འདི་ ལོག་གཡོག་བཀོལ།
- ཡོངས་འབྲེལ་གྱིས་མིང་གི་ས་ཁོངས་ཅིག་སྲུང་སྐྱོབ་འབད་ཚུགས། དེ་ཁར་གན་རྒྱ་ཚུ་ཆ་འཇོག་གྲུབ་མི་གཞུང་སྐྱོང་གི་གྲོས་འཆར་ཐོག་ལས་བཀྲམ་སྤེལ་འབདཝ་དང་ ཐད་ཀར་བཀྲམ་སྤེལ་ངོས་ལེན་མི་འབད།

## འབྱུང་ཁུངས་དང་འབྲེལ་ཡོད་ཡིག་ཆ་ཚུ {#source-and-related-docs}

- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་གན་རྒྱའི་དཔེ་ཚུ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ Kotodama ལག་ཆས་ཀྱི་ཚོགས་ཀྱི་བརྡ་བཀོད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ Kagami ལམ་སྟོན](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་གན་རྒྱ་བཀྲམ་སྤེལ་གྱི་ཁྱད་ཚད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་གན་རྒྱའི་མཉམ་སྦྲེལ་བརྟག་དཔྱད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [རིག་རྩལ་གན་རྒྱ་ཚུ](/dz/blockchain/smart-contracts.md)
- [CLI གཞི་བསྟུན](/dz/get-started/operate-iroha-via-cli.md)
