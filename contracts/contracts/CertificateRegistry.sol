// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title CertificateRegistry
 * @dev Stores SHA-256 document hashes on-chain with issuer, timestamp, and metadata.
 *      Supports role-based issuance, revocation, and a full audit event trail.
 */
contract CertificateRegistry is AccessControl, Pausable {
    // ─── Roles ───────────────────────────────────────────────────────────────
    bytes32 public constant ISSUER_ROLE  = keccak256("ISSUER_ROLE");
    bytes32 public constant AUDITOR_ROLE = keccak256("AUDITOR_ROLE");

    // ─── Data Structures ─────────────────────────────────────────────────────
    struct Certificate {
        address  issuer;          // wallet that registered this document
        uint256  issuedAt;        // block timestamp of registration
        bool     revoked;         // true if certificate has been revoked
        string   metadataURI;     // off-chain metadata (IPFS CID or URL)
        string   docType;         // e.g. "DIPLOMA", "LICENSE", "CONTRACT"
        uint256  expiresAt;       // 0 = no expiry
    }

    struct RevocationRecord {
        address  revokedBy;
        uint256  revokedAt;
        string   reason;
    }

    // ─── Storage ─────────────────────────────────────────────────────────────
    // hash → Certificate
    mapping(bytes32 => Certificate)       private _certificates;
    // hash → RevocationRecord (only set if revoked)
    mapping(bytes32 => RevocationRecord)  private _revocations;
    // track all hashes ever registered (for enumeration)
    bytes32[] private _allHashes;

    // ─── Events ──────────────────────────────────────────────────────────────
    event CertificateRegistered(
        bytes32 indexed docHash,
        address indexed issuer,
        string  docType,
        uint256 issuedAt,
        uint256 expiresAt,
        string  metadataURI
    );

    event CertificateRevoked(
        bytes32 indexed docHash,
        address indexed revokedBy,
        uint256 revokedAt,
        string  reason
    );

    event CertificateUpdated(
        bytes32 indexed docHash,
        address indexed updatedBy,
        string  newMetadataURI
    );

    // ─── Errors ──────────────────────────────────────────────────────────────
    error AlreadyRegistered(bytes32 docHash);
    error NotRegistered(bytes32 docHash);
    error AlreadyRevoked(bytes32 docHash);
    error InvalidHash();

    // ─── Constructor ─────────────────────────────────────────────────────────
    constructor(address admin) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ISSUER_ROLE, admin);
        _grantRole(AUDITOR_ROLE, admin);
    }

    // ─── Write Functions ─────────────────────────────────────────────────────

    /**
     * @notice Register a document hash on-chain.
     * @param docHash     SHA-256 hash of the document (bytes32)
     * @param docType     Document category string e.g. "DIPLOMA"
     * @param metadataURI IPFS CID or URL with additional metadata
     * @param expiresAt   Unix timestamp for expiry, 0 = never expires
     */
    function register(
        bytes32 docHash,
        string calldata docType,
        string calldata metadataURI,
        uint256 expiresAt
    ) external onlyRole(ISSUER_ROLE) whenNotPaused {
        if (docHash == bytes32(0)) revert InvalidHash();
        if (_certificates[docHash].issuedAt != 0) revert AlreadyRegistered(docHash);

        _certificates[docHash] = Certificate({
            issuer:      msg.sender,
            issuedAt:    block.timestamp,
            revoked:     false,
            metadataURI: metadataURI,
            docType:     docType,
            expiresAt:   expiresAt
        });

        _allHashes.push(docHash);

        emit CertificateRegistered(
            docHash,
            msg.sender,
            docType,
            block.timestamp,
            expiresAt,
            metadataURI
        );
    }

    /**
     * @notice Revoke a previously registered certificate.
     * @param docHash SHA-256 hash of the document
     * @param reason  Human-readable reason for revocation
     */
    function revoke(
        bytes32 docHash,
        string calldata reason
    ) external onlyRole(ISSUER_ROLE) whenNotPaused {
        if (_certificates[docHash].issuedAt == 0) revert NotRegistered(docHash);
        if (_certificates[docHash].revoked) revert AlreadyRevoked(docHash);

        _certificates[docHash].revoked = true;

        _revocations[docHash] = RevocationRecord({
            revokedBy: msg.sender,
            revokedAt: block.timestamp,
            reason:    reason
        });

        emit CertificateRevoked(docHash, msg.sender, block.timestamp, reason);
    }

    /**
     * @notice Update the metadata URI of an existing certificate.
     */
    function updateMetadata(
        bytes32 docHash,
        string calldata newMetadataURI
    ) external onlyRole(ISSUER_ROLE) whenNotPaused {
        if (_certificates[docHash].issuedAt == 0) revert NotRegistered(docHash);

        _certificates[docHash].metadataURI = newMetadataURI;
        emit CertificateUpdated(docHash, msg.sender, newMetadataURI);
    }

    // ─── Read Functions ───────────────────────────────────────────────────────

    /**
     * @notice Verify a document hash — the core public function.
     * @return cert      The certificate record
     * @return revRecord The revocation record (empty if not revoked)
     * @return status    "VALID" | "REVOKED" | "EXPIRED" | "NOT_FOUND"
     */
    function verify(bytes32 docHash)
        external
        view
        returns (
            Certificate memory cert,
            RevocationRecord memory revRecord,
            string memory status
        )
    {
        cert = _certificates[docHash];

        if (cert.issuedAt == 0) {
            return (cert, revRecord, "NOT_FOUND");
        }

        revRecord = _revocations[docHash];

        if (cert.revoked) {
            return (cert, revRecord, "REVOKED");
        }

        if (cert.expiresAt != 0 && block.timestamp > cert.expiresAt) {
            return (cert, revRecord, "EXPIRED");
        }

        return (cert, revRecord, "VALID");
    }

    /**
     * @notice Check if a hash is registered (lightweight).
     */
    function isRegistered(bytes32 docHash) external view returns (bool) {
        return _certificates[docHash].issuedAt != 0;
    }

    /**
     * @notice Get total number of registered certificates.
     */
    function totalCertificates() external view returns (uint256) {
        return _allHashes.length;
    }

    /**
     * @notice Get revocation details for a hash.
     */
    function getRevocation(bytes32 docHash)
        external
        view
        returns (RevocationRecord memory)
    {
        return _revocations[docHash];
    }

    // ─── Admin ────────────────────────────────────────────────────────────────
    function pause()   external onlyRole(DEFAULT_ADMIN_ROLE) { _pause(); }
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) { _unpause(); }
}
