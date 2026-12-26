---
translation_locale: es
translation_source: /blockchain/expressions.md
translation_source_hash: 4d8b08b24d706210d724dfdf68b033f0cf1943a749eb7e1d8c760b7503c6a442
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Expresiones, condicionales y lógica {#expressions-conditionals-logic}

Las [instrucciones especiales de Iroha](./instructions.md) contienen valores exactos, no expresiones. Un `Transfer` indica un origen, un destino y un importe, y se completa o falla. Cuando necesites un cálculo, una condición o una decisión que dependa del estado del libro mayor, elige una de las herramientas de esta página.

| Quieres | Usa |
| -------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Ejecutar varios pasos de modo que se apliquen todos o ninguno | Una transacción con varias instrucciones, o un `Batch` |
| Calcular un valor o elegir una rama en la cadena | Un [contrato inteligente](./smart-contracts.md) escrito en Kotodama |
| Reaccionar cuando ocurre algo | Un [disparador](./triggers.md) con un [filtro de eventos](./filters.md) |
| Retener un activo hasta que se cumpla una condición | [Depósito en garantía nativo de activos](./escrow.md) |
| Permitir una acción solo a ciertas cuentas | [Permisos y roles](./permissions.md) |
| Decidir con datos externos al libro mayor | Calcula en tu aplicación y después envía instrucciones con los valores exactos |

## Condiciones sin un contrato {#conditions-without-a-contract}

Una instrucción comprueba sus propias condiciones previas. Un `Mint` sobre una definición de activo que no existe falla, y también falla un `Transfer` de más de lo que hay en el saldo. Una instrucción fallida hace que se rechace toda la transacción, así que pon en la misma transacción las instrucciones que dependan unas de otras.

No leas el estado con una [consulta](./queries.md) dando por hecho que no cambiará. Otra transacción puede cambiarlo antes de que se ejecute la tuya. Deja que la instrucción o el contrato compruebe la condición en el momento de la ejecución.

## Condiciones en un contrato {#conditions-in-a-contract}

Kotodama tiene operadores aritméticos, lógicos y de comparación, `if` y bucles. Este contrato devuelve 10 puntos por cada café y se niega a contar un número negativo:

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

`quote` es un punto de entrada de solo lectura: cualquiera puede llamarlo y no cambia nada. Todos los validadores ejecutan el mismo bytecode con las mismas entradas, así que todos llegan al mismo resultado. Consulta [Contratos inteligentes](./smart-contracts.md) para saber cómo compilar, desplegar y llamar un contrato.
