use anchor_lang::prelude::*;

declare_id!("ProYUDck8ffnWewYUPLhKgDVgSLopbzmC4JkoMrmATA");

#[program]
pub mod event_listener {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        msg!("Greetings from: {:?}", ctx.program_id);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize {}
