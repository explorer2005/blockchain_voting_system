// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title ElectionManager
 * @dev A contract to manage multiple decentralized elections, candidate registrations, and voting.
 */
contract ElectionManager {
    address public admin;

    struct Candidate {
        string name;
        uint256 voteCount;
    }

    struct Election {
        uint256 id;
        string title;
        bool votingStarted;
        bool votingEnded;
        Candidate[] candidates;
    }

    // Mapping of Election ID to Election data
    mapping(uint256 => Election) public elections;
    
    // Mapping of electionId => voterAddress => hasVoted (Double-voting prevention per election)
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    uint256 public electionCount;

    // Events for transparency
    event ElectionCreated(uint256 electionId, string title);
    event CandidateAdded(uint256 electionId, string name, uint256 candidateIndex);
    event VotingStarted(uint256 electionId);
    event VotingEnded(uint256 electionId);
    event VoteCasted(uint256 electionId, address voter, uint256 candidateIndex);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    /**
     * @dev Create a new election with a title and a list of candidate names.
     */
    function createElection(string memory _title, string[] memory _candidateNames) public onlyAdmin {
        require(_candidateNames.length > 0, "At least one candidate required");
        uint256 _id = electionCount++;
        Election storage newElection = elections[_id];
        newElection.id = _id;
        newElection.title = _title;
        
        for (uint i = 0; i < _candidateNames.length; i++) {
            newElection.candidates.push(Candidate({
                name: _candidateNames[i],
                voteCount: 0
            }));
        }

        emit ElectionCreated(_id, _title);
    }

    /**
     * @dev Add a candidate to an existing election (before voting starts).
     */
    function addCandidate(uint256 _electionId, string memory _name) public onlyAdmin {
        require(_electionId < electionCount, "Invalid election ID");
        require(!elections[_electionId].votingStarted, "Cannot add candidates after voting started");
        
        elections[_electionId].candidates.push(Candidate({
            name: _name,
            voteCount: 0
        }));

        emit CandidateAdded(_electionId, _name, elections[_electionId].candidates.length - 1);
    }

    /**
     * @dev Start the voting phase for a specific election.
     */
    function startVoting(uint256 _electionId) public onlyAdmin {
        require(_electionId < electionCount, "Invalid election ID");
        require(!elections[_electionId].votingStarted, "Voting already started");
        require(!elections[_electionId].votingEnded, "Voting already ended");
        elections[_electionId].votingStarted = true;
        emit VotingStarted(_electionId);
    }

    /**
     * @dev End the voting phase for a specific election.
     */
    function endVoting(uint256 _electionId) public onlyAdmin {
        require(_electionId < electionCount, "Invalid election ID");
        require(elections[_electionId].votingStarted, "Voting not started");
        require(!elections[_electionId].votingEnded, "Voting already ended");
        elections[_electionId].votingEnded = true;
        emit VotingEnded(_electionId);
    }

    /**
     * @dev Cast a vote for a candidate in a specific election.
     */
    function vote(uint256 _electionId, uint256 _candidateIndex) public {
        require(_electionId < electionCount, "Invalid election ID");
        Election storage election = elections[_electionId];
        
        require(election.votingStarted, "Voting has not started");
        require(!election.votingEnded, "Voting has ended");
        require(!hasVoted[_electionId][msg.sender], "Already voted in this election");
        require(_candidateIndex < election.candidates.length, "Invalid candidate index");

        election.candidates[_candidateIndex].voteCount++;
        hasVoted[_electionId][msg.sender] = true;

        emit VoteCasted(_electionId, msg.sender, _candidateIndex);
    }

    /**
     * @dev Helper to fetch candidates for an election.
     */
    function getElection(uint256 _electionId) public view returns (
        uint256 id,
        string memory title,
        bool votingStarted,
        bool votingEnded,
        Candidate[] memory candidates
    ) {
        require(_electionId < electionCount, "Invalid election ID");
        Election storage election = elections[_electionId];
        return (
            election.id,
            election.title,
            election.votingStarted,
            election.votingEnded,
            election.candidates
        );
    }

    /**
     * @dev Get current status of an election as a string.
     */
    function getStatus(uint256 _electionId) public view returns (string memory) {
        require(_electionId < electionCount, "Invalid election ID");
        Election storage election = elections[_electionId];

        if (election.votingEnded) {
            return "ENDED";
        } else if (election.votingStarted) {
            return "ACTIVE";
        } else {
            return "UPCOMING";
        }
    }
}
