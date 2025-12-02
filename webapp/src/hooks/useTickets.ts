import { useReadContract, useWriteContract, useAccount, useWaitForTransactionReceipt } from 'wagmi';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/config/contract';
import { encryptSeatNumber } from '@/utils/fhe';
import { useState, useEffect } from 'react';
import {
  toastTxPending,
  toastTxSuccess,
  toastTxError,
  toastUserRejected,
  toastEncrypting,
  dismissEncryptingToast,
  toastError
} from '@/lib/toast-utils';

export interface TicketData {
  seatNumber: number;
  tier: number;
  accessLevel?: number;
  basePrice?: bigint;
  expiry: bigint;
  benefits?: number;
}

export interface TicketInfo {
  holder: string;
  tier: number;
  expiry: bigint;
  isActive: boolean;
  isTransferable: boolean;
  issuedAt: bigint;
}

export function useTickets() {
  const { address } = useAccount();
  const [isEncrypting, setIsEncrypting] = useState(false);

  // Read holder tickets
  const { data: holderTickets, isLoading: isLoadingTickets, refetch: refetchTickets } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getUserTickets',
    args: address ? [address] : undefined,
  });

  // Get ticket info helper
  const getTicketInfo = (ticketId: string) => {
    return useReadContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'getTicketInfo',
      args: [ticketId as `0x${string}`],
    });
  };

  // Write contract hooks - Issue Ticket
  const {
    writeContract: issueTicketWrite,
    data: issueTicketHash,
    isPending: isIssuingTicketPending,
    error: issueWriteError,
  } = useWriteContract();

  // Write contract hooks - Revoke Ticket
  const {
    writeContract: revokeTicketWrite,
    data: revokeTicketHash,
    isPending: isRevokingPending,
    error: revokeWriteError,
  } = useWriteContract();

  // Write contract hooks - Transfer Ticket
  const {
    writeContract: transferTicketWrite,
    data: transferTicketHash,
    isPending: isTransferringPending,
    error: transferWriteError,
  } = useWriteContract();

  // Transaction receipts with error handling
  const {
    isLoading: issueTxLoading,
    isSuccess: issueTxSuccess,
    isError: issueTxError,
    error: issueTxReceiptError
  } = useWaitForTransactionReceipt({
    hash: issueTicketHash,
  });

  const {
    isLoading: revokeTxLoading,
    isSuccess: revokeTxSuccess,
    isError: revokeTxError,
    error: revokeTxReceiptError
  } = useWaitForTransactionReceipt({
    hash: revokeTicketHash,
  });

  const {
    isLoading: transferTxLoading,
    isSuccess: transferTxSuccess,
    isError: transferTxError,
    error: transferTxReceiptError
  } = useWaitForTransactionReceipt({
    hash: transferTicketHash,
  });

  // === Toast notifications for Issue Ticket ===
  useEffect(() => {
    if (issueTicketHash && issueTxLoading) {
      toastTxPending(issueTicketHash, "Booking ticket...");
    }
  }, [issueTicketHash, issueTxLoading]);

  useEffect(() => {
    if (issueTicketHash && issueTxSuccess) {
      toastTxSuccess(issueTicketHash, "Ticket booked successfully!");
      refetchTickets();
    }
  }, [issueTicketHash, issueTxSuccess, refetchTickets]);

  useEffect(() => {
    if (issueTicketHash && issueTxError) {
      toastTxError(issueTicketHash, issueTxReceiptError || new Error("Transaction failed"));
    }
  }, [issueTicketHash, issueTxError, issueTxReceiptError]);

  useEffect(() => {
    if (issueWriteError) {
      if (issueWriteError.message?.includes("User denied") || issueWriteError.message?.includes("user rejected")) {
        toastUserRejected();
      } else {
        toastTxError(undefined, issueWriteError);
      }
    }
  }, [issueWriteError]);

  // === Toast notifications for Revoke Ticket ===
  useEffect(() => {
    if (revokeTicketHash && revokeTxLoading) {
      toastTxPending(revokeTicketHash, "Revoking ticket...");
    }
  }, [revokeTicketHash, revokeTxLoading]);

  useEffect(() => {
    if (revokeTicketHash && revokeTxSuccess) {
      toastTxSuccess(revokeTicketHash, "Ticket revoked successfully!");
      refetchTickets();
    }
  }, [revokeTicketHash, revokeTxSuccess, refetchTickets]);

  useEffect(() => {
    if (revokeTicketHash && revokeTxError) {
      toastTxError(revokeTicketHash, revokeTxReceiptError || new Error("Transaction failed"));
    }
  }, [revokeTicketHash, revokeTxError, revokeTxReceiptError]);

  useEffect(() => {
    if (revokeWriteError) {
      if (revokeWriteError.message?.includes("User denied") || revokeWriteError.message?.includes("user rejected")) {
        toastUserRejected();
      } else {
        toastTxError(undefined, revokeWriteError);
      }
    }
  }, [revokeWriteError]);

  // === Toast notifications for Transfer Ticket ===
  useEffect(() => {
    if (transferTicketHash && transferTxLoading) {
      toastTxPending(transferTicketHash, "Transferring ticket...");
    }
  }, [transferTicketHash, transferTxLoading]);

  useEffect(() => {
    if (transferTicketHash && transferTxSuccess) {
      toastTxSuccess(transferTicketHash, "Ticket transferred successfully!");
      refetchTickets();
    }
  }, [transferTicketHash, transferTxSuccess, refetchTickets]);

  useEffect(() => {
    if (transferTicketHash && transferTxError) {
      toastTxError(transferTicketHash, transferTxReceiptError || new Error("Transaction failed"));
    }
  }, [transferTicketHash, transferTxError, transferTxReceiptError]);

  useEffect(() => {
    if (transferWriteError) {
      if (transferWriteError.message?.includes("User denied") || transferWriteError.message?.includes("user rejected")) {
        toastUserRejected();
      } else {
        toastTxError(undefined, transferWriteError);
      }
    }
  }, [transferWriteError]);

  // Issue ticket with FHE encryption
  const issueTicket = async (
    ticketId: string,
    holder: string,
    ticketData: TicketData
  ) => {
    if (!address) {
      toastError("Wallet not connected", "Please connect your wallet to issue tickets");
      return;
    }

    let encryptingToastId: string | number | undefined;

    try {
      setIsEncrypting(true);
      encryptingToastId = toastEncrypting();

      console.log("=== Issue Ticket Debug ===");
      console.log("Ticket ID:", ticketId);
      console.log("Holder:", holder);
      console.log("Seat Number:", ticketData.seatNumber);
      console.log("Tier:", ticketData.tier);
      console.log("Expiry:", ticketData.expiry.toString());

      // Encrypt seat number for privacy
      const encryptedSeat = await encryptSeatNumber(
        ticketData.seatNumber,
        address as `0x${string}`,
        CONTRACT_ADDRESS
      );

      setIsEncrypting(false);
      if (encryptingToastId) dismissEncryptingToast(encryptingToastId);

      console.log("Encrypted Seat Handle:", encryptedSeat.handle);

      // Call contract
      await issueTicketWrite({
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
    } catch (error) {
      setIsEncrypting(false);
      if (encryptingToastId) dismissEncryptingToast(encryptingToastId);
      console.error('Error issuing ticket:', error);

      if (error instanceof Error) {
        if (error.message.includes("User denied") || error.message.includes("user rejected")) {
          toastUserRejected();
        } else {
          toastError("Failed to issue ticket", error.message);
        }
      }
    }
  };

  // Transfer ticket to new holder
  const transferTicket = async (ticketId: string, newHolder: string) => {
    if (!address) {
      toastError("Wallet not connected", "Please connect your wallet to transfer tickets");
      return;
    }

    try {
      console.log("=== Transfer Ticket Debug ===");
      console.log("Ticket ID:", ticketId);
      console.log("New Holder:", newHolder);

      await transferTicketWrite({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'transferTicket',
        args: [ticketId as `0x${string}`, newHolder as `0x${string}`],
      });
    } catch (error) {
      console.error('Error transferring ticket:', error);
      if (error instanceof Error) {
        if (error.message.includes("User denied") || error.message.includes("user rejected")) {
          toastUserRejected();
        } else {
          toastError("Failed to transfer ticket", error.message);
        }
      }
    }
  };

  // Revoke ticket
  const revokeTicket = async (ticketId: string) => {
    if (!address) {
      toastError("Wallet not connected", "Please connect your wallet to revoke tickets");
      return;
    }

    try {
      await revokeTicketWrite({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'revokeTicket',
        args: [ticketId as `0x${string}`],
      });
    } catch (error) {
      console.error('Error revoking ticket:', error);
    }
  };

  return {
    // Data
    holderTickets: (holderTickets as string[]) || [],
    isLoadingTickets,

    // Functions
    issueTicket,
    transferTicket,
    revokeTicket,
    getTicketInfo,
    refetchTickets,

    // States
    isEncrypting,
    isIssuingTicket: isIssuingTicketPending || issueTxLoading,
    isTransferring: isTransferringPending || transferTxLoading,
    isRevoking: isRevokingPending || revokeTxLoading,

    // Success states
    issueTxSuccess,
    transferTxSuccess,
    revokeTxSuccess,

    // Transaction hashes
    issueTicketHash,
    transferTicketHash,
    revokeTicketHash,

    // Errors
    issueError: issueWriteError,
    transferError: transferWriteError,
    revokeError: revokeWriteError,
  };
}
