# Expressions, Conditionals, Logic

[Iroha Special Instructions](./instructions.md) contain exact values, not
expressions. A `Transfer` names one source, one destination, and one amount, and
it either succeeds or fails. When you need a calculation, a condition, or a
decision that depends on ledger state, choose one of the tools on this page.

| You want to                                              | Use                                                                           |
| -------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Run several steps so that all of them apply or none does | One transaction with several instructions, or a `Batch`                       |
| Calculate a value or take a branch on-chain              | A [smart contract](./smart-contracts.md) written in Kotodama                  |
| React when something happens                             | A [trigger](./triggers.md) with an [event filter](./filters.md)               |
| Hold an asset until a condition is met                   | [Native asset escrow](./escrow.md)                                            |
| Allow an action only to certain accounts                 | [Permissions and roles](./permissions.md)                                     |
| Decide with data from outside the ledger                 | Calculate in your application, then submit instructions with the exact values |

## Conditions without a contract

An instruction checks its own preconditions. `Mint` to an asset definition that
does not exist fails, and so does a `Transfer` of more than the balance. A
failed instruction rejects the whole transaction, so put instructions that
depend on each other in the same transaction.

Do not read the state with a [query](./queries.md) and assume that it stays the
same. Another transaction can change it before yours runs. Let the instruction
or the contract check the condition at execution time.

## Conditions in a contract

Kotodama has arithmetic, comparison and logical operators, `if`, and loops. This
contract returns 10 points for each coffee and refuses to count a negative
number:

```kotodama
seiyaku CoffeeClub {
    fn points(int coffees) -> int {
        if coffees < 0 {
            return 0;
        }
        return coffees * 10;
    }

    view fn quote(int coffees) authorize(anyone) -> int {
        return points(coffees: coffees);
    }
}
```

`quote` is a read-only entrypoint: anyone can call it, and it changes nothing.
Every validator runs the same bytecode with the same inputs, so all of them
reach the same result. See [Smart Contracts](./smart-contracts.md) for how to
compile, deploy, and call a contract.
