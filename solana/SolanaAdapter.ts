import { Connection, clusterApiUrl, PublicKey } from "@solana/web3.js";
import bs58 from "bs58";
import nacl from "tweetnacl";

export class SolanaAdapter {
  connectionDevnet: Connection | null = null;

  connectionMainnet: Connection | null = null;

  constructor() {
    this.connectionDevnet = new Connection(
      clusterApiUrl("devnet"),
      "confirmed"
    );
    this.connectionMainnet = new Connection(
      clusterApiUrl("mainnet-beta"),
      "confirmed"
    );
  }

  getMainConnection() {
    return this.connectionMainnet;
  }
  getDevnetConnection() {
    return this.connectionDevnet;
  }

  verifySignature(publickey: string, message: string, signature: string) {
    try {
      const publicKeyBytes = bs58.decode(publickey);
      const messageBytes = new TextEncoder().encode(message);
      const signatureBytes = Buffer.from(signature, "base64");

      const isValid = nacl.sign.detached.verify(
        messageBytes,
        signatureBytes,
        publicKeyBytes
      );

      return isValid;
    } catch (error) {
      throw error;
    }
  }
}
