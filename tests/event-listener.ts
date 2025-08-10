import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { type EventLogger } from "../target/types/event_logger";
// import { } from '@solana/kite';

import * as dotenv from 'dotenv';
dotenv.config()

describe("event-listener", () => {
  // Configure the client to use the local cluster.
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.eventLogger as Program<EventLogger>;

  it("EventListener smart contract is deployed!", async () => {
    // Add your test here.
    const tx = await program.methods.initialize().rpc();
    console.log("Your transaction signature", tx);
  });

});
