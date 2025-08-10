import {
    createKeyPairSignerFromBytes,
    createSolanaRpc,
    createSolanaRpcSubscriptions,
    address,
    pipe,
    createTransactionMessage,
    appendTransactionMessageInstructions,
    setTransactionMessageFeePayerSigner,
    setTransactionMessageLifetimeUsingBlockhash,
    type Instruction,
    signTransactionMessageWithSigners,
    sendAndConfirmTransactionFactory,
    getSignatureFromTransaction,
} from '@solana/kit';
import { getCreateAccountInstruction } from "@solana-program/system";
import { getSetComputeUnitLimitInstruction } from "@solana-program/compute-budget"

import * as fs from 'fs';
import * as dotenv from 'dotenv';

dotenv.config()

const rpcUrl = process.env.RPC_URL;
const payerFilename = `./keys/${process.env.DEV_ADDRESS}.json`;
const programId = process.env.PRO_ADDRESS;
const logAccountFilename = `./keys/${process.env.LOG_ADDRESS}.json`;

(async () => {
    const payer = await createKeyPairSignerFromBytes(new Uint8Array(JSON.parse(fs.readFileSync(payerFilename, 'utf8'))));
    const logAccount = await createKeyPairSignerFromBytes(new Uint8Array(JSON.parse(fs.readFileSync(logAccountFilename, 'utf8'))));
    const rpc = createSolanaRpc(`http://${rpcUrl}:8899`);
    const rpcSubscriptions = createSolanaRpcSubscriptions(`ws://${rpcUrl}:8900`);
    if (!programId) throw Error('No programId. You may have to use solana-keygen.')
    const program = address(programId);

    const instructions: Instruction[] = [
        getSetComputeUnitLimitInstruction({ units: 1_500_000 }),
        // RUN ONCE START
        getCreateAccountInstruction(
            {
                newAccount: logAccount,
                payer,
                programAddress: program,
                space: 1,
                lamports: 2_000_000
            }
        ),
        // RUN ONCE END 
        {
            programAddress: program,
            accounts: [],
            data: new Uint8Array([
                175,
                175,
                109,
                31,
                13,
                152,
                155,
                237
            ])
        }
    ]
    const blockhash = (await rpc.getLatestBlockhash({ commitment: 'finalized' }).send()).value;
    const transactionMessage = pipe(
        createTransactionMessage({ version: 'legacy' }),
        txm => appendTransactionMessageInstructions(instructions, txm),
        txm => setTransactionMessageFeePayerSigner(payer, txm),
        txm => setTransactionMessageLifetimeUsingBlockhash(blockhash, txm),
    )

    const signedTx = await signTransactionMessageWithSigners(transactionMessage);
    const sendAndConfirmTransaction = sendAndConfirmTransactionFactory({
        rpc,
        rpcSubscriptions,
    });
     await sendAndConfirmTransaction(signedTx, { commitment: "confirmed" })
    const sx = getSignatureFromTransaction(signedTx);
    console.log(sx)
})()