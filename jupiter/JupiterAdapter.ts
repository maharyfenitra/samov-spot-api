import axios from 'axios';
import { Keypair, PublicKey, VersionedTransaction, Connection } from '@solana/web3.js';
import { SolanaAdapter } from '../solana/SolanaAdapter';

export class JupiterAdapter {
    url = "https://lite-api.jup.ag/";
    
    solanaAdapter: SolanaAdapter

    constructor() {
        this.solanaAdapter = new SolanaAdapter()
    }

    async getQuote(params: QuoteParams) {
        try {
            const response = await axios.get(`${this.url}swap/v1/quote`, {
                params: {
                    ...params,
                    restrictIntermediateTokens: true,
                    //platformFeeBps: 20
                },
            });

            const quoteResponse = response.data;

            return quoteResponse;

        } catch (error) {
            console.error('Erreur lors de la récupération du quote:', error);
            throw error
        }
    }

    async swap(swapParams: SwapParams) {

        const quoteParams: QuoteParams = {
            inputMint: swapParams.inputMint,
            outputMint: swapParams.outputMint,
            amount: swapParams.amount,
            slippageBps: swapParams.slippageBps
        }

        const quoteResponse = await this.getQuote(quoteParams)

        const swapResponseParams: SwapResponseParams = {
            quoteResponse,
            publicKey: swapParams.signer.publicKey
        }

        const swapResponse = await this.getSwapResponse(swapResponseParams)

        const sendSwapTransactionParams: SendSwapTransactionParams = {
            swapResponse,
            wallet: swapParams.signer//Keypair.fromSecretKey(Uint8Array.from(this.secretKeyTest))
        }

        this.sendSwapTransaction(sendSwapTransactionParams)
    }

    async getSwapResponse(params: SwapResponseParams) {
        try {
            const response = await axios.post(`${this.url}swap/v1/swap`, {
                quoteResponse: params.quoteResponse,
                userPublicKey: params.publicKey,
                dynamicComputeUnitLimit: true,
                dynamicSlippage: true,
                prioritizationFeeLamports: {
                    priorityLevelWithMaxLamports: {
                        maxLamports: 1000000,
                        priorityLevel: 'veryHigh',
                    },
                },
            }, {
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            const swapResponse = response.data;

            return swapResponse;
        } catch (error) {
            console.error('lors de la récupération du swap:', error);
            throw error
        }
    }

    async sendSwapTransaction(params: SendSwapTransactionParams) {

        const transactionBase64 = params.swapResponse.swapTransaction
        const transaction = VersionedTransaction.deserialize(Buffer.from(transactionBase64, 'base64'));
        transaction.sign([params.wallet]);
        const transactionBinary = transaction.serialize();
       
        const connection = this.solanaAdapter.getMainConnection()

        if (connection) {
            const signature = await connection.sendRawTransaction(transactionBinary, {
                maxRetries: 4,
                skipPreflight: true
            });

            const confirmation = await connection.confirmTransaction(signature, "finalized");

            if (confirmation.value.err) {
                throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}\nhttps://solscan.io/tx/${signature}/`);
            } else console.log(`Transaction successful: https://solscan.io/tx/${signature}/`);
        }

    }

}

type SendSwapTransactionParams = {
    swapResponse: any,
    wallet: Keypair
}

type QuoteParams = {
    inputMint: string,
    outputMint: string,
    amount: string,
    slippageBps: string
}

type SwapResponseParams = {
    quoteResponse: any,
    publicKey: PublicKey
}

type SwapParams = {
    inputMint: string,
    outputMint: string,
    amount: string,
    slippageBps: string,
    signer: Keypair
}
