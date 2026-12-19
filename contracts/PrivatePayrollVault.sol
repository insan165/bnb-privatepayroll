// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title PrivatePayrollVault
/// @notice Fixed-denomination payroll notes for BNB Chain.
/// @dev An employer funds notes identified only by a hash commitment
///      (keccak256 of a random secret). The public chain sees denominations
///      and commitments, never employee names or who a note belongs to.
///      An employee redeems a note to any fresh address by revealing the
///      secret; the fixed denomination puts the redemption in an anonymity
///      set with every other note of the same size. Selective disclosure:
///      the employer shares the off-chain batch manifest (the "view key")
///      with an auditor, who can recompute every commitment and verify
///      funding/redemption on-chain without the manifest ever being public.
///      For mainnet amounts, pair this registry with Hinkal shielded
///      transfers so even denominations and links stay hidden (see README).
contract PrivatePayrollVault {
    struct Note {
        uint256 denomination; // wei
        address employer;
        uint64 expiry;
        bool spent;
    }

    mapping(bytes32 => Note) public notes;
    uint256 public totalFunded;
    uint256 public totalRedeemed;
    uint256 public noteCount;

    event BatchFunded(address indexed employer, bytes32 indexed manifestHash, uint256 noteCount, uint256 totalWei, uint64 expiry);
    event NoteFunded(bytes32 indexed commitment, uint256 denomination, uint64 expiry);
    event NoteRedeemed(bytes32 indexed commitment, address indexed recipient, uint256 denomination);
    event NoteReclaimed(bytes32 indexed commitment, address indexed employer, uint256 denomination);

    error EmptyBatch();
    error LengthMismatch();
    error ZeroDenomination();
    error WrongValue(uint256 expected, uint256 sent);
    error DuplicateCommitment(bytes32 commitment);
    error UnknownNote();
    error AlreadySpent();
    error Expired();
    error NotExpired();
    error NotEmployer();
    error ZeroRecipient();
    error TransferFailed();

    /// @notice Fund a payroll batch. `commitments[i] = keccak256(secret_i)`.
    /// @param manifestHash Hash of the off-chain manifest (names+amounts).
    ///        Only the hash is public; the manifest is the auditor view key.
    function fundBatch(bytes32 manifestHash, bytes32[] calldata commitments, uint256[] calldata denominations, uint64 expiry) external payable {
        if (commitments.length == 0) revert EmptyBatch();
        if (commitments.length != denominations.length) revert LengthMismatch();
        if (expiry <= block.timestamp) revert Expired();
        uint256 total;
        for (uint256 i = 0; i < commitments.length; i++) {
            if (denominations[i] == 0) revert ZeroDenomination();
            if (notes[commitments[i]].denomination != 0) revert DuplicateCommitment(commitments[i]);
            total += denominations[i];
        }
        if (msg.value != total) revert WrongValue(total, msg.value);
        for (uint256 i = 0; i < commitments.length; i++) {
            notes[commitments[i]] = Note(denominations[i], msg.sender, expiry, false);
            emit NoteFunded(commitments[i], denominations[i], expiry);
        }
        totalFunded += total;
        noteCount += commitments.length;
        emit BatchFunded(msg.sender, manifestHash, commitments.length, total, expiry);
    }

    /// @notice Redeem a note to any address (use a fresh one) with its secret.
    function redeem(bytes32 secret, address recipient) external {
        if (recipient == address(0)) revert ZeroRecipient();
        bytes32 commitment = keccak256(abi.encodePacked(secret));
        Note storage note = notes[commitment];
        if (note.denomination == 0) revert UnknownNote();
        if (note.spent) revert AlreadySpent();
        if (block.timestamp > note.expiry) revert Expired();
        note.spent = true;
        totalRedeemed += note.denomination;
        (bool ok, ) = recipient.call{value: note.denomination}("");
        if (!ok) revert TransferFailed();
        emit NoteRedeemed(commitment, recipient, note.denomination);
    }

    /// @notice Employer reclaims an unredeemed note after expiry.
    function reclaim(bytes32 secret) external {
        bytes32 commitment = keccak256(abi.encodePacked(secret));
        Note storage note = notes[commitment];
        if (note.denomination == 0) revert UnknownNote();
        if (note.spent) revert AlreadySpent();
        if (msg.sender != note.employer) revert NotEmployer();
        if (block.timestamp <= note.expiry) revert NotExpired();
        note.spent = true;
        (bool ok, ) = msg.sender.call{value: note.denomination}("");
        if (!ok) revert TransferFailed();
        emit NoteReclaimed(commitment, msg.sender, note.denomination);
    }

    /// @notice Auditor helper: check a commitment from a disclosed manifest.
    function noteStatus(bytes32 commitment) external view returns (uint256 denomination, address employer, uint64 expiry, bool spent) {
        Note storage n = notes[commitment];
        return (n.denomination, n.employer, n.expiry, n.spent);
    }
}
