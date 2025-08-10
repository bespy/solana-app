import { prisma } from '../utils/db.server.ts';
// import { createTransaction } from '../utils/db-utils.ts';

export async function insert({blockTime, signature, slot}:{blockTime:bigint, signature:string,slot:BigInt}) {
    const txData = {
        signature: signature,
        slot:slot,
        // Unixtimestamp stored safely as BigInt
    blockTime: blockTime*BigInt(1000)
};
    try {
        
        console.log('✍️ Inserting...')
    console.time(`✍️ Inserting data...`)

    const tx = await prisma.transaction.create({
			select: { id: true },
			data: {
				...txData
			},
		})

    console.timeEnd(`✍️ Inserting data...`)
    } catch (e) {
        console.error(e)
        process.exit(1)
    } finally {
await prisma.$disconnect()
    }
}