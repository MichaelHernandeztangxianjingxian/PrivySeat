import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ethers } from 'ethers';
import { Ticket, Calendar, Shield, Star, DollarSign, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/components/ui/use-toast';
import { useTickets } from '@/hooks/useTickets';
import Navbar from '@/components/Navbar';

const TIER_NAMES = ['Standard', 'Silver', 'Gold', 'Platinum', 'Diamond'];
const TIER_BASE_PRICES = [0.01, 0.025, 0.05, 0.1, 0.25]; // in ETH

const BookTicket = () => {
  const { address, isConnected } = useAccount();
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    issueTicket,
    isIssuingTicket,
    isEncrypting,
    issueTxSuccess,
    issueError
  } = useTickets();

  // Form state
  const [ticketId, setTicketId] = useState('');
  const [holderAddress, setHolderAddress] = useState('');
  const [seatNumber, setSeatNumber] = useState('');
  const [tier, setTier] = useState('0');
  const [accessLevel, setAccessLevel] = useState('1');
  const [expiryDate, setExpiryDate] = useState('');
  const [expiryTime, setExpiryTime] = useState('23:59');
  const [benefits, setBenefits] = useState('100');

  // Price calculation
  const [estimatedPrice, setEstimatedPrice] = useState('0');

  // Generate random ticket ID
  const generateTicketId = () => {
    const randomBytes = ethers.randomBytes(32);
    const ticketId = ethers.hexlify(randomBytes);
    setTicketId(ticketId);
  };

  // Calculate price based on tier
  useEffect(() => {
    const tierIndex = parseInt(tier);
    if (tierIndex >= 0 && tierIndex < TIER_BASE_PRICES.length) {
      setEstimatedPrice(TIER_BASE_PRICES[tierIndex].toString());
    }
  }, [tier]);

  // Auto-fill holder address if connected
  useEffect(() => {
    if (address && !holderAddress) {
      setHolderAddress(address);
    }
  }, [address, holderAddress]);

  // Handle success
  useEffect(() => {
    if (issueTxSuccess) {
      toast({
        title: "Ticket Booked Successfully!",
        description: `Ticket ID: ${ticketId.slice(0, 10)}...${ticketId.slice(-8)}`,
      });
      setTimeout(() => {
        navigate('/my-tickets');
      }, 2000);
    }
  }, [issueTxSuccess, ticketId, navigate, toast]);

  // Handle errors
  useEffect(() => {
    if (issueError) {
      toast({
        title: "Booking Failed",
        description: issueError.message || "Failed to book ticket",
        variant: "destructive",
      });
    }
  }, [issueError, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConnected) {
      toast({
        title: "Wallet not connected",
        description: "Please connect your wallet to book tickets",
        variant: "destructive",
      });
      return;
    }

    // Validate form
    if (!ticketId || !holderAddress || !seatNumber || !expiryDate) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    // Validate Ethereum address
    if (!ethers.isAddress(holderAddress)) {
      toast({
        title: "Invalid Address",
        description: "Please enter a valid Ethereum address",
        variant: "destructive",
      });
      return;
    }

    // Calculate expiry timestamp
    const expiryDateTime = new Date(`${expiryDate}T${expiryTime}:00`);
    const expiryTimestamp = BigInt(Math.floor(expiryDateTime.getTime() / 1000));

    // Convert base price to Wei
    const basePriceWei = BigInt(Math.floor(parseFloat(estimatedPrice) * 1e18));

    try {
      await issueTicket(
        ticketId,
        holderAddress,
        {
          seatNumber: parseInt(seatNumber),
          tier: parseInt(tier),
          accessLevel: parseInt(accessLevel),
          basePrice: basePriceWei,
          expiry: expiryTimestamp,
          benefits: parseInt(benefits),
        }
      );
    } catch (error) {
      console.error('Error booking ticket:', error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">Book Your Ticket</h1>
            <p className="text-muted-foreground">
              Secure your seat with privacy-preserving technology
            </p>
          </div>

          {/* Connection Alert */}
          {!isConnected && (
            <Alert className="mb-6">
              <Shield className="h-4 w-4" />
              <AlertDescription>
                Please connect your wallet to book tickets
              </AlertDescription>
            </Alert>
          )}

          {/* Booking Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Ticket className="h-5 w-5" />
                Ticket Information
              </CardTitle>
              <CardDescription>
                All ticket data will be encrypted using FHE technology
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Ticket ID */}
                <div className="space-y-2">
                  <Label htmlFor="ticketId">Ticket ID</Label>
                  <div className="flex gap-2">
                    <Input
                      id="ticketId"
                      value={ticketId}
                      onChange={(e) => setTicketId(e.target.value)}
                      placeholder="0x..."
                      required
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={generateTicketId}
                    >
                      Generate
                    </Button>
                  </div>
                </div>

                {/* Holder Address */}
                <div className="space-y-2">
                  <Label htmlFor="holder">Ticket Holder Address</Label>
                  <Input
                    id="holder"
                    value={holderAddress}
                    onChange={(e) => setHolderAddress(e.target.value)}
                    placeholder="0x..."
                    required
                  />
                </div>

                <Separator />

                {/* Seat Configuration */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Seat Number */}
                  <div className="space-y-2">
                    <Label htmlFor="seat">Seat Number</Label>
                    <Input
                      id="seat"
                      type="number"
                      value={seatNumber}
                      onChange={(e) => setSeatNumber(e.target.value)}
                      placeholder="1-1000"
                      min="1"
                      max="1000"
                      required
                    />
                  </div>

                  {/* Tier */}
                  <div className="space-y-2">
                    <Label htmlFor="tier">Seat Tier</Label>
                    <Select value={tier} onValueChange={setTier}>
                      <SelectTrigger id="tier">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIER_NAMES.map((name, index) => (
                          <SelectItem key={index} value={index.toString()}>
                            <div className="flex items-center gap-2">
                              <Star className={`h-4 w-4 ${index >= 2 ? 'text-yellow-500' : 'text-gray-400'}`} />
                              {name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Access Level */}
                <div className="space-y-2">
                  <Label htmlFor="access">Access Level</Label>
                  <Select value={accessLevel} onValueChange={setAccessLevel}>
                    <SelectTrigger id="access">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">General Admission</SelectItem>
                      <SelectItem value="1">VIP Access</SelectItem>
                      <SelectItem value="2">Backstage Pass</SelectItem>
                      <SelectItem value="3">All Access</SelectItem>
                      <SelectItem value="4">Artist Guest</SelectItem>
                      <SelectItem value="5">Staff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                {/* Expiry Date/Time */}
                <div className="space-y-2">
                  <Label>Expiry Date & Time</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      type="date"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      min={format(new Date(), 'yyyy-MM-dd')}
                      lang="en-US"
                      required
                    />
                    <Input
                      type="time"
                      value={expiryTime}
                      onChange={(e) => setExpiryTime(e.target.value)}
                      lang="en-US"
                      required
                    />
                  </div>
                </div>

                {/* Benefits Points */}
                <div className="space-y-2">
                  <Label htmlFor="benefits">Loyalty Benefits Points</Label>
                  <Input
                    id="benefits"
                    type="number"
                    value={benefits}
                    onChange={(e) => setBenefits(e.target.value)}
                    placeholder="0-65535"
                    min="0"
                    max="65535"
                  />
                </div>

                <Separator />

                {/* Price Estimation */}
                <div className="rounded-lg bg-muted p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Estimated Price</span>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{estimatedPrice} ETH</div>
                      <div className="text-xs text-muted-foreground">
                        Based on {TIER_NAMES[parseInt(tier)]} tier
                      </div>
                    </div>
                  </div>
                </div>

                {/* Privacy Notice */}
                <Alert>
                  <Shield className="h-4 w-4" />
                  <AlertDescription>
                    All ticket information will be encrypted using Fully Homomorphic Encryption (FHE)
                    before being stored on-chain, ensuring complete privacy.
                  </AlertDescription>
                </Alert>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={!isConnected || isIssuingTicket || isEncrypting}
                >
                  {isEncrypting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Encrypting Data...
                    </>
                  ) : isIssuingTicket ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Booking Ticket...
                    </>
                  ) : (
                    <>
                      <Ticket className="mr-2 h-4 w-4" />
                      Book Ticket
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default BookTicket;