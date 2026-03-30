# token-ico
A full-stack Web3 project implementing a Token + ICO (Initial Coin Offering) with a Solidity and Angular.

## Overview
This project demonstrates how to build a decentralized application (dApp) where users can:

- Connect their wallet
- Buy tokens using ETH
- Interact with smart contracts through a web UI


## Project Structure
```
token-ioc/
├── contracts/              # Solidity contracts
├── scripts/                # Deployment scripts
├── test/                   # Hardhat tests
├── frontend/               # Angular application
│   ├── src/
│   └── package.json
├── hardhat.config.ts
└── package.json
```

## Getting Started
1. Install dependencies
```bash
bun install

cd frontend
bun install
```

2. Run local blockchain
```bash
bunx hardhat node
```

3. Deploy contracts
```bash
bunx hardhat run scripts/deploy.ts --network hardhat
```

4. Start frontend
```bash
cd frontend
bun run start
```

5. Running Smart Contract Tests (Optional)
```bash
bunx hardhat test
```

## Result
![Image 1](./screenshots/image1.png)

![Image 2](./screenshots/image2.png)

![Image 3](./screenshots/image3.png)

![Image 4](./screenshots/image4.png)