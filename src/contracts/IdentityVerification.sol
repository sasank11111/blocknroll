// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IdentityVerification
 * @dev A contract for blockchain-based identity verification
 */
contract IdentityVerification {
    // Struct to store document information
    struct Document {
        address uploader;
        string documentType;
        uint256 timestamp;
        bool isVerified;
        address verifier;
        uint256 verificationTimestamp;
    }

    // Struct to store user identity information
    struct Identity {
        bool exists;
        bool isVerified;
        address[] verifiers;
        string[] documentHashes;
        uint256 lastUpdated;
    }

    // Mapping from document hash to Document struct
    mapping(string => Document) private documents;
    
    // Mapping from user address to Identity struct
    mapping(address => Identity) private identities;
    
    // Mapping of authorized verifiers
    mapping(address => bool) private authorizedVerifiers;

    // Events
    event DocumentUploaded(string indexed documentHash, string documentType, address uploader);
    event DocumentVerified(string indexed documentHash, address verifier);
    event IdentityVerified(address indexed user, address verifier);
    event VerifierAdded(address verifier);
    event VerifierRemoved(address verifier);

    // Modifiers
    modifier onlyVerifier() {
        require(authorizedVerifiers[msg.sender], "Not authorized as a verifier");
        _;
    }

    modifier documentExists(string memory _documentHash) {
        require(documents[_documentHash].uploader != address(0), "Document does not exist");
        _;
    }

    modifier identityExists(address _user) {
        require(identities[_user].exists, "Identity does not exist");
        _;
    }

    // Constructor
    constructor() {
        // Set contract deployer as the first verifier
        authorizedVerifiers[msg.sender] = true;
        emit VerifierAdded(msg.sender);
    }

    /**
     * @dev Upload a document hash to the blockchain
     * @param _documentHash The hash of the document
     * @param _documentType The type of the document (e.g., "passport", "national_id")
     */
    function uploadDocument(string memory _documentHash, string memory _documentType) external {
        require(bytes(_documentHash).length > 0, "Document hash cannot be empty");
        require(bytes(_documentType).length > 0, "Document type cannot be empty");
        require(documents[_documentHash].uploader == address(0), "Document already exists");
        
        // Store document information
        documents[_documentHash] = Document({
            uploader: msg.sender,
            documentType: _documentType,
            timestamp: block.timestamp,
            isVerified: false,
            verifier: address(0),
            verificationTimestamp: 0
        });
        
        // Create identity if it doesn't exist
        if (!identities[msg.sender].exists) {
            identities[msg.sender].exists = true;
            identities[msg.sender].isVerified = false;
            identities[msg.sender].lastUpdated = block.timestamp;
        }
        
        // Add document hash to user's documents
        identities[msg.sender].documentHashes.push(_documentHash);
        identities[msg.sender].lastUpdated = block.timestamp;
        
        emit DocumentUploaded(_documentHash, _documentType, msg.sender);
    }

    /**
     * @dev Verify a document
     * @param _documentHash The hash of the document to verify
     */
    function verifyDocument(string memory _documentHash) external onlyVerifier documentExists(_documentHash) {
        Document storage document = documents[_documentHash];
        require(!document.isVerified, "Document already verified");
        require(document.uploader != msg.sender, "Cannot verify own document");
        
        // Update document verification status
        document.isVerified = true;
        document.verifier = msg.sender;
        document.verificationTimestamp = block.timestamp;
        
        emit DocumentVerified(_documentHash, msg.sender);
    }

    /**
     * @dev Verify a user's identity
     * @param _user The address of the user to verify
     */
    function verifyIdentity(address _user) external onlyVerifier identityExists(_user) {
        Identity storage identity = identities[_user];
        require(_user != msg.sender, "Cannot verify own identity");
        
        // Check if this verifier has already verified this identity
        bool alreadyVerified = false;
        for (uint i = 0; i < identity.verifiers.length; i++) {
            if (identity.verifiers[i] == msg.sender) {
                alreadyVerified = true;
                break;
            }
        }
        
        if (!alreadyVerified) {
            identity.verifiers.push(msg.sender);
        }
        
        // If this is the first verifier, mark the identity as verified
        if (!identity.isVerified && identity.verifiers.length > 0) {
            identity.isVerified = true;
        }
        
        identity.lastUpdated = block.timestamp;
        
        emit IdentityVerified(_user, msg.sender);
    }

    /**
     * @dev Add a new verifier
     * @param _verifier The address of the new verifier
     */
    function addVerifier(address _verifier) external onlyVerifier {
        require(_verifier != address(0), "Invalid verifier address");
        require(!authorizedVerifiers[_verifier], "Already a verifier");
        
        authorizedVerifiers[_verifier] = true;
        emit VerifierAdded(_verifier);
    }

    /**
     * @dev Remove a verifier
     * @param _verifier The address of the verifier to remove
     */
    function removeVerifier(address _verifier) external onlyVerifier {
        require(_verifier != msg.sender, "Cannot remove self");
        require(authorizedVerifiers[_verifier], "Not a verifier");
        
        authorizedVerifiers[_verifier] = false;
        emit VerifierRemoved(_verifier);
    }

    /**
     * @dev Check if an address is an authorized verifier
     * @param _address The address to check
     * @return bool True if the address is an authorized verifier
     */
    function isVerifier(address _address) external view returns (bool) {
        return authorizedVerifiers[_address];
    }

    /**
     * @dev Check if a user's identity is verified
     * @param _user The address of the user to check
     * @return bool True if the user's identity is verified
     */
    function isIdentityVerified(address _user) external view returns (bool) {
        return identities[_user].isVerified;
    }

    /**
     * @dev Get document details
     * @param _documentHash The hash of the document
     * @return uploader The address of the document uploader
     * @return documentType The type of the document
     * @return timestamp The timestamp when the document was uploaded
     * @return isVerified Whether the document is verified
     * @return verifier The address of the verifier (if verified)
     * @return verificationTimestamp The timestamp when the document was verified
     */
    function getDocumentDetails(string memory _documentHash) external view documentExists(_documentHash) returns (
        address uploader,
        string memory documentType,
        uint256 timestamp,
        bool isVerified,
        address verifier,
        uint256 verificationTimestamp
    ) {
        Document storage document = documents[_documentHash];
        return (
            document.uploader,
            document.documentType,
            document.timestamp,
            document.isVerified,
            document.verifier,
            document.verificationTimestamp
        );
    }

    /**
     * @dev Get user identity details
     * @param _user The address of the user
     * @return exists Whether the identity exists
     * @return isVerified Whether the identity is verified
     * @return verifiersCount The number of verifiers who have verified this identity
     * @return documentsCount The number of documents uploaded by this user
     * @return lastUpdated The timestamp when the identity was last updated
     */
    function getIdentityDetails(address _user) external view returns (
        bool exists,
        bool isVerified,
        uint256 verifiersCount,
        uint256 documentsCount,
        uint256 lastUpdated
    ) {
        Identity storage identity = identities[_user];
        return (
            identity.exists,
            identity.isVerified,
            identity.verifiers.length,
            identity.documentHashes.length,
            identity.lastUpdated
        );
    }

    /**
     * @dev Get a user's document hashes
     * @param _user The address of the user
     * @return An array of document hashes uploaded by the user
     */
    function getUserDocuments(address _user) external view identityExists(_user) returns (string[] memory) {
        return identities[_user].documentHashes;
    }

    /**
     * @dev Get a user's verifiers
     * @param _user The address of the user
     * @return An array of verifier addresses who have verified this user
     */
    function getUserVerifiers(address _user) external view identityExists(_user) returns (address[] memory) {
        return identities[_user].verifiers;
    }
}
