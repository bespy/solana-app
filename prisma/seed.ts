import { prisma } from '../utils/db.server.ts'
import { createTransaction } from '../utils/db-utils.ts'

async function seed() {
	console.log('🌱 Seeding...')
	console.time(`🌱 Database has been seeded`)

	const totalTransactions = 5
	console.time(`👤 Creating ${totalTransactions} transactions...`)

	for (let index = 0; index < totalTransactions; index++) {
		const txData = createTransaction()
		const tx = await prisma.transaction.create({
			select: { id: true },
			data: {
				...txData
			},
		})
	}
	console.timeEnd(`👤 Created ${totalTransactions} transactions...`)

	console.timeEnd(`🌱 Database has been seeded`)
}

seed()
	.catch((e) => {
		console.error(e)
		process.exit(1)
	})
	.finally(async () => {
		await prisma.$disconnect()
	})
