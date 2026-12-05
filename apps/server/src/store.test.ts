import { describe, expectTypeOf, it } from 'vitest'
import type { Store, Transaction } from './store'

describe('Transaction', () => {
	it('cannot be satisfied by the store outside a transaction', () => {
		expectTypeOf<Store>().not.toExtend<Transaction>()
	})
})
