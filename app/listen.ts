import { insert } from '../prisma/insert';
import {
    createKeyPairSignerFromBytes,
    createSolanaRpc,
    createSolanaRpcSubscriptions,
    address,
    type TransactionError,
    type Slot,
    type Signature,
    getBase58Codec,
    getU64Codec
} from '@solana/kit';
import * as fs from 'fs';

declare global {
    interface BigInt {
        toJSON(): Number;
    }
}

const rpcUrl = process.env.RPC_URL;
const payerFilename = `./keys/${process.env.DEV_ADDRESS}.json`;
const programId = process.env.PRO_ADDRESS;

(async () => {
    const payer = await createKeyPairSignerFromBytes(new Uint8Array(JSON.parse(fs.readFileSync(payerFilename, 'utf8'))));
    const rpc = createSolanaRpc(`http://${rpcUrl}:8899`);
    const rpcSubscriptions = createSolanaRpcSubscriptions(`ws://${rpcUrl}:8900`);
    const program = address(programId);

    const abortSignal = AbortSignal.timeout(30_000)
     const notifications = await rpcSubscriptions.logsNotifications({mentions:[program]}, {commitment:'processed'}).subscribe({abortSignal})
    const iterator = notifications[Symbol.asyncIterator]();
    while (1) {
        const result = await iterator.next();
        console.log('>>>')
        const logsNotification = result.value as Readonly<{
            context: Readonly<{ slot: Slot; }>; value: Readonly<{ err: TransactionError | null; logs: readonly string[] | null; signature: Signature; }>
        }>
        if (logsNotification && logsNotification.value) {
            console.log('vvv')
            const signature = logsNotification.value.signature;
            const txInfo = await rpc.getTransaction(signature as Signature, { commitment: "confirmed", maxSupportedTransactionVersion: 0, encoding: "jsonParsed" }).send()
            console.log('\n')
            console.log('txInfo')
            console.log(txInfo)
            const blockTime = txInfo?.blockTime?.valueOf();
            const slot = txInfo?.slot;
            if (!blockTime) throw Error('No blocktime')
            if (!slot) throw Error('No slot')
            // write to SQLLite with Prisma
            await insert({blockTime, signature, slot});
            const innerIxs = txInfo?.meta?.innerInstructions;
            if (innerIxs) {
                console.log('\n')
                console.log('innerIxs')
                console.log(JSON.stringify(innerIxs, undefined, 2));
                innerIxs.forEach(tlix => {
                    tlix.instructions.forEach(iix => {
                        console.log('\n');
                        console.log("...regular-cpi")
                        console.log(iix)
                        if (iix.programId == program) {
                            console.log('\n')
                            console.log("...self-cpi")
                            console.log(iix);
                            if ("data" in iix) {
                                const decodedData = getBase58Codec().encode(iix.data);
                                const importantNumber = getU64Codec().decode(decodedData);
                                console.log("the important thing to log was"+importantNumber)
                            }
                        }
                    })
                })
                const txMsgIxs = txInfo?.transaction?.message.instructions;
                if (txMsgIxs) {
                    console.log('\n')
                    console.log('txMsgIxs')
                    console.log(JSON.stringify(txMsgIxs, undefined, 2));
                }
        } 
        }
        
        console.log('done: ' + result.done);
        console.log('\n')
        if (result.done) return;

    }
})()