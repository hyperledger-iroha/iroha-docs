// Run with Node.js 24. The data is local. The corresponding ledger operations
// and their prerequisites are linked from the application guide.
import assert from 'node:assert/strict'

function loyalty() {
  const balances = new Map([
    ['issuer', 0],
    ['customer', 0],
  ])
  let supply = 0
  function post(from, to, points, signer) {
    assert(Number.isSafeInteger(points) && points > 0)
    assert.equal(signer, from ?? 'issuer')
    if (from) assert(balances.get(from) >= points)
    if (to) assert(balances.has(to))
    if (from) balances.set(from, balances.get(from) - points)
    else supply += points
    if (to) balances.set(to, balances.get(to) + points)
    else supply -= points
    assert.equal(
      [...balances.values()].reduce((a, b) => a + b),
      supply,
    )
  }
  assert.throws(() => post(null, 'customer', 1, 'customer'))
  post(null, 'issuer', 100, 'issuer')
  post('issuer', 'customer', 25, 'issuer')
  post('customer', null, 10, 'customer')
  assert.deepEqual([...balances.values()], [75, 15])
  console.log(`issuer=${balances.get('issuer')} customer=${balances.get('customer')} supply=${supply}`)
}

function ticket() {
  // A single gate serializes admissions here. In a distributed application,
  // make the ownership check and the used flag one on-chain operation.
  const id = 'seat_42$docs.universal'
  const tickets = new Map([[id, { owner: 'venue', used: false }]])
  function transfer(ticketId, sender, guest) {
    const ticket = tickets.get(ticketId)
    assert(ticket && !ticket.used && sender === ticket.owner)
    ticket.owner = guest
  }
  function admit(ticketId, guest) {
    const ticket = tickets.get(ticketId)
    if (!ticket || ticket.owner !== guest || ticket.used) return false
    ticket.used = true
    return true
  }
  transfer(id, 'venue', 'guest')
  assert.equal(admit(id, 'venue'), false)
  assert.equal(admit(id, 'guest'), true)
  assert.equal(admit(id, 'guest'), false)
  console.log('admitted=1 duplicate=denied')
}

function market() {
  // Model a destination-bound asset lock. Cancellation returns the remaining
  // balance to the opener. A refund after release is a separate operation.
  const balances = { buyer: 24, seller: 0 }
  const locks = new Map()
  function lock(id, quantity) {
    assert(!locks.has(id) && quantity > 0 && balances.buyer >= quantity)
    balances.buyer -= quantity
    locks.set(id, { remaining: quantity, destination: 'seller' })
  }
  function settle(id, observed, delivered) {
    const escrow = locks.get(id)
    assert(escrow && observed > 0 && escrow.remaining === observed)
    balances[delivered ? escrow.destination : 'buyer'] += escrow.remaining
    escrow.remaining = 0
  }
  lock('order-1', 12)
  lock('order-2', 12)
  settle('order-1', 12, true)
  assert.throws(() => settle('order-1', 12, true))
  settle('order-2', 12, false)
  assert.deepEqual(balances, { seller: 12, buyer: 12 })
  console.log(`released=${balances.seller} cancelled=${balances.buyer} duplicate=denied`)
}

function treasury() {
  const weights = new Map([
    ['A', 1],
    ['B', 1],
    ['C', 2],
  ])
  const quorum = 3
  function proposal(id, instructionsHash) {
    const members = new Set()
    let weight = 0
    return (member, proposalId, hash) => {
      assert(weight < quorum && proposalId === id && hash === instructionsHash)
      assert(weights.has(member) && !members.has(member))
      members.add(member)
      weight += weights.get(member)
      return weight
    }
  }
  const first = proposal(1, 'order-1')
  first('A', 1, 'order-1')
  assert.throws(() => first('A', 1, 'order-1'))
  assert.throws(() => first('C', 1, 'another-order'))
  const ab = first('B', 1, 'order-1')
  const second = proposal(2, 'order-2')
  second('A', 2, 'order-2')
  const ac = second('C', 2, 'order-2')
  assert(ab < quorum && ac >= quorum)
  console.log(`A+B=${ab} A+C=${ac} approved=${ac >= quorum}`)
}

async function checkout() {
  // Replace the two callbacks with the wallet session and a confirmed
  // transaction query. A signature alone must never fulfil an order.
  async function pay(order, requestApproval, confirm) {
    // In a service, reserve the order atomically in durable storage.
    // An unknown wallet outcome requires reconciliation before retrying.
    assert(!order.pending && !order.hash, 'payment already started')
    order.pending = true
    const hash = await requestApproval({ amount: order.amount, to: order.to })
    if (hash === null) {
      order.pending = false
      return 'unpaid'
    }
    assert(hash)
    order.hash = hash
    order.pending = false
    const receipt = await confirm(order.hash)
    if (
      receipt.hash !== hash ||
      receipt.status !== 'Applied' ||
      receipt.to !== order.to ||
      receipt.amount !== order.amount
    )
      return 'review'
    return 'paid'
  }
  const order = { amount: '5', to: 'store', pending: false }
  const confirm = async (hash) => ({ hash, status: 'Applied', amount: '5', to: 'store' })
  const declined = await pay(order, async () => null, confirm)
  assert.equal(declined, 'unpaid')
  const approval = Promise.withResolvers()
  const first = pay(order, () => approval.promise, confirm)
  await assert.rejects(pay(order, async () => 'duplicate', confirm), /payment already started/)
  approval.resolve('sample-hash')
  const applied = await first
  assert.equal(order.hash, 'sample-hash')
  assert.equal(applied, 'paid')
  await assert.rejects(pay(order, async () => 'duplicate', confirm))
  console.log(`declined=${declined} applied=${applied}`)
}

function monitor() {
  const credits = new Set()
  let checkpoint = 40
  function reconcile(blocks) {
    for (const { height, payments } of blocks) {
      if (height <= checkpoint) continue
      assert.equal(height, checkpoint + 1)
      for (const payment of payments) {
        if (payment.status === 'Applied') credits.add(payment.hash)
      }
      // Persist the checkpoint in the same database transaction as the credits.
      checkpoint = height
    }
  }
  const ledger = [
    { height: 41, payments: [{ hash: 'one', status: 'Applied' }] },
    {
      height: 42,
      payments: [
        { hash: 'two', status: 'Applied' },
        { hash: 'three', status: 'Rejected' },
      ],
    },
  ]
  assert.throws(() => reconcile([ledger[1]]))
  reconcile([ledger[0]])
  reconcile(ledger)
  assert.deepEqual([...credits], ['one', 'two'])
  console.log(`credited=${credits.size} checkpoint=${checkpoint}`)
}

const apps = { loyalty, ticket, market, treasury, checkout, monitor }
const name = process.argv[2]
if (!Object.hasOwn(apps, name)) {
  console.error('node applications.mjs ' + Object.keys(apps).join('|'))
  process.exitCode = 1
} else await apps[name]()
