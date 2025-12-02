import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useLocation, useNavigate } from 'react-router-dom';
import { isAddress } from 'viem';
import {
  Send,
  Shield,
  ArrowLeft,
  Loader2,
  CheckCircle,
  AlertCircle,
  User,
  Ticket,
  Hash,
  Star,
  Calendar
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useTickets } from '@/hooks/useTickets';
import { useReadContract } from 'wagmi';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/config/contract';
import { format } from 'date-fns';
import Navbar from '@/components/Navbar';

const TransferTicket = () => {
  const { isConnected, address } = useAccount();
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedTicketId, setSelectedTicketId] = useState<string>('');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [addressError, setAddressError] = useState('');

  const {
    holderTickets,
    isLoadingTickets,
    transferTicket,
    isTransferring,
    transferTxSuccess,
  } = useTickets();

  // Get ticket ID from navigation state
  useEffect(() => {
    if (location.state?.ticketId) {
      setSelectedTicketId(location.state.ticketId);
    }
  }, [location.state]);

  // Read ticket info for the selected ticket
  const { data: ticketInfo, isLoading: isLoadingTicketInfo } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getTicketInfo',
    args: selectedTicketId ? [selectedTicketId as `0x${string}`] : undefined,
  });

  // Validate address input
  const validateAddress = (addr: string) => {
    if (!addr) {
      setAddressError('');
      return false;
    }
    if (!isAddress(addr)) {
      setAddressError('Invalid Ethereum address');
      return false;
    }
    if (addr.toLowerCase() === address?.toLowerCase()) {
      setAddressError('Cannot transfer to yourself');
      return false;
    }
    setAddressError('');
    return true;
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const addr = e.target.value;
    setRecipientAddress(addr);
    if (addr) {
      validateAddress(addr);
    } else {
      setAddressError('');
    }
  };

  const handleTransfer = async () => {
    if (!selectedTicketId || !recipientAddress) return;
    if (!validateAddress(recipientAddress)) return;

    try {
      await transferTicket(selectedTicketId, recipientAddress);
    } catch (error) {
      console.error('Transfer failed:', error);
    }
  };

  // Redirect after successful transfer
  useEffect(() => {
    if (transferTxSuccess) {
      const timer = setTimeout(() => {
        navigate('/my-tickets');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [transferTxSuccess, navigate]);

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 pt-24">
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Please connect your wallet to access this feature
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  // Parse ticket info
  const parseTicketInfo = () => {
    if (!ticketInfo || !Array.isArray(ticketInfo)) return null;
    // Contract returns: holder, tier, expiry, isActive, isTransferable, issuedAt
    const [holder, tier, expiry, isActive, isTransferable, issuedAt] = ticketInfo;
    return { holder, tier, expiry, isActive, isTransferable, issuedAt };
  };

  const parsedInfo = parseTicketInfo();
  const canTransfer = parsedInfo?.isActive && parsedInfo?.isTransferable;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-2xl mx-auto">
          {/* Back Button */}
          <Button
            variant="ghost"
            className="mb-6"
            onClick={() => navigate('/my-tickets')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to My Tickets
          </Button>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">Transfer Ticket</h1>
            <p className="text-muted-foreground">
              Securely transfer your ticket to another user
            </p>
          </div>

          {/* Transfer Success */}
          {transferTxSuccess && (
            <Alert className="mb-6 border-green-500 bg-green-50 dark:bg-green-950">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-600">
                Ticket transferred successfully! Redirecting to My Tickets...
              </AlertDescription>
            </Alert>
          )}

          {/* Ticket Selection */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Ticket className="h-5 w-5" />
                Select Ticket
              </CardTitle>
              <CardDescription>
                Choose a ticket to transfer
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingTickets ? (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading your tickets...
                </div>
              ) : holderTickets.length === 0 ? (
                <div className="text-center py-6">
                  <Ticket className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">You don't have any tickets to transfer</p>
                  <Button className="mt-4" onClick={() => navigate('/book')}>
                    Book a Ticket
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {holderTickets.map((ticketId) => (
                    <TicketOption
                      key={ticketId}
                      ticketId={ticketId}
                      isSelected={selectedTicketId === ticketId}
                      onSelect={() => setSelectedTicketId(ticketId)}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Selected Ticket Details */}
          {selectedTicketId && parsedInfo && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hash className="h-5 w-5" />
                  Ticket Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isLoadingTicketInfo ? (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading ticket details...
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Ticket ID:</span>
                        <p className="font-mono text-xs mt-1">
                          {selectedTicketId.slice(0, 10)}...{selectedTicketId.slice(-8)}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Status:</span>
                        <div className="mt-1">
                          <Badge variant={parsedInfo.isActive ? "default" : "secondary"}>
                            {parsedInfo.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="text-muted-foreground">Tier:</span>
                        <span>{Number(parsedInfo.tier)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-blue-500" />
                        <span className="text-muted-foreground">Expires:</span>
                        <span>
                          {parsedInfo.expiry && parsedInfo.expiry !== 0n
                            ? format(new Date(Number(parsedInfo.expiry) * 1000), 'MMM dd, yyyy')
                            : 'Never'}
                        </span>
                      </div>
                    </div>

                    <Separator />

                    <div className="flex items-center gap-2">
                      <Send className="h-4 w-4" />
                      <span className="text-muted-foreground">Transferable:</span>
                      <Badge variant={parsedInfo.isTransferable ? "default" : "destructive"}>
                        {parsedInfo.isTransferable ? 'Yes' : 'No'}
                      </Badge>
                    </div>

                    {!parsedInfo.isTransferable && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          This ticket is not transferable.
                        </AlertDescription>
                      </Alert>
                    )}

                    {!parsedInfo.isActive && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          This ticket is no longer active and cannot be transferred.
                        </AlertDescription>
                      </Alert>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Recipient Address */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Recipient
              </CardTitle>
              <CardDescription>
                Enter the wallet address of the new ticket holder
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="recipient">Recipient Address</Label>
                <Input
                  id="recipient"
                  placeholder="0x..."
                  value={recipientAddress}
                  onChange={handleAddressChange}
                  className={addressError ? 'border-red-500' : ''}
                />
                {addressError && (
                  <p className="text-sm text-red-500">{addressError}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Privacy Notice */}
          <div className="flex items-start gap-3 p-4 bg-muted rounded-lg mb-6">
            <Shield className="h-5 w-5 text-primary mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-medium">Privacy Protected Transfer</p>
              <p className="text-xs text-muted-foreground">
                Your seat information remains encrypted throughout the transfer process.
                The new holder will be granted decryption access to view their seat number.
              </p>
            </div>
          </div>

          {/* Transfer Button */}
          <Button
            className="w-full"
            size="lg"
            onClick={handleTransfer}
            disabled={
              !selectedTicketId ||
              !recipientAddress ||
              !!addressError ||
              !canTransfer ||
              isTransferring
            }
          >
            {isTransferring ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Transferring...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Transfer Ticket
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

// Ticket option component for selection
interface TicketOptionProps {
  ticketId: string;
  isSelected: boolean;
  onSelect: () => void;
}

const TicketOption: React.FC<TicketOptionProps> = ({ ticketId, isSelected, onSelect }) => {
  const { data: ticketInfo } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getTicketInfo',
    args: [ticketId as `0x${string}`],
  });

  const parseInfo = () => {
    if (!ticketInfo || !Array.isArray(ticketInfo)) return null;
    const [holder, tier, expiry, isActive, isTransferable] = ticketInfo;
    return { tier, isActive, isTransferable };
  };

  const info = parseInfo();

  return (
    <div
      className={`p-3 border rounded-lg cursor-pointer transition-all ${
        isSelected
          ? 'border-primary bg-primary/5'
          : 'border-border hover:border-primary/50'
      }`}
      onClick={onSelect}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Ticket className={`h-5 w-5 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
          <div>
            <p className="font-mono text-sm">
              {ticketId.slice(0, 10)}...{ticketId.slice(-6)}
            </p>
            {info && (
              <p className="text-xs text-muted-foreground">
                Tier {Number(info.tier)} • {info.isActive ? 'Active' : 'Inactive'}
                {info.isTransferable ? '' : ' • Non-transferable'}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {info?.isActive && info?.isTransferable && (
            <Badge variant="outline" className="text-green-600 border-green-600">
              <CheckCircle className="h-3 w-3 mr-1" />
              Transferable
            </Badge>
          )}
          {isSelected && (
            <CheckCircle className="h-5 w-5 text-primary" />
          )}
        </div>
      </div>
    </div>
  );
};

export default TransferTicket;
