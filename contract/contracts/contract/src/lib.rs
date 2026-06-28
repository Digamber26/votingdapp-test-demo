#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, token, Address, Env};

#[contracttype]
#[derive(Clone)]
pub struct Bet {
    pub id: u64,
    pub player: Address,
    pub choice: bool,
    pub won: bool,
    pub amount: i128,
    pub payout: i128,
    pub timestamp: u64,
}

#[contracttype]
pub struct PlayerStats {
    pub wins: u32,
    pub losses: u32,
    pub streak: u32,
    pub total_bets: u32,
}

#[contracttype]
pub enum DataKey {
    Stats(Address),
    Bet(Address, u32),
    BetCount(Address),
    Balance(Address, Address),
    TotalBets,
}

#[contract]
pub struct CoinFlip;

#[contractimpl]
impl CoinFlip {
    pub fn deposit(env: Env, from: Address, token: Address, amount: i128) {
        from.require_auth();
        token::Client::new(&env, &token).transfer(&from, &env.current_contract_address(), &amount);
        let key = DataKey::Balance(from.clone(), token);
        let bal: i128 = env.storage().persistent().get(&key).unwrap_or(0);
        env.storage().persistent().set(&key, &(bal + amount));
    }

    pub fn flip(env: Env, player: Address, token: Address, amount: i128, choice: bool) -> Bet {
        player.require_auth();
        assert!(amount > 0, "amount must be positive");

        // Deduct bet from balance
        let bal_key = DataKey::Balance(player.clone(), token.clone());
        let mut bal: i128 = env.storage().persistent().get(&bal_key).unwrap_or(0);
        assert!(bal >= amount, "insufficient balance");
        bal -= amount;
        env.storage().persistent().set(&bal_key, &bal);

        // Fair coin flip using blockchain PRNG
        let outcome = env.prng().gen::<u64>() % 2 == 0;
        let won = outcome == choice;

        // Update player stats
        let stats_key = DataKey::Stats(player.clone());
        let mut stats: PlayerStats = env.storage().persistent().get(&stats_key)
            .unwrap_or(PlayerStats { wins: 0, losses: 0, streak: 0, total_bets: 0 });

        let payout = if won {
            stats.wins += 1;
            stats.streak += 1;
            // Streak bonus: 5% per consecutive win, max 50%
            let bonus = if stats.streak > 10 { 50 } else { stats.streak * 5 };
            let p = amount * 2 + amount * bonus as i128 / 100;
            env.storage().persistent().set(&bal_key, &(bal + p));
            p
        } else {
            stats.losses += 1;
            stats.streak = 0;
            0i128
        };
        stats.total_bets += 1;
        env.storage().persistent().set(&stats_key, &stats);

        // Record bet
        let bet_id: u64 = env.storage().instance().get(&DataKey::TotalBets).unwrap_or(0) + 1;
        env.storage().instance().set(&DataKey::TotalBets, &bet_id);

        let count: u32 = env.storage().persistent().get(&DataKey::BetCount(player.clone())).unwrap_or(0);
        let bet = Bet { id: bet_id, player: player.clone(), choice, won, amount, payout, timestamp: env.ledger().timestamp() };
        env.storage().persistent().set(&DataKey::Bet(player.clone(), count), &bet);
        env.storage().persistent().set(&DataKey::BetCount(player.clone()), &(count + 1));

        // Emit event for frontend tracking
        env.events().publish((symbol_short!("flip"),), (player, won, amount, payout, bet_id));

        bet
    }

    pub fn withdraw(env: Env, to: Address, token: Address, amount: i128) {
        to.require_auth();
        let bal_key = DataKey::Balance(to.clone(), token.clone());
        let bal: i128 = env.storage().persistent().get(&bal_key).expect("no balance");
        assert!(bal >= amount, "insufficient balance");
        let new_bal = bal - amount;
        if new_bal == 0 { env.storage().persistent().remove(&bal_key); }
        else { env.storage().persistent().set(&bal_key, &new_bal); }
        token::Client::new(&env, &token).transfer(&env.current_contract_address(), &to, &amount);
    }

    pub fn get_balance(env: Env, player: Address, token: Address) -> i128 {
        env.storage().persistent().get(&DataKey::Balance(player, token)).unwrap_or(0)
    }

    pub fn get_player_stats(env: Env, player: Address) -> PlayerStats {
        env.storage().persistent().get(&DataKey::Stats(player))
            .unwrap_or(PlayerStats { wins: 0, losses: 0, streak: 0, total_bets: 0 })
    }

    pub fn get_bet(env: Env, player: Address, index: u32) -> Bet {
        env.storage().persistent().get(&DataKey::Bet(player, index)).expect("bet not found")
    }

    pub fn get_bet_count(env: Env, player: Address) -> u32 {
        env.storage().persistent().get(&DataKey::BetCount(player)).unwrap_or(0)
    }

    pub fn get_total_bets(env: Env) -> u64 {
        env.storage().instance().get(&DataKey::TotalBets).unwrap_or(0)
    }
}

mod test;
