// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Voting {
    struct Candidate {
        string name;
        uint voteCount;
    }

    address public admin;
    bool public votingStarted;
    bool public votingEnded;

    mapping(address => bool) public hasVoted;
    Candidate[] public candidates;

    event VoteCasted(address voter, uint candidateIndex);

    constructor(string[] memory candidateNames) {
        admin = msg.sender;

        for (uint i = 0; i < candidateNames.length; i++) {
            candidates.push(Candidate(candidateNames[i], 0));
        }
    }

    function startVoting() public {
        require(msg.sender == admin, "Only admin can start voting");
        votingStarted = true;
    }

    function vote(uint index) public {
        require(votingStarted, "Voting not started");
        require(!hasVoted[msg.sender], "Already voted");
        require(index < candidates.length, "Invalid candidate");

        candidates[index].voteCount++;
        hasVoted[msg.sender] = true;

        emit VoteCasted(msg.sender, index);
    }

    function endVoting() public {
        require(msg.sender == admin, "Only admin");
        votingEnded = true;
    }

    function getCandidates() public view returns (Candidate[] memory) {
        return candidates;
    }
}