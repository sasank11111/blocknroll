// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DocumentVerification {
    struct Document {
        string documentHash;
        string documentType;
        uint256 timestamp;
        address uploader;
        bool isVerified;
        address verifier;
    }

    // Mapping from document hash to Document struct
    mapping(string => Document) private documents;
    
    // Mapping from user address to their document hashes
    mapping(address => string[]) public userDocuments;

    // Events
    event DocumentStored(string indexed documentHash, string documentType, address uploader);
    event DocumentVerified(string indexed documentHash, address verifier);

    // Store a new document hash
    function storeDocumentHash(string memory _documentHash, string memory _documentType) public {
        require(bytes(_documentHash).length > 0, "Document hash cannot be empty");
        require(bytes(_documentType).length > 0, "Document type cannot be empty");
        
        documents[_documentHash] = Document({
            documentHash: _documentHash,
            documentType: _documentType,
            timestamp: block.timestamp,
            uploader: msg.sender,
            isVerified: false,
            verifier: address(0)
        });

        userDocuments[msg.sender].push(_documentHash);

        emit DocumentStored(_documentHash, _documentType, msg.sender);
    }

    // Verify a document
    function verifyDocument(string memory _documentHash) public {
        require(bytes(_documentHash).length > 0, "Document hash cannot be empty");
        require(documents[_documentHash].uploader != address(0), "Document does not exist");
        require(!documents[_documentHash].isVerified, "Document already verified");
        require(documents[_documentHash].uploader != msg.sender, "Uploader cannot verify own document");

        documents[_documentHash].isVerified = true;
        documents[_documentHash].verifier = msg.sender;

        emit DocumentVerified(_documentHash, msg.sender);
    }

    // Get document details
    function getDocument(string memory _documentHash) public view returns (Document memory) {
        require(bytes(_documentHash).length > 0, "Document hash cannot be empty");
        require(documents[_documentHash].uploader != address(0), "Document does not exist");
        return documents[_documentHash];
    }

    // Get all documents for a user
    function getUserDocuments(address _user) public view returns (string[] memory) {
        return userDocuments[_user];
    }

    // Check if a document is verified
    function isDocumentVerified(string memory _documentHash) public view returns (bool) {
        require(bytes(_documentHash).length > 0, "Document hash cannot be empty");
        return documents[_documentHash].isVerified;
    }
} 