# token-ico
A full-stack Web3 project implementing a Token + ICO (Initial Coin Offering) with Solidity and Angular.

## Overview
This project demonstrates how to build a decentralized application (dApp) where users can:

- Connect their wallet
- Buy tokens using ETH
- Interact with smart contracts through a web UI


## Project Structure
```
token-ico/
├── contracts/
│   ├── src/                # Solidity smart contracts
│   ├── script/             # Deployment scripts
│   ├── test/               # Smart contract tests
│   └── foundry.toml
│
├── ui/
│   ├── src/
│   │   └── app/            # Angular application
│   ├── public/
│   ├── package.json
│   └── angular.json
│
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:
- Node.js and npm
- Angular CLI
- Foundry
- MetaMask browser extension


### 1. Clone the repository
```bash
git clone <repository-url>
cd token-ico
```

### 2. Install frontend dependencies
```bash
cd ui
npm install
```

### 3. Start a local blockchain
In a separate terminal, start Anvil:
```bash
anvil
```

This starts a local Ethereum development network at: `http://127.0.0.1:8545`


### 4. Deploy smart contracts

Navigate to the contracts directory:
```bash
cd contracts

# Locally
forge script script/Deploy.s.sol --fork-url http://127.0.0.1:8545 --private-key "$PRIVATE_KEY" --broadcast

# Sepolia
forge script script/Deploy.s.sol --rpc-url sepolia --private-key "$PRIVATE_KEY" --broadcast
```
### 5. Configure the frontend

Update your environment configuration with the deployed contract addresses and RPC endpoint.
```ts
export const environment = {
  production: false,
  RPC_URL: 'YOUR_RPC_URL',
  TOKEN_CONTRACT_ID: 'YOUR_TOKEN_CONTRACT_ADDRESS',
  TOKEN_SALE_CONTRACT_ID: 'YOUR_ICO_CONTRACT_ADDRESS'
};
```

### 6. Run the Angular application
```
cd ui
npm run generate:types
ng serve
```

Open your browser at: `http://localhost:4200`

Connect MetaMask to your local Anvil network or the configured test network to interact with the application.

### 7. Running Smart Contract Tests
To run the Solidity tests:
```bash
cd contracts
forge test
```

## Application Preview
![Image 1](./screenshot/result.png)