import { useState, useEffect } from 'react';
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
  Activity,
  AlertCircle,
  Loader2,
  QrCode,
  UserCheck,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/use-toast';
import { useTickets } from '@/hooks/useTickets';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/config/contract';
import { format } from 'date-fns';
import Navbar from '@/components/Navbar';

// Ticket Status Enum
enum TicketStatus {
  Active = 0,
  Validated = 1,
  CheckedIn = 2,
  Used = 3,
  Transferred = 4,
  Revoked = 5
}

const STATUS_CONFIG = {
  [TicketStatus.Active]: {
    label: 'Active',
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    icon: CheckCircle,
  },
  [TicketStatus.Validated]: {
    label: 'Validated',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    icon: Shield,
  },
  [TicketStatus.CheckedIn]: {
    label: 'Checked In',
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50',
    borderColor: 'border-indigo-200',
    icon: UserCheck,
  },
  [TicketStatus.Used]: {
    label: 'Used',
    color: 'text-gray-600',
    bgColor: 'bg-gray-50',
    borderColor: 'border-gray-200',
    icon: Clock,
  },
  [TicketStatus.Transferred]: {
    label: 'Transferred',
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    icon: Activity,
  },
  [TicketStatus.Revoked]: {
    label: 'Revoked',
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    icon: XCircle,
  },
};

const ValidateTicket = () => {
  const { address, isConnected } = useAccount();
  const { toast } = useToast();
  const {
    isGateKeeper,
    validateTicket,
    checkInTicket,
    markTicketAsUsed,
    isValidating,
    isCheckingIn,
    isMarkingAsUsed,
    validateTxSuccess,
  } = useTickets();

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
      toast({
        title: "Invalid Input",
        description: "Please enter a ticket ID",
        variant: "destructive",
      });
      return;
    }

    if (!ticketId.startsWith('0x') || ticketId.length !== 66) {
      toast({
        title: "Invalid Format",
        description: "Ticket ID must be a valid 32-byte hex string (0x...)",
        variant: "destructive",
      });
      return;
    }

    setIsSearching(true);
    try {
      const result = await refetchTicketInfo();
      if (result.data) {
        setTicketInfo(result.data);
      } else {
        toast({
          title: "Ticket Not Found",
          description: "No ticket exists with this ID",
          variant: "destructive",
        });
        setTicketInfo(null);
      }
    } catch (error) {
      console.error('Error fetching ticket:', error);
      toast({
        title: "Error",
        description: "Failed to fetch ticket information",
        variant: "destructive",
      });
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

  // Handle validate action
  const handleValidate = async () => {
    if (!ticketId) return;
    await validateTicket(ticketId);
    setTimeout(() => refetchTicketInfo(), 3000);
  };

  // Handle check-in action
  const handleCheckIn = async () => {
    if (!ticketId) return;
    await checkInTicket(ticketId);
    setTimeout(() => refetchTicketInfo(), 3000);
  };

  // Handle mark as used action
  const handleMarkAsUsed = async () => {
    if (!ticketId) return;
    await markTicketAsUsed(ticketId);
    setTimeout(() => refetchTicketInfo(), 3000);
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

  if (!isGateKeeper) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 pt-24">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Access Denied</AlertTitle>
            <AlertDescription>
              Only authorized GateKeepers can access this page
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  const status = ticketInfo ? Number(ticketInfo[1]) as TicketStatus : null;
  const statusConfig = status !== null ? STATUS_CONFIG[status] : null;
  const StatusIcon = statusConfig?.icon || Shield;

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
              GateKeeper Portal - Validate and manage event tickets
            </p>
          </div>

          {/* GateKeeper Badge */}
          <Alert className="mb-6 border-green-200 bg-green-50">
            <UserCheck className="h-4 w-4 text-green-600" />
            <AlertTitle className="text-green-800">GateKeeper Access Granted</AlertTitle>
            <AlertDescription className="text-green-700">
              You have permission to validate, check-in, and mark tickets as used
            </AlertDescription>
          </Alert>

          {/* Search Card */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scan className="h-5 w-5" />
                Scan or Enter Ticket ID
              </CardTitle>
              <CardDescription>
                Enter the ticket ID to validate and manage ticket status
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
                          Validate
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
                  {statusConfig && (
                    <Badge
                      variant="outline"
                      className={`${statusConfig.bgColor} ${statusConfig.borderColor} ${statusConfig.color} border`}
                    >
                      <StatusIcon className="h-3 w-3 mr-1" />
                      {statusConfig.label}
                    </Badge>
                  )}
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
                      {ticketInfo[0]}
                    </div>
                  </div>

                  {/* Active Status */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Activity className="h-4 w-4" />
                      Active Status
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={ticketInfo[6] ? "default" : "secondary"}>
                        {ticketInfo[6] ? 'Active' : 'Inactive'}
                      </Badge>
                      <Badge variant={ticketInfo[7] ? "outline" : "secondary"}>
                        {ticketInfo[7] ? 'Transferable' : 'Non-Transferable'}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <div className="space-y-3 mb-6">
                  <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    Event Timeline
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-3 p-2 rounded bg-muted/50">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Issued:</span>
                      <span className="font-medium">{formatTimestamp(ticketInfo[2])}</span>
                    </div>
                    {ticketInfo[3] !== 0n && (
                      <div className="flex items-center gap-3 p-2 rounded bg-blue-50">
                        <CheckCircle className="h-4 w-4 text-blue-500" />
                        <span className="text-muted-foreground">Validated:</span>
                        <span className="font-medium">{formatTimestamp(ticketInfo[3])}</span>
                      </div>
                    )}
                    {ticketInfo[4] !== 0n && (
                      <div className="flex items-center gap-3 p-2 rounded bg-indigo-50">
                        <UserCheck className="h-4 w-4 text-indigo-500" />
                        <span className="text-muted-foreground">Checked In:</span>
                        <span className="font-medium">{formatTimestamp(ticketInfo[4])}</span>
                      </div>
                    )}
                    {ticketInfo[5] !== 0n && (
                      <div className="flex items-center gap-3 p-2 rounded bg-gray-50">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <span className="text-muted-foreground">Used:</span>
                        <span className="font-medium">{formatTimestamp(ticketInfo[5])}</span>
                      </div>
                    )}
                  </div>
                </div>

                <Separator className="my-6" />

                {/* Action Buttons */}
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    GateKeeper Actions
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Button
                      onClick={handleValidate}
                      disabled={isValidating || status !== TicketStatus.Active}
                      variant={status === TicketStatus.Active ? "default" : "secondary"}
                    >
                      {isValidating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Validating...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Validate Entry
                        </>
                      )}
                    </Button>

                    <Button
                      onClick={handleCheckIn}
                      disabled={isCheckingIn || status !== TicketStatus.Validated}
                      variant={status === TicketStatus.Validated ? "default" : "secondary"}
                    >
                      {isCheckingIn ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Checking In...
                        </>
                      ) : (
                        <>
                          <UserCheck className="mr-2 h-4 w-4" />
                          Check In
                        </>
                      )}
                    </Button>

                    <Button
                      onClick={handleMarkAsUsed}
                      disabled={isMarkingAsUsed || status !== TicketStatus.CheckedIn}
                      variant={status === TicketStatus.CheckedIn ? "default" : "secondary"}
                    >
                      {isMarkingAsUsed ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Marking...
                        </>
                      ) : (
                        <>
                          <Clock className="mr-2 h-4 w-4" />
                          Mark as Used
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* Status Help Text */}
                <Alert className="mt-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {status === TicketStatus.Active && "This ticket is ready to be validated for entry."}
                    {status === TicketStatus.Validated && "Ticket validated. Proceed with check-in."}
                    {status === TicketStatus.CheckedIn && "Guest has checked in. Mark as used when appropriate."}
                    {status === TicketStatus.Used && "This ticket has been fully used."}
                    {status === TicketStatus.Transferred && "This ticket has been transferred to another holder."}
                    {status === TicketStatus.Revoked && "This ticket has been revoked and is no longer valid."}
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default ValidateTicket;