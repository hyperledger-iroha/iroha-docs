import type { CrestName } from './crests'
import type { GraphicLabel } from './labels'

export type Tone = 'hi' | 'ai' | 'yama' | 'wakatake' | 'fuji' | 'sumi'

export interface SceneNode {
  id: string
  /** One-based position; halves are allowed. Narrow screens swap columns and rows. */
  column: number
  row: number
  crest: CrestName
  tone?: Tone
  /** A product or protocol name that stays the same in every language. */
  name?: string
  /** A common word that needs a translation. */
  label?: GraphicLabel
}

export interface SceneMove {
  from: string
  to: string
  tone?: Tone
}

export interface SceneStep {
  moves?: SceneMove[]
  /** Nodes that work during this step without sending anything. */
  focus?: string[]
}

export interface Scene {
  columns: number
  rows: number
  nodes: SceneNode[]
  /** One entry per caption in the page's ordered list. */
  steps: SceneStep[]
}

export const SCENES = {
  transaction: {
    columns: 5,
    rows: 2,
    nodes: [
      { id: 'client', column: 1, row: 1, crest: 'client', tone: 'ai', label: 'nodeClient' },
      { id: 'torii', column: 2, row: 1, crest: 'torii', tone: 'hi', name: 'Torii' },
      { id: 'queue', column: 3, row: 1, crest: 'queue', tone: 'yama', label: 'nodeQueue' },
      { id: 'sumeragi', column: 4, row: 1, crest: 'sumeragi', tone: 'hi', name: 'Sumeragi' },
      { id: 'world', column: 5, row: 1, crest: 'world', tone: 'wakatake', label: 'nodeWorld' },
      { id: 'kura', column: 5, row: 2, crest: 'kura', tone: 'wakatake', name: 'Kura' },
      { id: 'events', column: 3, row: 2, crest: 'events', tone: 'fuji', label: 'nodeEvents' },
    ],
    steps: [
      { moves: [{ from: 'client', to: 'torii', tone: 'ai' }] },
      { moves: [{ from: 'torii', to: 'queue', tone: 'hi' }] },
      { moves: [{ from: 'queue', to: 'sumeragi', tone: 'yama' }] },
      {
        moves: [
          { from: 'sumeragi', to: 'world', tone: 'wakatake' },
          { from: 'sumeragi', to: 'kura', tone: 'wakatake' },
        ],
      },
      {
        moves: [
          { from: 'kura', to: 'events', tone: 'fuji' },
          { from: 'events', to: 'client', tone: 'fuji' },
        ],
      },
    ],
  },
  lanes: {
    columns: 4,
    rows: 3,
    nodes: [
      { id: 'queue', column: 1, row: 2, crest: 'queue', tone: 'yama', label: 'nodeQueue' },
      { id: 'lane2', column: 2, row: 1, crest: 'lanes', tone: 'ai', label: 'nodeLane2' },
      { id: 'lane3', column: 2, row: 3, crest: 'lanes', tone: 'ai', label: 'nodeLane3' },
      { id: 'global', column: 3, row: 2, crest: 'sumeragi', tone: 'hi', label: 'nodeGlobalChain' },
      { id: 'world', column: 4, row: 2, crest: 'world', tone: 'wakatake', label: 'nodeWorld' },
    ],
    steps: [
      {
        moves: [
          { from: 'queue', to: 'lane2', tone: 'yama' },
          { from: 'queue', to: 'lane3', tone: 'yama' },
          { from: 'queue', to: 'global', tone: 'yama' },
        ],
      },
      { focus: ['lane2', 'lane3'] },
      {
        moves: [
          { from: 'lane2', to: 'global', tone: 'ai' },
          { from: 'lane3', to: 'global', tone: 'ai' },
        ],
      },
      { moves: [{ from: 'global', to: 'world', tone: 'wakatake' }] },
    ],
  },
  amx: {
    columns: 3,
    rows: 1,
    nodes: [
      { id: 'global', column: 2, row: 1, crest: 'sumeragi', tone: 'hi', label: 'nodeGlobalChain' },
      { id: 'spaceA', column: 1, row: 1, crest: 'bank', tone: 'ai', label: 'nodeSpaceA' },
      { id: 'spaceB', column: 3, row: 1, crest: 'bank', tone: 'ai', label: 'nodeSpaceB' },
    ],
    steps: [
      {
        moves: [
          { from: 'global', to: 'spaceA', tone: 'hi' },
          { from: 'global', to: 'spaceB', tone: 'hi' },
        ],
      },
      { focus: ['spaceA', 'spaceB'] },
      {
        moves: [
          { from: 'spaceA', to: 'global', tone: 'ai' },
          { from: 'spaceB', to: 'global', tone: 'ai' },
        ],
      },
      { focus: ['global'] },
      {
        moves: [
          { from: 'global', to: 'spaceA', tone: 'wakatake' },
          { from: 'global', to: 'spaceB', tone: 'wakatake' },
        ],
      },
    ],
  },
  governance: {
    columns: 5,
    rows: 2,
    nodes: [
      { id: 'citizen', column: 1, row: 2, crest: 'account', tone: 'ai', label: 'nodeCitizen' },
      { id: 'proposal', column: 2, row: 2, crest: 'contract', tone: 'yama', label: 'nodeProposal' },
      { id: 'bodies', column: 3, row: 2, crest: 'parliament', tone: 'hi', label: 'nodeReviewers' },
      { id: 'jury', column: 4, row: 2, crest: 'lock', tone: 'hi', label: 'nodeJury' },
      { id: 'world', column: 5, row: 2, crest: 'world', tone: 'wakatake', label: 'nodeWorld' },
      { id: 'beacon', column: 3.5, row: 1, crest: 'clock', tone: 'fuji', label: 'nodeBeacon' },
    ],
    steps: [
      { moves: [{ from: 'citizen', to: 'proposal', tone: 'ai' }] },
      {
        moves: [
          { from: 'beacon', to: 'bodies', tone: 'fuji' },
          { from: 'beacon', to: 'jury', tone: 'fuji' },
        ],
      },
      { moves: [{ from: 'proposal', to: 'bodies', tone: 'yama' }] },
      { moves: [{ from: 'bodies', to: 'jury', tone: 'hi' }] },
      { moves: [{ from: 'jury', to: 'world', tone: 'wakatake' }] },
    ],
  },
  runtimeUpgrade: {
    columns: 3,
    rows: 2,
    nodes: [
      { id: 'release', column: 1, row: 1, crest: 'storage', tone: 'ai', label: 'nodeRelease' },
      { id: 'validators', column: 2, row: 1, crest: 'network', tone: 'hi', label: 'nodeValidators' },
      { id: 'parliament', column: 1, row: 2, crest: 'parliament', tone: 'hi', label: 'nodeParliament' },
      { id: 'changes', column: 2, row: 2, crest: 'block', tone: 'yama', label: 'nodeChangeSet' },
      { id: 'runtime', column: 3, row: 2, crest: 'ivm', tone: 'wakatake', label: 'nodeRuntime' },
    ],
    steps: [
      { moves: [{ from: 'parliament', to: 'changes', tone: 'hi' }] },
      { moves: [{ from: 'release', to: 'validators', tone: 'ai' }] },
      { moves: [{ from: 'validators', to: 'changes', tone: 'hi' }] },
      { moves: [{ from: 'changes', to: 'runtime', tone: 'wakatake' }] },
    ],
  },
  networkCreation: {
    columns: 4,
    rows: 1,
    nodes: [
      { id: 'hosts', column: 1, row: 1, crest: 'key', tone: 'ai', label: 'nodeHosts' },
      { id: 'creator', column: 2, row: 1, crest: 'kagami', tone: 'yama', label: 'nodeCreator' },
      { id: 'genesis', column: 3, row: 1, crest: 'block', tone: 'hi', label: 'nodeGenesis' },
      { id: 'network', column: 4, row: 1, crest: 'network', tone: 'wakatake', label: 'nodeNetwork' },
    ],
    steps: [
      { focus: ['hosts'] },
      { moves: [{ from: 'hosts', to: 'creator', tone: 'ai' }] },
      { moves: [{ from: 'creator', to: 'genesis', tone: 'yama' }] },
      { moves: [{ from: 'genesis', to: 'network', tone: 'hi' }] },
      { focus: ['network'] },
    ],
  },
  configLayers: {
    columns: 5,
    rows: 1,
    nodes: [
      { id: 'defaults', column: 1, row: 1, crest: 'block', tone: 'sumi', label: 'nodeDefaults' },
      { id: 'shared', column: 2, row: 1, crest: 'network', tone: 'ai', name: 'network.toml' },
      { id: 'local', column: 3, row: 1, crest: 'operator', tone: 'yama', name: 'config.toml' },
      { id: 'genesis', column: 4, row: 1, crest: 'shield', tone: 'hi', label: 'nodeGenesis' },
      { id: 'node', column: 5, row: 1, crest: 'sumeragi', tone: 'wakatake', name: 'iroha3d' },
    ],
    steps: [
      { focus: ['defaults'] },
      { moves: [{ from: 'defaults', to: 'shared', tone: 'sumi' }] },
      { moves: [{ from: 'shared', to: 'local', tone: 'ai' }] },
      { moves: [{ from: 'local', to: 'genesis', tone: 'yama' }] },
      { moves: [{ from: 'genesis', to: 'node', tone: 'wakatake' }] },
    ],
  },
  bridge: {
    columns: 5,
    rows: 1,
    nodes: [
      { id: 'sender', column: 1, row: 1, crest: 'account', tone: 'ai', label: 'nodeSender' },
      { id: 'taira', column: 2, row: 1, crest: 'sumeragi', tone: 'hi', name: 'Taira' },
      { id: 'relayer', column: 3, row: 1, crest: 'relay', tone: 'fuji', label: 'nodeRelayer' },
      { id: 'contract', column: 4, row: 1, crest: 'bridge', tone: 'yama', label: 'nodeBridgeContract' },
      { id: 'recipient', column: 5, row: 1, crest: 'account', tone: 'wakatake', label: 'nodeRecipient' },
    ],
    steps: [
      { moves: [{ from: 'sender', to: 'taira', tone: 'ai' }] },
      { focus: ['taira'] },
      { moves: [{ from: 'taira', to: 'relayer', tone: 'fuji' }] },
      { moves: [{ from: 'relayer', to: 'contract', tone: 'fuji' }] },
      { moves: [{ from: 'contract', to: 'recipient', tone: 'wakatake' }] },
    ],
  },
  privateSettlement: {
    columns: 3,
    rows: 2,
    nodes: [
      { id: 'wallet', column: 1, row: 2, crest: 'client', tone: 'ai', label: 'nodeWallet' },
      { id: 'committees', column: 2, row: 2, crest: 'lock', tone: 'fuji', label: 'nodeLegCommittees' },
      { id: 'global', column: 3, row: 2, crest: 'sumeragi', tone: 'hi', label: 'nodeGlobalChain' },
      { id: 'auditor', column: 2, row: 1, crest: 'shield', tone: 'yama', label: 'nodeAuditor' },
    ],
    steps: [
      { moves: [{ from: 'wallet', to: 'committees', tone: 'ai' }] },
      { moves: [{ from: 'auditor', to: 'committees', tone: 'yama' }] },
      { moves: [{ from: 'committees', to: 'global', tone: 'fuji' }] },
      { moves: [{ from: 'global', to: 'committees', tone: 'hi' }] },
      { moves: [{ from: 'committees', to: 'global', tone: 'wakatake' }] },
    ],
  },
  offlinePayment: {
    columns: 4,
    rows: 2,
    nodes: [
      { id: 'payer', column: 1, row: 1, crest: 'client', tone: 'ai', label: 'nodePayer' },
      { id: 'receiver', column: 4, row: 1, crest: 'client', tone: 'wakatake', label: 'nodeReceiver' },
      { id: 'ledger', column: 2.5, row: 2, crest: 'world', tone: 'hi', label: 'nodeLedger' },
    ],
    steps: [
      { moves: [{ from: 'ledger', to: 'payer', tone: 'hi' }] },
      { moves: [{ from: 'receiver', to: 'payer', tone: 'wakatake' }] },
      { moves: [{ from: 'payer', to: 'receiver', tone: 'ai' }] },
      { moves: [{ from: 'receiver', to: 'ledger', tone: 'wakatake' }] },
    ],
  },
  transactionStatus: {
    columns: 3,
    rows: 2,
    nodes: [
      { id: 'queued', column: 1, row: 1, crest: 'queue', tone: 'yama', name: 'Queued' },
      { id: 'block', column: 2, row: 1, crest: 'block', tone: 'hi', label: 'nodeBlock' },
      { id: 'approved', column: 3, row: 1, crest: 'shield', tone: 'wakatake', name: 'Approved' },
      { id: 'rejected', column: 2, row: 2, crest: 'lock', tone: 'hi', name: 'Rejected' },
      { id: 'expired', column: 1, row: 2, crest: 'clock', tone: 'sumi', name: 'Expired' },
    ],
    steps: [
      { focus: ['queued'] },
      { moves: [{ from: 'queued', to: 'block', tone: 'yama' }] },
      { moves: [{ from: 'block', to: 'approved', tone: 'wakatake' }] },
      { moves: [{ from: 'block', to: 'rejected', tone: 'hi' }] },
      { moves: [{ from: 'queued', to: 'expired', tone: 'sumi' }] },
    ],
  },
  hostedApp: {
    columns: 3,
    rows: 3,
    nodes: [
      { id: 'browser', column: 1, row: 2, crest: 'client', tone: 'ai', label: 'nodeBrowser' },
      { id: 'soracloud', column: 2, row: 2, crest: 'cloud', tone: 'hi', name: 'Soracloud' },
      { id: 'sorafs', column: 3, row: 1, crest: 'storage', tone: 'yama', name: 'SoraFS' },
      { id: 'inrou', column: 3, row: 2, crest: 'operator', tone: 'fuji', name: 'Inrou' },
      { id: 'ivm', column: 3, row: 3, crest: 'ivm', tone: 'wakatake', name: 'IVM' },
    ],
    steps: [
      { moves: [{ from: 'browser', to: 'soracloud', tone: 'ai' }] },
      { moves: [{ from: 'soracloud', to: 'sorafs', tone: 'yama' }] },
      { moves: [{ from: 'soracloud', to: 'inrou', tone: 'fuji' }] },
      { moves: [{ from: 'soracloud', to: 'ivm', tone: 'wakatake' }] },
    ],
  },
  sorafsPublish: {
    columns: 4,
    rows: 2,
    nodes: [
      { id: 'publisher', column: 1, row: 2, crest: 'client', tone: 'ai', label: 'nodePublisher' },
      { id: 'ledger', column: 2.5, row: 1, crest: 'world', tone: 'hi', label: 'nodeLedger' },
      { id: 'providers', column: 2.5, row: 2, crest: 'storage', tone: 'yama', label: 'nodeProviders' },
      { id: 'gateway', column: 4, row: 2, crest: 'torii', tone: 'wakatake', label: 'nodeGateway' },
    ],
    steps: [
      { focus: ['publisher'] },
      { moves: [{ from: 'publisher', to: 'ledger', tone: 'ai' }] },
      { moves: [{ from: 'publisher', to: 'providers', tone: 'ai' }] },
      { moves: [{ from: 'providers', to: 'ledger', tone: 'yama' }] },
      { moves: [{ from: 'providers', to: 'gateway', tone: 'wakatake' }] },
    ],
  },
  signedRequest: {
    columns: 3,
    rows: 1,
    nodes: [
      { id: 'client', column: 1, row: 1, crest: 'client', tone: 'ai', label: 'nodeClient' },
      { id: 'torii', column: 2, row: 1, crest: 'torii', tone: 'hi', name: 'Torii' },
      { id: 'world', column: 3, row: 1, crest: 'world', tone: 'wakatake', label: 'nodeWorld' },
    ],
    steps: [
      { focus: ['client'] },
      { moves: [{ from: 'client', to: 'torii', tone: 'ai' }] },
      { focus: ['torii'] },
      { moves: [{ from: 'torii', to: 'world', tone: 'hi' }] },
      { moves: [{ from: 'torii', to: 'client', tone: 'wakatake' }] },
    ],
  },
  accountAddress: {
    columns: 4,
    rows: 1,
    nodes: [
      { id: 'key', column: 1, row: 1, crest: 'key', tone: 'yama', label: 'nodePublicKey' },
      { id: 'digest', column: 2, row: 1, crest: 'lock', tone: 'sumi', name: 'BLAKE2b' },
      { id: 'account', column: 3, row: 1, crest: 'account', tone: 'ai', label: 'nodeAccountId' },
      { id: 'address', column: 4, row: 1, crest: 'norito', tone: 'hi', name: 'I105' },
    ],
    steps: [
      { focus: ['key'] },
      { moves: [{ from: 'key', to: 'digest', tone: 'yama' }] },
      { moves: [{ from: 'digest', to: 'account', tone: 'sumi' }] },
      { moves: [{ from: 'account', to: 'address', tone: 'ai' }] },
    ],
  },
  trigger: {
    columns: 4,
    rows: 1,
    nodes: [
      { id: 'transaction', column: 1, row: 1, crest: 'norito', tone: 'ai', label: 'nodeTransaction' },
      { id: 'event', column: 2, row: 1, crest: 'events', tone: 'fuji', label: 'nodeEvent' },
      { id: 'trigger', column: 3, row: 1, crest: 'trigger', tone: 'yama', label: 'nodeTrigger' },
      { id: 'world', column: 4, row: 1, crest: 'world', tone: 'wakatake', label: 'nodeWorld' },
    ],
    steps: [
      { moves: [{ from: 'transaction', to: 'event', tone: 'ai' }] },
      { moves: [{ from: 'event', to: 'trigger', tone: 'fuji' }] },
      { focus: ['trigger'] },
      { moves: [{ from: 'trigger', to: 'world', tone: 'wakatake' }] },
    ],
  },
  contract: {
    columns: 4,
    rows: 2,
    nodes: [
      { id: 'source', column: 1, row: 1, crest: 'kotodama', tone: 'ai', name: 'Kotodama' },
      { id: 'bytecode', column: 2.25, row: 1, crest: 'contract', tone: 'yama', label: 'nodeBytecode' },
      { id: 'world', column: 4, row: 1, crest: 'world', tone: 'wakatake', label: 'nodeWorld' },
      { id: 'client', column: 1, row: 2, crest: 'client', tone: 'ai', label: 'nodeClient' },
      { id: 'ivm', column: 2.25, row: 2, crest: 'ivm', tone: 'hi', name: 'IVM' },
      { id: 'events', column: 4, row: 2, crest: 'events', tone: 'fuji', label: 'nodeEvents' },
    ],
    steps: [
      { moves: [{ from: 'source', to: 'bytecode', tone: 'ai' }] },
      { moves: [{ from: 'bytecode', to: 'world', tone: 'yama' }] },
      { moves: [{ from: 'client', to: 'ivm', tone: 'ai' }] },
      { moves: [{ from: 'ivm', to: 'world', tone: 'hi' }] },
      { moves: [{ from: 'ivm', to: 'events', tone: 'fuji' }] },
    ],
  },
  settlement: {
    columns: 3,
    rows: 1.75,
    nodes: [
      { id: 'buyer', column: 1, row: 1, crest: 'account', tone: 'ai', label: 'nodeBuyer' },
      { id: 'ledger', column: 2, row: 1.5, crest: 'world', tone: 'hi', label: 'nodeLedger' },
      { id: 'seller', column: 3, row: 1, crest: 'account', tone: 'yama', label: 'nodeSeller' },
    ],
    steps: [
      { focus: ['buyer', 'seller'] },
      { moves: [{ from: 'buyer', to: 'ledger', tone: 'ai' }] },
      { moves: [{ from: 'seller', to: 'ledger', tone: 'yama' }] },
      {
        moves: [
          { from: 'seller', to: 'buyer', tone: 'yama' },
          { from: 'ledger', to: 'seller', tone: 'ai' },
        ],
      },
    ],
  },
  conditionalEscrow: {
    columns: 3,
    rows: 2,
    nodes: [
      { id: 'attestors', column: 2, row: 1, crest: 'proof', tone: 'fuji', label: 'nodeAttestors' },
      { id: 'opener', column: 1, row: 2, crest: 'account', tone: 'ai', label: 'nodeOpener' },
      { id: 'custody', column: 2, row: 2, crest: 'lock', tone: 'hi', label: 'nodeCustody' },
      { id: 'beneficiary', column: 3, row: 2, crest: 'account', tone: 'wakatake', label: 'nodeBeneficiary' },
    ],
    steps: [
      { moves: [{ from: 'opener', to: 'custody', tone: 'ai' }] },
      { moves: [{ from: 'attestors', to: 'custody', tone: 'fuji' }] },
      { moves: [{ from: 'custody', to: 'beneficiary', tone: 'wakatake' }] },
      { moves: [{ from: 'custody', to: 'opener', tone: 'ai' }] },
    ],
  },
  feeQuote: {
    columns: 3,
    rows: 1,
    nodes: [
      { id: 'client', column: 1, row: 1, crest: 'client', tone: 'ai', label: 'nodeClient' },
      { id: 'torii', column: 2, row: 1, crest: 'torii', tone: 'hi', name: 'Torii' },
      { id: 'block', column: 3, row: 1, crest: 'block', tone: 'wakatake', label: 'nodeBlock' },
    ],
    steps: [
      { moves: [{ from: 'client', to: 'torii', tone: 'ai' }] },
      { moves: [{ from: 'torii', to: 'client', tone: 'hi' }] },
      { focus: ['client'] },
      { moves: [{ from: 'client', to: 'torii', tone: 'ai' }] },
      { moves: [{ from: 'torii', to: 'block', tone: 'wakatake' }] },
      { moves: [{ from: 'torii', to: 'client', tone: 'hi' }] },
    ],
  },
  walletConnect: {
    columns: 3,
    rows: 1,
    nodes: [
      { id: 'app', column: 1, row: 1, crest: 'network', tone: 'ai', label: 'nodeApp' },
      { id: 'torii', column: 2, row: 1, crest: 'torii', tone: 'hi', name: 'Torii' },
      { id: 'wallet', column: 3, row: 1, crest: 'client', tone: 'wakatake', label: 'nodeWallet' },
    ],
    steps: [
      { moves: [{ from: 'app', to: 'torii', tone: 'ai' }] },
      { moves: [{ from: 'wallet', to: 'torii', tone: 'wakatake' }] },
      {
        moves: [
          { from: 'app', to: 'torii', tone: 'ai' },
          { from: 'torii', to: 'wallet', tone: 'ai' },
        ],
      },
      { focus: ['wallet'] },
      {
        moves: [
          { from: 'wallet', to: 'torii', tone: 'wakatake' },
          { from: 'torii', to: 'app', tone: 'wakatake' },
        ],
      },
      { moves: [{ from: 'app', to: 'torii', tone: 'ai' }] },
    ],
  },
  kaigiCall: {
    columns: 3,
    rows: 1,
    nodes: [
      { id: 'host', column: 1, row: 1, crest: 'account', tone: 'ai', label: 'nodeHost' },
      { id: 'ledger', column: 2, row: 1, crest: 'world', tone: 'hi', label: 'nodeLedger' },
      { id: 'participant', column: 3, row: 1, crest: 'account', tone: 'wakatake', label: 'nodeParticipant' },
    ],
    steps: [
      { moves: [{ from: 'host', to: 'ledger', tone: 'ai' }] },
      { moves: [{ from: 'host', to: 'ledger', tone: 'ai' }] },
      { moves: [{ from: 'participant', to: 'ledger', tone: 'wakatake' }] },
      { moves: [{ from: 'host', to: 'ledger', tone: 'ai' }] },
      { moves: [{ from: 'participant', to: 'ledger', tone: 'wakatake' }] },
      { moves: [{ from: 'host', to: 'ledger', tone: 'ai' }] },
    ],
  },
} satisfies Record<string, Scene> as Record<string, Scene>

export type SceneName = keyof typeof SCENES
