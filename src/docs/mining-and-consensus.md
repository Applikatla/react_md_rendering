# Mining and Consensus

In a centralized system, the server decides which transactions are valid. In a decentralized blockchain, the network uses a **Consensus Mechanism** to agree on a single history of transactions. Without consensus, anyone could lie about their balances, causing the system to collapse.

---

## What is Blockchain Mining?

**Mining** is the process by which transactions are verified and added to the public ledger in blockchains that use the **Proof of Work (PoW)** consensus model (like Bitcoin). 

Miners are global operators who dedicate high-powered computer hardware (ASICs or GPUs) to compete in solving a difficult mathematical puzzle.

### The Mining Process Under the Hood

The mining puzzle is essentially a cryptographic guessing game. A miner takes all transactions they want to include, adds a random number called a **Nonce** (number used once), and hashes the whole package.

```
Hash = SHA-256(BlockData + Nonce)
```

The puzzle requires the resulting `Hash` to be less than a certain threshold value, which translates to the hash starting with a specific number of zeros (e.g., `0000000000000000000c8b...`).

Because hashes are completely unpredictable, the only way to find a valid Nonce is through raw trial-and-error—calculating trillions of hashes per second.

```python
# Conceptual pseudocode for mining search loop
import hashlib

def mine_block(block_contents, difficulty_level):
    target = '0' * difficulty_level
    nonce = 0
    while True:
        data = f"{block_contents}{nonce}".encode()
        block_hash = hashlib.sha256(data).hexdigest()
        if block_hash.startswith(target):
            print(f"Success! Block mined. Nonce: {nonce}")
            print(f"Hash: {block_hash}")
            return block_hash, nonce
        nonce += 1
```

---

## Proof of Work vs. Proof of Stake

While **Proof of Work** was the first consensus algorithm, it consumes massive amounts of electricity. This led to the development of **Proof of Stake (PoS)** (used by Ethereum).

Let's compare these two dominant consensus strategies:

| Feature | Proof of Work (PoW) | Proof of Stake (PoS) |
| :--- | :--- | :--- |
| **Network Operators** | Miners | Validators |
| **Operator Assets** | Expensive Mining Hardware (ASICs) | Cryptographic Stakes (e.g. 32 ETH) |
| **Security Metric** | Computing Power (Hash Rate) | Capital Pool (Collateral) |
| **Block Rewards** | Granted to first miner to solve hash | Distributed proportionally to active stakers |
| **Energy Footprint** | Extremely High (similar to small countries) | Minimal (99.95% more energy efficient) |
| **Major Networks** | Bitcoin, Litecoin | Ethereum, Cardano, Solana |

---

## What is Staking?

In **Proof of Stake**, instead of buying computing machines, you lock up a portion of your cryptocurrency as **collateral** (known as "staking"). 

* The protocol randomly selects a validator to propose the next block.
* Other validators review the proposed block to confirm it is valid.
* If a validator behaves honestly, they receive a share of the transaction fees as interest.
* If a validator tries to cheat (e.g., validating two conflicting histories at once), the protocol executes **Slashing**—permanently destroying a portion of their staked collateral.

---

## Security: The 51% Attack

The core security assumption of a blockchain is that the majority of network participants are honest. If a single entity controls more than 50% of the hashing power (in PoW) or active stake (in PoS), they can orchestrate a **51% Attack**.

> [!WARNING]
> **What a 51% Attacker Can Do**  
> * Double-spend their own coins by creating a secret, longer chain.  
> * Block other users' transactions from receiving confirmations.  
> * Reorganize recent blocks to reverse their own transactions.  
>
> **What they CANNOT Do**  
> * Steal coins from other users (they do not have your Private Keys!).  
> * Mint counterfeit coins from thin air.  
> * Rewrite transactions that occurred deep in history (before the attack began).
