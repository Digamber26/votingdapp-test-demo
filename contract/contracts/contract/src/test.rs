#![cfg(test)]

use super::*;
use soroban_sdk::{testutils::Address as _, token, Address, Env};

fn setup_env() -> Env {
    let env = Env::default();
    env.mock_all_auths();
    env
}

fn create_token(env: &Env, admin: &Address) -> Address {
    let sac = env.register_stellar_asset_contract_v2(admin.clone());
    sac.address()
}

#[test]
fn test_deposit() {
    let env = setup_env();
    let admin = Address::generate(&env);
    let user = Address::generate(&env);
    let token = create_token(&env, &admin);
    let sac = token::StellarAssetClient::new(&env, &token);
    sac.mint(&user, &1000i128);

    let contract_id = env.register(CoinFlip, ());
    let client = CoinFlipClient::new(&env, &contract_id);

    client.deposit(&user, &token, &100i128);
    assert_eq!(client.get_balance(&user, &token), 100i128);
}

#[test]
fn test_flip() {
    let env = setup_env();
    let admin = Address::generate(&env);
    let user = Address::generate(&env);
    let token = create_token(&env, &admin);
    let sac = token::StellarAssetClient::new(&env, &token);
    sac.mint(&user, &1000i128);

    let contract_id = env.register(CoinFlip, ());
    let client = CoinFlipClient::new(&env, &contract_id);

    client.deposit(&user, &token, &100i128);

    let bet = client.flip(&user, &token, &10i128, &true);
    assert_eq!(bet.player, user);
    assert_eq!(bet.amount, 10i128);
    assert!(bet.id >= 1);
}

#[test]
fn test_flip_insufficient_balance() {
    let env = setup_env();
    let admin = Address::generate(&env);
    let user = Address::generate(&env);
    let token = create_token(&env, &admin);

    let contract_id = env.register(CoinFlip, ());
    let client = CoinFlipClient::new(&env, &contract_id);

    let result = client.try_flip(&user, &token, &10i128, &true);
    assert!(result.is_err());
}

#[test]
fn test_multiple_flips_and_stats() {
    let env = setup_env();
    let admin = Address::generate(&env);
    let user = Address::generate(&env);
    let token = create_token(&env, &admin);
    let sac = token::StellarAssetClient::new(&env, &token);
    sac.mint(&user, &1000i128);

    let contract_id = env.register(CoinFlip, ());
    let client = CoinFlipClient::new(&env, &contract_id);

    client.deposit(&user, &token, &500i128);

    for _ in 0..5 {
        let _ = client.flip(&user, &token, &10i128, &true);
    }

    let stats = client.get_player_stats(&user);
    assert_eq!(stats.total_bets, 5);
    assert_eq!(stats.wins + stats.losses, 5);
}

#[test]
fn test_withdraw() {
    let env = setup_env();
    let admin = Address::generate(&env);
    let user = Address::generate(&env);
    let token = create_token(&env, &admin);
    let sac = token::StellarAssetClient::new(&env, &token);
    sac.mint(&user, &1000i128);

    let contract_id = env.register(CoinFlip, ());
    let client = CoinFlipClient::new(&env, &contract_id);

    client.deposit(&user, &token, &200i128);
    assert_eq!(client.get_balance(&user, &token), 200i128);

    client.withdraw(&user, &token, &150i128);
    assert_eq!(client.get_balance(&user, &token), 50i128);

    let tk = token::Client::new(&env, &token);
    assert_eq!(tk.balance(&user), 950i128);
}

#[test]
fn test_bet_history() {
    let env = setup_env();
    let admin = Address::generate(&env);
    let user = Address::generate(&env);
    let token = create_token(&env, &admin);
    let sac = token::StellarAssetClient::new(&env, &token);
    sac.mint(&user, &1000i128);

    let contract_id = env.register(CoinFlip, ());
    let client = CoinFlipClient::new(&env, &contract_id);

    client.deposit(&user, &token, &300i128);
    assert_eq!(client.get_bet_count(&user), 0);

    client.flip(&user, &token, &10i128, &true);
    client.flip(&user, &token, &10i128, &false);
    client.flip(&user, &token, &10i128, &true);

    assert_eq!(client.get_bet_count(&user), 3);

    for i in 0u32..3 {
        let bet = client.get_bet(&user, &i);
        assert_eq!(bet.amount, 10i128);
    }
}

#[test]
fn test_total_bets_global() {
    let env = setup_env();
    let admin = Address::generate(&env);
    let user = Address::generate(&env);
    let user2 = Address::generate(&env);
    let token = create_token(&env, &admin);
    let sac = token::StellarAssetClient::new(&env, &token);
    sac.mint(&user, &1000i128);
    sac.mint(&user2, &1000i128);

    let contract_id = env.register(CoinFlip, ());
    let client = CoinFlipClient::new(&env, &contract_id);

    client.deposit(&user, &token, &100i128);
    client.deposit(&user2, &token, &100i128);

    assert_eq!(client.get_total_bets(), 0);

    client.flip(&user, &token, &10i128, &true);
    client.flip(&user2, &token, &10i128, &false);
    client.flip(&user, &token, &10i128, &true);

    assert_eq!(client.get_total_bets(), 3);
}

#[test]
fn test_zero_amount_flip() {
    let env = setup_env();
    let admin = Address::generate(&env);
    let user = Address::generate(&env);
    let token = create_token(&env, &admin);
    let sac = token::StellarAssetClient::new(&env, &token);
    sac.mint(&user, &1000i128);

    let contract_id = env.register(CoinFlip, ());
    let client = CoinFlipClient::new(&env, &contract_id);

    client.deposit(&user, &token, &100i128);
    let result = client.try_flip(&user, &token, &0i128, &true);
    assert!(result.is_err());
}

#[test]
fn test_withdraw_all() {
    let env = setup_env();
    let admin = Address::generate(&env);
    let user = Address::generate(&env);
    let token = create_token(&env, &admin);
    let sac = token::StellarAssetClient::new(&env, &token);
    sac.mint(&user, &1000i128);

    let contract_id = env.register(CoinFlip, ());
    let client = CoinFlipClient::new(&env, &contract_id);

    client.deposit(&user, &token, &100i128);
    client.withdraw(&user, &token, &100i128);
    assert_eq!(client.get_balance(&user, &token), 0i128);
}

#[test]
fn test_overdraw() {
    let env = setup_env();
    let admin = Address::generate(&env);
    let user = Address::generate(&env);
    let token = create_token(&env, &admin);
    let sac = token::StellarAssetClient::new(&env, &token);
    sac.mint(&user, &1000i128);

    let contract_id = env.register(CoinFlip, ());
    let client = CoinFlipClient::new(&env, &contract_id);

    client.deposit(&user, &token, &50i128);
    let result = client.try_withdraw(&user, &token, &100i128);
    assert!(result.is_err());
}
