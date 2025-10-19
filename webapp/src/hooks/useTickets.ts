import { useReadContract, useWriteContract, useAccount, useWaitForTransactionReceipt } from 'wagmi';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/config/contract';
import { encryptSeatNumber } from '@/utils/fhe';
import { useToast } from '@/components/ui/use-toast';
import { useState, useEffect } from 'react';

export interface TicketData {
  seatNumber: number;
  tier: number;
  accessLevel: number;
  basePrice: bigint;
  expiry: bigint;
  benefits: number;
}

export interface TicketInfo {
  holder: string;
  status: number;
  issuedAt: bigint;
  validatedAt: bigint;
  checkedInAt: bigint;
  usedAt: bigint;
  isActive: boolean;
  isTransferable: boolean;
}

export function useTickets() {
  const { address } = useAccount();
  const { toast } = useToast();
  const [isEncrypting, setIsEncrypting] = useState(false);

  // Read holder tickets
  const { data: holderTickets, isLoading: isLoadingTickets, refetch: refetchTickets } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getUserTickets',
    args: address ? [address] : undefined,
  });

  console.log("=== User Tickets Data ===");
  console.log("Address:", address);
  console.log("Tickets:", holderTickets);
  console.log("Loading:", isLoadingTickets);

  // Get ticket info
  const getTicketInfo = (ticketId: string) => {
    return useReadContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'getTicketInfo',
      args: [ticketId as `0x${string}`],
    });
  };

  // Check if user is GateKeeper
  const { data: isGateKeeper } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'gateKeepers',
    args: address ? [address] : undefined,
  });

  // Write contract hooks
  const {
    writeContract: issueTicketWrite,
    data: issueTicketHash,
    isPending: isIssuingTicket,
    error: issueError
  } = useWriteContract();

  const {
    writeContract: transferTicketWrite,
    data: transferTicketHash,
    isPending: isTransferring,
    error: transferError
  } = useWriteContract();

  const {
    writeContract: validateTicketWrite,
    data: validateTicketHash,
    isPending: isValidating,
    error: validateError
  } = useWriteContract();

  const {
    writeContract: checkInWrite,
    data: checkInHash,
    isPending: isCheckingIn,
    error: checkInError
  } = useWriteContract();

  const {
    writeContract: markAsUsedWrite,
    data: markAsUsedHash,
    isPending: isMarkingAsUsed,
    error: markAsUsedError
  } = useWriteContract();

  const {
    writeContract: revokeTicketWrite,
    data: revokeTicketHash,
    isPending: isRevoking,
    error: revokeError
  } = useWriteContract();

  // Transaction receipts
  const { isLoading: issueTxLoading, isSuccess: issueTxSuccess } = useWaitForTransactionReceipt({
    hash: issueTicketHash,
  });

  const { isLoading: transferTxLoading, isSuccess: transferTxSuccess } = useWaitForTransactionReceipt({
    hash: transferTicketHash,
  });

  const { isLoading: validateTxLoading, isSuccess: validateTxSuccess } = useWaitForTransactionReceipt({
    hash: validateTicketHash,
  });

  // Issue ticket with FHE encryption
  const issueTicket = async (
    ticketId: string,
    holder: string,
    ticketData: TicketData,
    isTransferable: boolean = true
  ) => {
    if (!address) {
      toast({
        title: "Wallet not connected",
        description: "Please connect your wallet to issue tickets",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsEncrypting(true);

      console.log("=== Issue Ticket Debug ===");
      console.log("Ticket ID:", ticketId);
      console.log("Holder:", holder);
      console.log("Sender (msg.sender):", address);
      console.log("Ticket Data:", ticketData);

      // Encrypt only seat number for privacy
      const encryptedSeat = await encryptSeatNumber(
        ticketData.seatNumber,
        CONTRACT_ADDRESS,
        address
      );

      setIsEncrypting(false);

      console.log("Encrypted Seat Handle:", encryptedSeat.handle);
      console.log("Seat Proof:", encryptedSeat.proof);

      // Call contract - NEW SIMPLE CONTRACT
      // issueTicket(bytes32 ticketId, address holder, externalEuint32 encryptedSeat, bytes seatProof, uint8 tier, uint64 expiry)
      console.log("=== Calling Contract ===");
      console.log("Contract Address:", CONTRACT_ADDRESS);
      console.log("Function:", "issueTicket");
      console.log("Args:", [
        ticketId,
        holder,
        encryptedSeat.handle,
        encryptedSeat.proof.substring(0, 100) + "...",
        ticketData.tier,
        ticketData.expiry.toString(),
      ]);

      const result = await issueTicketWrite({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'issueTicket',
        args: [
          ticketId as `0x${string}`,
          holder as `0x${string}`,
          encryptedSeat.handle as `0x${string}`,
          encryptedSeat.proof as `0x${string}`,
          ticketData.tier,
          ticketData.expiry,
        ],
      });

      console.log("=== Transaction Submitted ===");
      console.log("Result:", result);

      toast({
        title: "Ticket Issued",
        description: "Transaction submitted successfully",
      });
    } catch (error) {
      setIsEncrypting(false);
      console.error('Error issuing ticket:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to issue ticket",
        variant: "destructive",
      });
    }
  };

  // Transfer ticket
  const transferTicket = async (ticketId: string, to: string) => {
    if (!address) {
      toast({
        title: "Wallet not connected",
        description: "Please connect your wallet to transfer tickets",
        variant: "destructive",
      });
      return;
    }

    try {
      await transferTicketWrite({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'transferTicket',
        args: [ticketId as `0x${string}`, to as `0x${string}`],
      });

      toast({
        title: "Transfer Initiated",
        description: "Transaction submitted successfully",
      });
    } catch (error) {
      console.error('Error transferring ticket:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to transfer ticket",
        variant: "destructive",
      });
    }
  };

  // Validate ticket (GateKeeper only)
  const validateTicket = async (ticketId: string) => {
    if (!address) {
      toast({
        title: "Wallet not connected",
        description: "Please connect your wallet to validate tickets",
        variant: "destructive",
      });
      return;
    }

    if (!isGateKeeper) {
      toast({
        title: "Unauthorized",
        description: "Only GateKeepers can validate tickets",
        variant: "destructive",
      });
      return;
    }

    try {
      await validateTicketWrite({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'validateTicket',
        args: [ticketId as `0x${string}`],
      });

      toast({
        title: "Validation Initiated",
        description: "Transaction submitted successfully",
      });
    } catch (error) {
      console.error('Error validating ticket:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to validate ticket",
        variant: "destructive",
      });
    }
  };

  // Check in ticket
  const checkInTicket = async (ticketId: string) => {
    if (!address || !isGateKeeper) {
      toast({
        title: "Unauthorized",
        description: "Only GateKeepers can check in tickets",
        variant: "destructive",
      });
      return;
    }

    try {
      await checkInWrite({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'checkIn',
        args: [ticketId as `0x${string}`],
      });

      toast({
        title: "Check-in Initiated",
        description: "Transaction submitted successfully",
      });
    } catch (error) {
      console.error('Error checking in ticket:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to check in ticket",
        variant: "destructive",
      });
    }
  };

  // Mark ticket as used
  const markTicketAsUsed = async (ticketId: string) => {
    if (!address || !isGateKeeper) {
      toast({
        title: "Unauthorized",
        description: "Only GateKeepers can mark tickets as used",
        variant: "destructive",
      });
      return;
    }

    try {
      await markAsUsedWrite({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'markAsUsed',
        args: [ticketId as `0x${string}`],
      });

      toast({
        title: "Marked as Used",
        description: "Transaction submitted successfully",
      });
    } catch (error) {
      console.error('Error marking ticket as used:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to mark ticket as used",
        variant: "destructive",
      });
    }
  };

  // Revoke ticket
  const revokeTicket = async (ticketId: string) => {
    if (!address) {
      toast({
        title: "Wallet not connected",
        description: "Please connect your wallet to revoke tickets",
        variant: "destructive",
      });
      return;
    }

    try {
      await revokeTicketWrite({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'revokeTicket',
        args: [ticketId as `0x${string}`],
      });

      toast({
        title: "Revoke Initiated",
        description: "Transaction submitted successfully",
      });
    } catch (error) {
      console.error('Error revoking ticket:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to revoke ticket",
        variant: "destructive",
      });
    }
  };

  return {
    // Data
    holderTickets: (holderTickets as string[]) || [],
    isLoadingTickets,
    isGateKeeper: isGateKeeper as boolean || false,

    // Functions
    issueTicket,
    transferTicket,
    validateTicket,
    checkInTicket,
    markTicketAsUsed,
    revokeTicket,
    getTicketInfo,
    refetchTickets,

    // States
    isEncrypting,
    isIssuingTicket: isIssuingTicket || issueTxLoading,
    isTransferring: isTransferring || transferTxLoading,
    isValidating: isValidating || validateTxLoading,
    isCheckingIn,
    isMarkingAsUsed,
    isRevoking,

    // Success states
    issueTxSuccess,
    transferTxSuccess,
    validateTxSuccess,

    // Errors
    issueError,
    transferError,
    validateError,
    checkInError,
    markAsUsedError,
    revokeError,
  };
}