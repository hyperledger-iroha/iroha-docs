# Norito

Norito is Iroha's canonical serialization layer. It is the byte format used
when peers, SDKs, CLI tools, Torii, Kura, and generated artifacts need to agree
on exactly the same payload.

Use Norito when the data is part of consensus, signing, hashing, persistence,
or cross-SDK interoperability. Use JSON when an endpoint explicitly offers a
human-readable projection for operators, dashboards, or quick debugging.

This page explains how a Norito frame is built, how decoders check it, and
which helpers and options Iroha developers use. Application developers can
normally let an SDK produce and read these bytes.

## Where Norito Appears

| Surface                  | How Norito is used                                                                                                                       |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Transactions and queries | Signed transaction and query payloads submitted through Torii are encoded as Norito.                                                     |
| Genesis                  | `kagami genesis sign` produces a signed `.nrt` block that peers load at startup.                                                         |
| Torii typed responses    | Endpoints that support typed binary responses use `Accept: application/x-norito`.                                                        |
| SDKs                     | Rust, Python, JavaScript, Kotlin/Java, Swift, Android, and .NET clients use Norito builders or bindings instead of hand-assembled bytes. |
| Kura storage             | Blocks, their sidecar records, and recovery journals are stored as Norito data.                                                          |
| Manifests                | Nexus, data availability, SoraFS, streaming, and app-facing manifests use Norito when the manifest must be signed or hashed.             |
| Streaming                | Norito Streaming uses Norito manifests, segment headers, control frames, and conformance fixtures.                                       |

Norito is not a smart-contract language. It is the deterministic envelope and
codec that carries transactions, contract calls, manifests, and typed API
payloads.

## Payload Model

Every on-wire or on-disk Norito payload is framed by a header followed by the
encoded payload bytes. Headerless, or bare, payloads are reserved for internal
hashing, benchmarks, and helper APIs that immediately wrap the result in a
header before transport.

| Header field   | Size     | Purpose                                                                      |
| -------------- | -------: | ---------------------------------------------------------------------------- |
| Magic          | 4 bytes  | ASCII `NRT0`, used to reject non-Norito data early.                          |
| Major          | 1 byte   | Format major version. Current payloads use `0`.                              |
| Minor          | 1 byte   | Payload layout: `0x00` for the standard layout, `0x01` for the dense layout. |
| Schema hash    | 16 bytes | Type identity used by typed decoders to reject unexpected payloads.          |
| Compression    | 1 byte   | `0 = None`, `1 = Zstd`. Unknown values are rejected.                         |
| Payload length | 8 bytes  | Uncompressed payload length as little-endian `u64`.                          |
| CRC64          | 8 bytes  | CRC64-XZ checksum of the uncompressed payload, little-endian.                |
| Flags          | 1 byte   | Layout flags of the standard layout; always `0x00` in the dense layout.      |

<ByteLayout name="norito">

1. The first four bytes spell `NRT0`. Anything else is not Norito.
2. The major version is `0`.
3. The minor version selects the payload layout: `00` for the standard layout.
4. The schema hash names the type, so a decoder never reads the wrong one.
5. The compression byte is `00` for none or `01` for Zstd.
6. The payload length counts the bytes after decompression.
7. The CRC64 checksum detects damaged payload bytes.
8. The flags describe the layout of length prefixes.

</ByteLayout>

The header is 40 bytes. Decoders validate the magic, version, supported flag
mask, payload length, checksum, and schema hash before reconstructing the
typed value. An uncompressed frame in the standard layout can have zero bytes
between the header and the payload so that the payload starts at the alignment
its type needs. Decoders check the exact number of these bytes.

## Layout Flags

Norito stores layout choices in the final header byte. The default v1 helpers
emit `COMPACT_LEN` (`0x02`) for compact per-value length prefixes. Explicit
fixed-width length prefixes remain readable when callers encode with
`flags = 0x00`.

| Flag          | Hex    | Effect                                                         |
| ------------- | -----: | -------------------------------------------------------------- |
| `COMPACT_LEN` | `0x02` | Uses canonical unsigned varints for per-value length prefixes. |

Every other bit is reserved. Encoders never emit a reserved bit, and decoders
reject a header that contains one.

The flags are explicit. Decoders do not infer layout from payload shape or
heuristics. Unknown or invalid combinations are rejected so that all peers
interpret a payload the same way.

### Dense layout

The dense layout is a second, smaller payload layout. A frame selects it with
minor version `0x01` and flags `0x00`. It differs from the standard layout in
these ways:

- every length prefix and every sequence, map, and set count is a varint in its
  shortest form
- fixed byte arrays and byte sequences are stored as raw bytes, without a
  length for each byte
- an enum tag is a varint instead of a 4-byte integer
- the frame has no alignment padding

Encoders produce the standard layout unless the caller asks for the dense one,
and a frame in one layout never decodes as the other. The storage helper
`to_storage_bytes` writes dense frames. No ledger definition selects the dense
layout, so transactions, queries, and blocks use the standard one.

## Encoding Rules

Norito uses deterministic layouts for the common data shapes that appear in
the Iroha data model:

The rules below describe the standard layout.

- Strings are `[len][utf8-bytes]`; `len` follows `COMPACT_LEN` when enabled.
- When `COMPACT_LEN` is set, a per-value length uses a compact varint.
- When `COMPACT_LEN` is absent, a per-value length is an 8-byte little-endian
  `u64`.
- Sequence length headers are fixed 8-byte little-endian `u64` in v1.
- `Vec<u8>` is encoded as `[len_u64][raw-bytes]` instead of one length per byte.
- Other sequences store each element as `[len][payload]`.
- Structs store their fields in declaration order, each as `[len][payload]`.
  The binary form contains no field names, field count, or offset table.
- An enum is a 4-byte little-endian `u32` tag followed by the variant's fields.
- Maps encode entry counts with fixed `u64` and use deterministic key order.
  `HashMap` entries are sorted by key before encoding; `BTreeMap` uses its
  natural order.
- `BigInt` uses minimal little-endian two's-complement bytes with a `u32` byte
  length. The value is a signed 4,096-bit integer, so it needs at most 512
  bytes.
- `Numeric` is encoded as `(mantissa, scale)`, where the mantissa stores the
  integer value and scale stores the number of fractional digits.

These rules matter for signatures and hashes. Two SDKs that build the same
logical transaction must produce the same canonical bytes.

## Schema Hashes

Typed Norito payloads carry a 16-byte schema hash in the header. The hash is
the start of a SHA-256 digest of the type's declared protocol name, such as
`iroha.numeric.QuantityValueV1`. Rust types declare that name with
`#[derive(NoritoSchema)]` and `#[norito_schema(name = "...")]`, so moving or
renaming a Rust type does not change its frames.

Typed decoders reject schema mismatches. This protects clients from accidentally
decoding a valid Norito frame as the wrong type and is the usual failure mode
when an SDK fixture bundle drifts from the node data model.

## Compression and Acceleration

Norito supports explicit and adaptive compression without changing the logical
payload:

| Feature                   | Purpose                                                                                                                                 |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `to_bytes`                | Encode a header followed by an uncompressed payload.                                                                                    |
| `to_compressed_bytes`     | Encode with Zstd and record the compression tag in the header.                                                                          |
| `to_bytes_auto`           | Apply deterministic heuristics to decide whether compression is worthwhile.                                                             |
| CRC64 acceleration        | Uses portable CRC64-XZ everywhere, with CLMUL on x86_64 or PMULL on aarch64 when available.                                             |
| `to_storage_bytes`        | Encode one storage record in the dense layout and keep the smaller of the plain and Zstd forms.                                         |
| GPU CRC64 and compression | Optional helpers may accelerate large payloads, then fall back to CPU paths. CRC64 supports Metal and CUDA; compression supports Metal. |

Hardware acceleration never changes the decoded content. CRC and JSON
accelerators must match portable output bit-for-bit. Zstd frame bytes may
differ between CPU and GPU encoders, but the decoded payload and Norito header
metadata remain deterministic for validation.

## JSON Support

Norito includes a native JSON stack for endpoints and tooling that need JSON
without leaving the Norito type system.

| JSON feature                         | Use case                                                                      |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| `norito::json::{to_json, from_json}` | Deterministic typed JSON encode/decode.                                       |
| Pretty and writer helpers            | CLI output, fixtures, and streaming `std::io` integration.                    |
| DOM values                           | Programmatic manipulation through Norito's JSON value model.                  |
| Fast typed JSON                      | Structural-tape based decode/encode for hot response types.                   |
| Zero-copy reader                     | Token scanning that borrows strings from the input where possible.            |
| Stage-1 accelerators                 | Optional AVX2, NEON, Metal, or CUDA structural indexing with scalar fallback. |

Iroha code should prefer `norito::json` helpers for typed API payloads. Adding
plain `serde_json` to production paths risks diverging from the schema and
field-handling behavior expected by SDKs and Torii extractors.

## Derive Support

Rust data types generally use derive macros rather than manual codec code.
The derive layer can generate Norito binary codecs, schemas, and JSON helpers.

Common field attributes are:

| Attribute                                | Effect                                                                                             |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `#[norito(rename = "other")]`            | Uses a stable name in the schema and JSON. The binary form stores no field names.                  |
| `#[norito(skip)]`                        | The encoder omits the field. The decoder supplies its `Default` value.                             |
| `#[norito(default)]`                     | Uses `Default` when the field is absent from JSON. The field is still required in the binary form. |
| `#[norito(skip_serializing_if = "...")]` | Omits the field from JSON when the predicate matches.                                              |
| `#[norito(flatten)]`                     | Places the fields of a nested struct directly in the enclosing object.                             |
| `#[norito(with = "module")]`             | Delegates JSON encoding and decoding of the field to a helper module.                              |

Containers also accept `rename_all`, `deny_unknown_fields`, `tag`, `content`,
and `validate`, which names a function that checks a value after binary
decoding. The set is closed: an unknown attribute is a compile-time error.

Derives also expose encoded-length hints and exact-length calculations where
possible. Encoders use those hints to reserve buffers and avoid extra copies.

## Crate Feature Families

When building Iroha or SDK bindings from source, Norito features select which
helpers and accelerators are available:

| Feature family                | What it enables                                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `node-codec`                  | The default set: compression, columnar encoding, JSON readers and writers, and portable acceleration.                                 |
| `base-codec`                  | The minimum codec, with JSON support.                                                                                                 |
| `compression`                 | Zstd support for header-framed payloads.                                                                                              |
| `columnar`                    | Norito Column Blocks, adaptive row codecs, and borrowed views for scan-heavy paths; included in the default `node-codec` feature set. |
| `simd-accel`                  | CPU acceleration where available, with deterministic fallback.                                                                        |
| `json`                        | Native JSON parser, writer, DOM, typed derives, and fast paths.                                                                       |
| `json-std-io`                 | Reader and writer helpers layered on the JSON stack.                                                                                  |
| `parallel-stage1-rayon`       | JSON structural indexing on several threads.                                                                                          |
| `metal-stage1`, `cuda-stage1` | Optional GPU JSON structural-index backends.                                                                                          |
| `metal-crc64`, `cuda-crc64`   | Optional GPU CRC64 helpers for large payloads.                                                                                        |
| `gpu-compression`             | Optional Metal Zstd acceleration for large payloads.                                                                                  |
| `stage1-validate`             | Debug validation that compares accelerated JSON structural indexes against scalar output.                                             |

Feature availability can differ between SDKs and release profiles. The wire
format remains governed by the header and schema, not by local build flags. The
derive macros, compact lengths, and the panic checks around fallible decoders
are always available and need no feature.

## Torii and Norito RPC

Torii exposes JSON for many operator routes, but typed binary routes use
Norito. The media type for current typed Norito HTTP bodies is
`application/x-norito`.

Use these headers when an endpoint accepts or returns typed Norito:

```http
Content-Type: application/x-norito
Accept: application/x-norito
```

When an endpoint supports both representations, clients can send an explicit
preference list:

```http
Accept: application/x-norito, application/json
```

Decode failures are surfaced as typed Torii errors and counted by telemetry.
Common reasons include invalid magic, unsupported version, unsupported feature
flag, checksum mismatch, malformed UTF-8, invalid enum tag, and schema mismatch.

The `torii.transport.norito_rpc` settings control who may send Norito request
bodies. `stage = "ga"`, the default, admits every client; `"canary"` admits
only the tokens in `allowed_clients`; `"disabled"` refuses Norito bodies. Set
`require_mtls` when an ingress proxy must present a client certificate.
Operator dashboards should track request latency, failures, active connections,
response bytes, and `torii_norito_decode_failures_total` separately from JSON
traffic.

## Norito Streaming

Norito Streaming extends the same deterministic approach to media and realtime
transport surfaces. Its key pieces are:

| Streaming feature | Purpose |
| --- | --- |
| Manifests | Declare segment commitments, privacy routes, capabilities, codec profile, encryption suite, and content key metadata. |
| Segment headers | Bind segment number, duration, chunk count, timing, entropy mode, audio summary, and Merkle roots. |
| Chunk commitments | Let viewers and relays verify payload chunks against the manifest before serving or decoding. |
| Control frames | Carry manifest announcements, feedback, key updates, and capability negotiation. |
| HPKE key updates | Rotate transport secrets using the negotiated suite and monotonically increasing counters. |
| Capability negotiation | Intersects supported feature bits, datagram limits, feedback cadence, and privacy requirements. |
| FEC and feedback | Uses deterministic receiver reports and parity decisions for lossy realtime paths. |
| Conformance vectors | Cross-language fixtures prove SDKs decode the same manifests, segments, and entropy streams. |

Streaming-specific codecs and entropy profiles are separate from the core
Norito transaction/query format, but their manifests and control data still
use Norito so the evidence for routing, billing, and audits can be
reproduced.

## Operational Guidance

- Prefer SDK builders and generated bindings over hand-crafted Norito bytes.
- Treat schema mismatch as a version or fixture problem, not as a transient
  network failure.
- Archive `.nrt`, `.norito`, and manifest artifacts in the release or incident
  bundle that produced them.
- Use Norito as the source of truth for signed, hashed, or persisted data. Use
  JSON projections for dashboards and manual inspection.
- When adding a new typed Torii endpoint, document whether it accepts JSON,
  Norito, or both, and expose the supported content types in `/openapi.json`.
- Before enabling an accelerator, run parity tests against scalar output. If
  an accelerator fails, use the deterministic scalar fallback. Payload
  semantics must remain unchanged.

## Related Pages

- [Torii endpoints](/reference/torii-endpoints.md)
- [Genesis reference](/reference/genesis.md)
- [Data model schema](/reference/data-model-schema.md)
- [JavaScript / TypeScript SDK](/guide/tutorials/javascript.md)
- [Python SDK](/guide/tutorials/python.md)
- [Swift and iOS SDK](/guide/tutorials/swift.md)

## Upstream References

- [Norito format specification](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/norito.md)
- [Norito crate README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/norito/README.md)
