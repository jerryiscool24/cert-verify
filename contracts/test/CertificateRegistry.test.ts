import { expect } from "chai";
import hre from "hardhat";
import crypto from "crypto";
import type { CertificateRegistry } from "../types/ethers-contracts/CertificateRegistry.js";
import type { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/types";
import type { NetworkConnection } from "hardhat/types/network";
import { anyValue } from "@nomicfoundation/hardhat-ethers-chai-matchers/withArgs";

// Helper: create a bytes32 SHA-256 hash from a string (simulates hashing a file)
function sha256Bytes32(content: string): string {
  const hash = crypto.createHash("sha256").update(content).digest("hex");
  return "0x" + hash;
}

describe("CertificateRegistry", function () {
  let conn: NetworkConnection;
  let registry: CertificateRegistry;
  let admin: HardhatEthersSigner;
  let issuer: HardhatEthersSigner;
  let issuer2: HardhatEthersSigner;
  let stranger: HardhatEthersSigner;

  // Sample document hashes (simulating real file hashes)
  const HASH_DIPLOMA    = sha256Bytes32("University Diploma - Alice Johnson - 2024");
  const HASH_LICENSE    = sha256Bytes32("Professional License - Bob Smith - 2024");
  const HASH_CONTRACT   = sha256Bytes32("Service Contract - Acme Corp - Q1 2024");

  const META_DIPLOMA    = "ipfs://QmDiploma123";
  const META_LICENSE    = "ipfs://QmLicense456";

  beforeEach(async function () {
    conn = await hre.network.connect();
    [admin, issuer, issuer2, stranger] = await conn.ethers.getSigners();

    const Registry = await conn.ethers.getContractFactory("CertificateRegistry");
    registry = await Registry.deploy(admin.address);
    await registry.waitForDeployment();

    // Grant ISSUER_ROLE to issuer wallet
    const ISSUER_ROLE: string = await registry.ISSUER_ROLE();
    await registry.connect(admin).grantRole(ISSUER_ROLE, issuer.address);
  });

  // ─── Registration ──────────────────────────────────────────────────────────

  describe("Registration", function () {
    it("should register a document hash successfully", async function () {
      await expect(
        registry.connect(issuer).register(HASH_DIPLOMA, "DIPLOMA", META_DIPLOMA, 0)
      ).to.emit(registry, "CertificateRegistered")
        .withArgs(HASH_DIPLOMA, issuer.address, "DIPLOMA", anyValue, 0, META_DIPLOMA);

      expect(await registry.isRegistered(HASH_DIPLOMA)).to.equal(true);
      expect(await registry.totalCertificates()).to.equal(1);
    });

    it("should store correct issuer and metadata", async function () {
      await registry.connect(issuer).register(HASH_DIPLOMA, "DIPLOMA", META_DIPLOMA, 0);

      const [cert, , status] = await registry.verify(HASH_DIPLOMA);
      expect(cert.issuer).to.equal(issuer.address);
      expect(cert.metadataURI).to.equal(META_DIPLOMA);
      expect(cert.docType).to.equal("DIPLOMA");
      expect(status).to.equal("VALID");
    });

    it("should support document expiry", async function () {
      const futureTs = Math.floor(Date.now() / 1000) + 86400; // +1 day
      await registry.connect(issuer).register(HASH_DIPLOMA, "LICENSE", META_LICENSE, futureTs);

      const [cert, , status] = await registry.verify(HASH_DIPLOMA);
      expect(cert.expiresAt).to.equal(futureTs);
      expect(status).to.equal("VALID");
    });

    it("should reject duplicate hash registration", async function () {
      await registry.connect(issuer).register(HASH_DIPLOMA, "DIPLOMA", META_DIPLOMA, 0);

      await expect(
        registry.connect(issuer).register(HASH_DIPLOMA, "DIPLOMA", META_DIPLOMA, 0)
      ).to.be.revertedWithCustomError(registry, "AlreadyRegistered");
    });

    it("should reject zero hash", async function () {
      await expect(
        registry.connect(issuer).register(conn.ethers.ZeroHash, "DIPLOMA", META_DIPLOMA, 0)
      ).to.be.revertedWithCustomError(registry, "InvalidHash");
    });

    it("should reject registration from non-issuer", async function () {
      await expect(
        registry.connect(stranger).register(HASH_DIPLOMA, "DIPLOMA", META_DIPLOMA, 0)
      ).to.revert(conn.ethers);
    });

    it("should register multiple documents", async function () {
      await registry.connect(issuer).register(HASH_DIPLOMA,  "DIPLOMA",  META_DIPLOMA,  0);
      await registry.connect(issuer).register(HASH_LICENSE,  "LICENSE",  META_LICENSE,  0);
      await registry.connect(issuer).register(HASH_CONTRACT, "CONTRACT", "ipfs://QmC",  0);

      expect(await registry.totalCertificates()).to.equal(3);
    });
  });

  // ─── Verification ──────────────────────────────────────────────────────────

  describe("Verification", function () {
    beforeEach(async function () {
      await registry.connect(issuer).register(HASH_DIPLOMA, "DIPLOMA", META_DIPLOMA, 0);
    });

    it("should return VALID for a registered certificate", async function () {
      const [, , status] = await registry.verify(HASH_DIPLOMA);
      expect(status).to.equal("VALID");
    });

    it("should return NOT_FOUND for unregistered hash", async function () {
      const unknownHash = sha256Bytes32("some random unknown document");
      const [, , status] = await registry.verify(unknownHash);
      expect(status).to.equal("NOT_FOUND");
    });

    it("should return EXPIRED for expired certificate", async function () {
      const pastTs = Math.floor(Date.now() / 1000) - 1; // already expired
      await registry.connect(issuer).register(HASH_LICENSE, "LICENSE", META_LICENSE, pastTs);

      const [, , status] = await registry.verify(HASH_LICENSE);
      expect(status).to.equal("EXPIRED");
    });

    it("should be callable by anyone (public read)", async function () {
      const [, , status] = await registry.connect(stranger).verify(HASH_DIPLOMA);
      expect(status).to.equal("VALID");
    });
  });

  // ─── Revocation ────────────────────────────────────────────────────────────

  describe("Revocation", function () {
    beforeEach(async function () {
      await registry.connect(issuer).register(HASH_DIPLOMA, "DIPLOMA", META_DIPLOMA, 0);
    });

    it("should revoke a certificate and emit event", async function () {
      await expect(
        registry.connect(issuer).revoke(HASH_DIPLOMA, "Fraudulent credential")
      ).to.emit(registry, "CertificateRevoked")
        .withArgs(HASH_DIPLOMA, issuer.address, anyValue, "Fraudulent credential");
    });

    it("should return REVOKED status after revocation", async function () {
      await registry.connect(issuer).revoke(HASH_DIPLOMA, "Fraudulent credential");

      const [, , status] = await registry.verify(HASH_DIPLOMA);
      expect(status).to.equal("REVOKED");
    });

    it("should store revocation reason and revoker", async function () {
      await registry.connect(issuer).revoke(HASH_DIPLOMA, "Student expelled");

      const rev = await registry.getRevocation(HASH_DIPLOMA);
      expect(rev.reason).to.equal("Student expelled");
      expect(rev.revokedBy).to.equal(issuer.address);
    });

    it("should reject double revocation", async function () {
      await registry.connect(issuer).revoke(HASH_DIPLOMA, "First revocation");
      await expect(
        registry.connect(issuer).revoke(HASH_DIPLOMA, "Second revocation")
      ).to.be.revertedWithCustomError(registry, "AlreadyRevoked");
    });

    it("should reject revocation of unregistered hash", async function () {
      await expect(
        registry.connect(issuer).revoke(HASH_CONTRACT, "Unknown")
      ).to.be.revertedWithCustomError(registry, "NotRegistered");
    });

    it("should reject revocation from non-issuer", async function () {
      await expect(
        registry.connect(stranger).revoke(HASH_DIPLOMA, "Hack attempt")
      ).to.revert(conn.ethers);
    });
  });

  // ─── Access Control ────────────────────────────────────────────────────────

  describe("Access Control", function () {
    it("admin can grant ISSUER_ROLE to new wallet", async function () {
      const ISSUER_ROLE: string = await registry.ISSUER_ROLE();
      await registry.connect(admin).grantRole(ISSUER_ROLE, issuer2.address);

      // issuer2 can now register
      await expect(
        registry.connect(issuer2).register(HASH_DIPLOMA, "DIPLOMA", META_DIPLOMA, 0)
      ).to.emit(registry, "CertificateRegistered");
    });

    it("admin can revoke ISSUER_ROLE", async function () {
      const ISSUER_ROLE: string = await registry.ISSUER_ROLE();
      await registry.connect(admin).revokeRole(ISSUER_ROLE, issuer.address);

      await expect(
        registry.connect(issuer).register(HASH_DIPLOMA, "DIPLOMA", META_DIPLOMA, 0)
      ).to.revert(conn.ethers);
    });
  });

  // ─── Pause ─────────────────────────────────────────────────────────────────

  describe("Pause / Unpause", function () {
    it("admin can pause and block writes", async function () {
      await registry.connect(admin).pause();
      await expect(
        registry.connect(issuer).register(HASH_DIPLOMA, "DIPLOMA", META_DIPLOMA, 0)
      ).to.revert(conn.ethers);
    });

    it("admin can unpause to resume writes", async function () {
      await registry.connect(admin).pause();
      await registry.connect(admin).unpause();
      await expect(
        registry.connect(issuer).register(HASH_DIPLOMA, "DIPLOMA", META_DIPLOMA, 0)
      ).to.emit(registry, "CertificateRegistered");
    });
  });
});
