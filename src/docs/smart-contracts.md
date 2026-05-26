# Smart Contracts

If Bitcoin is a decentralized spreadsheet for currency, programmable blockchains like Ethereum are decentralized computers. This programmable capability is unlocked by **Smart Contracts**.

---

## What is a Smart Contract?

A **Smart Contract** is a self-executing software program stored directly on a blockchain. It contains a collection of code (its functions) and data (its state) that runs exactly as programmed, without any possibility of downtime, censorship, fraud, or third-party interference.

The term was coined in 1994 by cryptographer **Nick Szabo**, who compared a smart contract to a **Vending Machine**:

> [!NOTE]
> **Szabo's Vending Machine Analogy**  
> With a vending machine, you insert money (input), press a button (function call), and the machine dispenses a soda (output). There is no shopkeeper or intermediary. The contract rules (price, inventory) are built directly into the mechanical and electrical circuits of the machine.

---

## The Ethereum Virtual Machine (EVM)

In Ethereum and similar blockchains, smart contracts do not run directly on your computer. Instead, they run in a sandboxed, globally distributed runtime environment called the **Ethereum Virtual Machine (EVM)**.

Every full node on the network runs the EVM. When you trigger a smart contract transaction, every node executes the code to verify that the state change is correct. This guarantees that the execution is transparent and immune to individual node failures.

### The Concept of Gas
Because nodes must dedicate computational power to run your contract, execution is not free. You pay for execution using **Gas**.

* **Gas Limit**: The maximum amount of computational steps you are willing to pay for.
* **Gas Price**: The cost per unit of computation (measured in small fractions of Ether called Gwei).

If a contract runs an infinite loop, it will run out of gas and terminate immediately. This prevents malicious actors from launching Denial-of-Service (DoS) attacks on the network.

---

## Anatomy of a Smart Contract

Smart contracts are typically written in high-level languages like **Solidity** (similar to JavaScript/C++) or **Vyper** (similar to Python), and then compiled into bytecode that the EVM can read.

Here is a basic Solidity contract for a crowdfunding campaign:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SimpleCrowdfund {
    address public immutable creator;
    uint256 public immutable targetAmount;
    uint256 public totalRaised;
    
    mapping(address => uint256) public contributions;

    event Contributed(address indexed contributor, uint256 amount);

    constructor(uint256 _targetAmount) {
        creator = msg.sender;
        targetAmount = _targetAmount;
    }

    function contribute() external payable {
        require(msg.value > 0, "Contribution must be greater than 0");
        contributions[msg.sender] += msg.value;
        totalRaised += msg.value;
        emit Contributed(msg.sender, msg.value);
    }

    function withdraw() external {
        require(msg.sender == creator, "Only creator can withdraw");
        require(totalRaised >= targetAmount, "Target not met");
        payable(creator).transfer(address(this).balance);
    }
}
```

---

## Real-World Use Cases

Smart contracts form the foundational building blocks of the Web3 ecosystem:

1. **Decentralized Finance (DeFi)**  
   Create automatic lending protocols, yield farms, and decentralized exchanges (DEXs) like Uniswap without bank intermediaries.
   
2. **Non-Fungible Tokens (NFTs)**  
   Represent ownership of unique digital assets (art, gaming items, domain names) using standards like `ERC-721` or `ERC-1155`.
   
3. **Decentralized Autonomous Organizations (DAOs)**  
   Organizations governed entirely by code. Voting rights are distributed via governance tokens, and smart contracts execute successful proposals automatically.
