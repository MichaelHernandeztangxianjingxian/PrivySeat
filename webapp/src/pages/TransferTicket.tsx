import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useLocation, useNavigate } from 'react-router-dom';
import { ethers } from 'ethers';
import {
  Send,
  User,
  Ticket,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  Shield,
  Loader2,
  History,
  Hash
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { useTickets } from '@/hooks/useTickets';
import { useReadContract } from 'wagmi';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/config/contract';
import { format } from 'date-fns';
import Navbar from '@/components/Navbar';

interface TransferHistoryItem {
  ticketId: string;
  from: string;
  to: string;
  timestamp: Date;
}

const TransferTicket = () => {
  const { address, isConnected } = useAccount();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const {
    holderTickets,
    transferTicket,
    isTransferring,
    transferTxSuccess,
    transferError,
    refetchTickets,
  } = useTickets();

  // Form state
  const [selectedTicket, setSelectedTicket] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [transferHistory, setTransferHistory] = useState<TransferHistoryItem[]>([]);

  // Pre-select ticket if passed from My Tickets page
  useEffect(() => {
    if (location.state?.ticketId) {
      setSelectedTicket(location.state.ticketId);
    }
  }, [location.state]);

  // Load transfer history from localStorage
  useEffect(() => {
    const history = localStorage.getItem('transferHistory');
    if (history) {
      setTransferHistory(JSON.parse(history));
    }
  }, []);

  // Get ticket info for selected ticket
  const { data: selectedTicketInfo } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getTicketInfo',
    args: selectedTicket ? [selectedTicket as `0x${string}`] : undefined,
  });

  // Handle successful transfer
  useEffect(() => {
    if (transferTxSuccess) {
      // Add to history
      const newHistoryItem: TransferHistoryItem = {
        ticketId: selectedTicket,
        from: address!,
        to: recipientAddress,
        timestamp: new Date(),
      };

      const updatedHistory = [newHistoryItem, ...transferHistory].slice(0, 10); // Keep last 10
      setTransferHistory(updatedHistory);
      localStorage.setItem('transferHistory', JSON.stringify(updatedHistory));

      toast({
        title: "Transfer Successful!",
        description: "The ticket has been transferred to the new owner.",
      });

      // Reset form
      setSelectedTicket('');
      setRecipientAddress('');
      setIsConfirmOpen(false);

      // Refresh tickets and redirect
      refetchTickets();
      setTimeout(() => {
        navigate('/my-tickets');
      }, 2000);
    }
  }, [transferTxSuccess]);

  // Handle transfer errors
  useEffect(() => {
    if (transferError) {
      toast({
        title: "Transfer Failed",
        description: transferError.message || "Failed to transfer ticket",
        variant: "destructive",
      });
    }
  }, [transferError]);

  const handleTransfer = () => {
    // Validate inputs
    if (!selectedTicket) {
      toast({
        title: "No Ticket Selected",
        description: "Please select a ticket to transfer",
        variant: "destructive",
      });
      return;
    }

    if (!recipientAddress) {
      toast({
        title: "No Recipient",
        description: "Please enter a recipient address",
        variant: "destructive",
      });
      return;
    }

    if (!ethers.isAddress(recipientAddress)) {
      toast({
        title: "Invalid Address",
        description: "Please enter a valid Ethereum address",
        variant: "destructive",
      });
      return;
    }

    if (recipientAddress.toLowerCase() === address?.toLowerCase()) {
      toast({
        title: "Invalid Recipient",
        description: "You cannot transfer a ticket to yourself",
        variant: "destructive",
      });
      return;
    }

    // Open confirmation dialog
    setIsConfirmOpen(true);
  };

  const confirmTransfer = async () => {
    try {
      await transferTicket(selectedTicket, recipientAddress);
    } catch (error) {
      console.error('Error transferring ticket:', error);
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 pt-24">
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Please connect your wallet to transfer tickets
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  const isTransferable = selectedTicketInfo && selectedTicketInfo[7]; // isTransferable flag
  const ticketStatus = selectedTicketInfo ? Number(selectedTicketInfo[1]) : null;
  const canTransfer = isTransferable && ticketStatus === 0; // Active status

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">Transfer Ticket</h1>
            <p className="text-muted-foreground">
              Securely transfer your ticket to another user
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Transfer Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Transfer Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Send className="h-5 w-5" />
                    Transfer Details
                  </CardTitle>
                  <CardDescription>
                    Select a ticket and enter the recipient's address
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Ticket Selection */}
                  <div className="space-y-2">
                    <Label htmlFor="ticket">Select Ticket</Label>
                    <Select value={selectedTicket} onValueChange={setSelectedTicket}>
                      <SelectTrigger id="ticket">
                        <SelectValue placeholder="Choose a ticket to transfer" />
                      </SelectTrigger>
                      <SelectContent>
                        {holderTickets.length === 0 ? (
                          <div className="p-2 text-sm text-muted-foreground text-center">
                            No tickets available
                          </div>
                        ) : (
                          holderTickets.map((ticketId) => (
                            <SelectItem key={ticketId} value={ticketId}>
                              <div className="flex items-center gap-2">
                                <Hash className="h-3 w-3" />
                                <span className="font-mono text-xs">
                                  {ticketId.slice(0, 8)}...{ticketId.slice(-6)}
                                </span>
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Selected Ticket Info */}
                  {selectedTicketInfo && (
                    <div className="p-4 bg-muted rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Status</span>
                        <Badge variant={canTransfer ? "default" : "secondary"}>
                          {canTransfer ? 'Transferable' : 'Non-Transferable'}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Current Holder</span>
                        <span className="font-mono text-xs">
                          {(selectedTicketInfo[0] as string).slice(0, 6)}...
                          {(selectedTicketInfo[0] as string).slice(-4)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Transfer Arrow Visual */}
                  {selectedTicket && (
                    <div className="flex items-center justify-center py-4">
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-2">
                            <User className="h-6 w-6 text-primary" />
                          </div>
                          <span className="text-xs text-muted-foreground">From You</span>
                        </div>
                        <ArrowRight className="h-6 w-6 text-muted-foreground" />
                        <div className="text-center">
                          <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-2">
                            <User className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <span className="text-xs text-muted-foreground">To Recipient</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Recipient Address */}
                  <div className="space-y-2">
                    <Label htmlFor="recipient">Recipient Address</Label>
                    <Input
                      id="recipient"
                      value={recipientAddress}
                      onChange={(e) => setRecipientAddress(e.target.value)}
                      placeholder="0x..."
                      className="font-mono"
                    />
                    <p className="text-xs text-muted-foreground">
                      Enter the Ethereum address of the person you want to transfer the ticket to
                    </p>
                  </div>

                  <Separator />

                  {/* Warning Alert */}
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Important</AlertTitle>
                    <AlertDescription>
                      Ticket transfers are permanent and cannot be reversed. Make sure you have
                      entered the correct recipient address.
                    </AlertDescription>
                  </Alert>

                  {/* Transfer Button */}
                  <Button
                    onClick={handleTransfer}
                    className="w-full"
                    size="lg"
                    disabled={!selectedTicket || !recipientAddress || isTransferring || !canTransfer}
                  >
                    {isTransferring ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Transferring...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Transfer Ticket
                      </>
                    )}
                  </Button>

                  {!canTransfer && selectedTicket && (
                    <Alert variant="destructive">
                      <XCircle className="h-4 w-4" />
                      <AlertDescription>
                        This ticket cannot be transferred. It may be non-transferable or not in an active state.
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Transfer History */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <History className="h-4 w-4" />
                    Recent Transfers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {transferHistory.length === 0 ? (
                    <div className="text-center py-6">
                      <History className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No transfer history</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {transferHistory.map((item, index) => (
                        <div key={index} className="text-xs space-y-1 p-2 bg-muted rounded">
                          <div className="font-mono">
                            {item.ticketId.slice(0, 8)}...{item.ticketId.slice(-6)}
                          </div>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <User className="h-3 w-3" />
                            <span>{item.to.slice(0, 6)}...{item.to.slice(-4)}</span>
                          </div>
                          <div className="text-muted-foreground">
                            {format(new Date(item.timestamp), 'MMM dd, HH:mm')}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Privacy Notice */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <Shield className="h-5 w-5 text-primary mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Privacy Protected</p>
                      <p className="text-xs text-muted-foreground">
                        All ticket data remains encrypted during the transfer process
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Transfer</DialogTitle>
            <DialogDescription>
              Are you sure you want to transfer this ticket? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 my-4">
            <div className="p-4 bg-muted rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Ticket ID</span>
                <span className="font-mono text-xs">
                  {selectedTicket.slice(0, 8)}...{selectedTicket.slice(-6)}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">From</span>
                <span className="font-mono text-xs">
                  {address?.slice(0, 6)}...{address?.slice(-4)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">To</span>
                <span className="font-mono text-xs">
                  {recipientAddress.slice(0, 6)}...{recipientAddress.slice(-4)}
                </span>
              </div>
            </div>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Once transferred, you will no longer have access to this ticket.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsConfirmOpen(false)}
              disabled={isTransferring}
            >
              Cancel
            </Button>
            <Button onClick={confirmTransfer} disabled={isTransferring}>
              {isTransferring ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Transferring...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Confirm Transfer
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TransferTicket;