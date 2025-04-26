// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract IdentityManager {
    struct Identity {
        address owner;
        bytes32 dataHash;
        bool isVerified;
        mapping(address => bool) verifiers;
    }

    mapping(address => Identity) public identities;
    mapping(address => bool) public verifiers;

    event IdentityCreated(address indexed owner, bytes32 dataHash);
    event IdentityVerified(address indexed owner, address indexed verifier);

    modifier onlyVerifier() {
        require(verifiers[msg.sender], "Not authorized as verifier");
        _;
    }

    modifier onlyIdentityOwner(address _owner) {
        require(msg.sender == _owner, "Not the identity owner");
        _;
    }

    constructor() {
        verifiers[msg.sender] = true; // Contract deployer is the first verifier
    }

    function createIdentity(bytes32 _dataHash) external {
        require(identities[msg.sender].owner == address(0), "Identity already exists");
        
        Identity storage newIdentity = identities[msg.sender];
        newIdentity.owner = msg.sender;
        newIdentity.dataHash = _dataHash;
        newIdentity.isVerified = false;

        emit IdentityCreated(msg.sender, _dataHash);
    }

    function verifyIdentity(address _owner) external onlyVerifier {
        require(identities[_owner].owner != address(0), "Identity does not exist");
        require(!identities[_owner].isVerified, "Identity already verified");

        identities[_owner].isVerified = true;
        identities[_owner].verifiers[msg.sender] = true;

        emit IdentityVerified(_owner, msg.sender);
    }

    function updateIdentity(bytes32 _newDataHash) external {
        require(identities[msg.sender].owner != address(0), "Identity does not exist");
        identities[msg.sender].dataHash = _newDataHash;
        identities[msg.sender].isVerified = false;
    }

    function addVerifier(address _verifier) external onlyVerifier {
        verifiers[_verifier] = true;
    }

    function removeVerifier(address _verifier) external onlyVerifier {
        require(_verifier != msg.sender, "Cannot remove self as verifier");
        verifiers[_verifier] = false;
    }

    function isIdentityVerified(address _owner) external view returns (bool) {
        return identities[_owner].isVerified;
    }

    function getIdentityHash(address _owner) external view returns (bytes32) {
        require(identities[_owner].owner != address(0), "Identity does not exist");
        return identities[_owner].dataHash;
    }
} 