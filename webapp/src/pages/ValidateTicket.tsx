import { useState } from 'react';
import { useAccount } from 'wagmi';
import { useReadContract } from 'wagmi';
import {
  Shield,
  CheckCircle,
  XCircle,
  Scan,
  Hash,
  User,
  Calendar,
  AlertCircle,
  Loader2,
  QrCode,
  Star,
  Construction
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toastError } from '@/lib/toast-utils';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/config/contract';
import { format } from 'date-fns';
import Navbar from '@/components/Navbar';

const ValidateTicket = () => {
  const { isConnected } = useAccount();

  const [ticketId, setTicketId] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [ticketInfo, setTicketInfo] = useState<any>(null);

  // Read ticket info
  const { data: ticketData, refetch: refetchTicketInfo } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getTicketInfo',
    args: ticketId ? [ticketId as `0x${string}`] : undefined,
  });

  // Handle ticket search
  const handleSearch = async () => {
    if (!ticketId) {
      toastError("Invalid Input", "Please enter a ticket ID");
      return;
    }

    if (!ticketId.startsWith('0x') || ticketId.length !== 66) {
      toastError("Invalid Format", "Ticket ID must be a valid 32-byte hex string (0x...)");
      return;
    }

    setIsSearching(true);
    try {
      const result = await refetchTicketInfo();
      if (result.data) {
        setTicketInfo(result.data);
      } else {
        toastError("Ticket Not Found", "No ticket exists with this ID");
        setTicketInfo(null);
      }
    } catch (error) {
      console.error('Error fetching ticket:', error);
      toastError("Error", "Failed to fetch ticket information");
    } finally {
      setIsSearching(false);
    }
  };

  // Format timestamp
  const formatTimestamp = (timestamp: bigint) => {
    if (!timestamp || timestamp === 0n) return 'Not recorded';
    const date = new Date(Number(timestamp) * 1000);
    return format(date, 'MMM dd, yyyy HH:mm:ss');
  };

  // Check authorization
  if (!isConnected) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 pt-24">
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Please connect your wallet to validate tickets
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  // Parse ticket info: holder, tier, expiry, isActive, issuedAt
  const holder = ticketInfo?.[0];
  const tier = ticketInfo?.[1];
  const expiry = ticketInfo?.[2];
  const isActive = ticketInfo?.[3];
  const issuedAt = ticketInfo?.[4];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Shield className="h-8 w-8 text-primary" />
              <h1 className="text-4xl font-bold text-foreground">Ticket Validation</h1>
            </div>
            <p className="text-muted-foreground">
              Look up and verify ticket information
            </p>
          </div>

          {/* Search Card */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scan className="h-5 w-5" />
                Look Up Ticket
              </CardTitle>
              <CardDescription>
                Enter a ticket ID to view its information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="ticketId">Ticket ID</Label>
                  <div className="flex gap-2">
                    <Input
                      id="ticketId"
                      value={ticketId}
                      onChange={(e) => setTicketId(e.target.value)}
                      placeholder="0x..."
                      className="font-mono"
                    />
                    <Button
                      onClick={handleSearch}
                      disabled={isSearching || !ticketId}
                      className="min-w-[120px]"
                    >
                      {isSearching ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Searching...
                        </>
                      ) : (
                        <>
                          <Scan className="mr-2 h-4 w-4" />
                          Look Up
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* QR Scanner Placeholder */}
                <div className="p-8 border-2 border-dashed border-border rounded-lg text-center">
                  <QrCode className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">
                    QR Code scanner coming soon
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Ticket Information */}
          {ticketInfo && (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>Ticket Information</CardTitle>
                    <CardDescription className="mt-2 font-mono text-xs">
                      {ticketId}
                    </CardDescription>
                  </div>
                  <Badge
                    variant={isActive ? "default" : "secondary"}
                    className={isActive ? "bg-green-500" : "bg-red-500"}
                  >
                    {isActive ? (
                      <><CheckCircle className="h-3 w-3 mr-1" /> Active</>
                    ) : (
                      <><XCircle className="h-3 w-3 mr-1" /> Inactive</>
                    )}
                  </Badge>
                </div>
              </CardHeader>

              <Separator />

              <CardContent className="pt-6">
                {/* Ticket Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {/* Holder Information */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <User className="h-4 w-4" />
                      Ticket Holder
                    </div>
                    <div className="font-mono text-sm bg-muted p-2 rounded">
                      {holder}
                    </div>
                  </div>

                  {/* Tier */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Star className="h-4 w-4" />
                      Ticket Tier
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">Tier {Number(tier)}</Badge>
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <div className="space-y-3 mb-6">
                  <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    Ticket Timeline
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-3 p-2 rounded bg-muted/50">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Issued:</span>
                      <span className="font-medium">{formatTimestamp(issuedAt)}</span>
                    </div>
                    {expiry && expiry !== 0n && (
                      <div className="flex items-center gap-3 p-2 rounded bg-yellow-50">
                        <AlertCircle className="h-4 w-4 text-yellow-500" />
                        <span className="text-muted-foreground">Expires:</span>
                        <span className="font-medium">{formatTimestamp(expiry)}</span>
                      </div>
                    )}
                  </div>
                </div>

                <Separator className="my-6" />

                {/* GateKeeper Actions Coming Soon */}
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    GateKeeper Actions
                  </h4>
                  <Alert className="border-dashed">
                    <Construction className="h-4 w-4 text-yellow-500" />
                    <AlertTitle>Coming Soon</AlertTitle>
                    <AlertDescription>
                      GateKeeper validation, check-in, and usage tracking features are under development.
                      These will allow venue staff to validate and manage ticket status at entry points.
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default ValidateTicket;
