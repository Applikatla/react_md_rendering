# How Blockchain Works

Understanding the step-by-step lifecycle of a transaction is critical to seeing how blockchain establishes trust in a trustless environment. Here is a breakdown of how the peer-to-peer network consensus takes place.

---

## The Step-by-Step Transaction Lifecycle

To understand the core engine of a blockchain, let's follow a single transaction from start to finish. Imagine Alice wants to send 0.5 BTC to Bob.

### 1. Transaction Initiation and Signing
Alice creates a transaction specifying Bob's address and the amount. She signs this transaction with her **Private Key** (her digital signature). This signature proves Alice owns the funds without revealing her private key to the network.

### 2. Broadcasting to the Network
Alice's transaction is broadcasted to the peer-to-peer network. It enters a queue called the **Mempool** (memory pool), which acts as a holding bay for pending transactions waiting to be processed by validator nodes.

### 3. Block Construction
Special nodes (miners or validators) group multiple pending transactions from the mempool together into a temporary package called a **candidate block**. They verify that each transaction's signature is valid and that the sender has sufficient balances.

### 4. Reaching Consensus
The candidate block is submitted to a consensus challenge (e.g., Proof of Work hashing or Proof of Stake validation). The network nodes verify that the creator solved the challenge correctly.

### 5. Block Appending & Finality
Once validated, the block is permanently appended to the local ledger copy of each node. The balances are updated across the global state. Alice's 0.5 BTC is deducted, and Bob receives it.

---

## The Network Participants: Nodes

A blockchain exists entirely as a collection of synchronized computers, known as **Nodes**. Each node plays a specific role:

* **Full Nodes**: Maintain a complete history of all transactions ever made on the blockchain. They actively download and validate blocks independently to enforce the network rules.
* **Light Nodes**: Keep a minimal history (only block headers) to save memory. They are useful for mobile wallets and rely on full nodes for absolute validation.
* **Validator/Miner Nodes**: Responsible for writing new blocks to the ledger. They compete or coordinate using consensus rules to secure the chain.

---

## Block Architecture Structure

Let's look inside a single block to understand what it contains under the hood:

```javascript
{
  "header": {
    "blockNumber": 658932,
    "timestamp": 1782390234,
    "previousBlockHash": "00000000000000000001bc9f5c228a01",
    "merkleRoot": "1e5c46ba86dbf8e30922883da443217b",
    "nonce": 3289052219
  },
  "transactions": [
    { "from": "Alice", "to": "Bob", "amount": 0.5, "fee": 0.0001 },
    { "from": "Charlie", "to": "Dave", "amount": 10.0, "fee": 0.0002 }
  ]
}
```

### The Merkle Root Explained
Instead of verifying every transaction in a block one by one, the block stores transactions as a binary tree called a **Merkle Tree**. 

The transactions are hashed in pairs iteratively until only a single hash remains: the **Merkle Root**. This allows nodes to verify if a specific transaction is in a block in logarithmic time $O(\log N)$ instead of linear time $O(N)$, which is highly efficient.

> [!TIP]
> **Performance Tip**  
> Light nodes can verify that a transaction was included in a block using only the Merkle path. They do not need to download the entire multi-gigabyte block history. This makes mobile blockchain wallets exceptionally responsive and energy-efficient!
