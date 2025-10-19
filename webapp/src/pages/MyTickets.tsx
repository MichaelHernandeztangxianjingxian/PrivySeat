import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import {
  Ticket,
  Clock,
  CheckCircle,
  XCircle,
  Send,
  Shield,
  Calendar,
  Hash,
  Loader2,
  Filter,
  User,
  Activity
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/use-toast';
import { useTickets } from '@/hooks/useTickets';
import { useReadContract } from 'wagmi';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/config/contract';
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

const STATUS_COLORS: Record<TicketStatus, string> = {
  [TicketStatus.Active]: 'bg-green-500',
  [TicketStatus.Validated]: 'bg-blue-500',
  [TicketStatus.CheckedIn]: 'bg-indigo-500',
  [TicketStatus.Used]: 'bg-gray-500',
  [TicketStatus.Transferred]: 'bg-yellow-500',
  [TicketStatus.Revoked]: 'bg-red-500',
};

const STATUS_NAMES: Record<TicketStatus, string> = {
  [TicketStatus.Active]: 'Active',
  [TicketStatus.Validated]: 'Validated',
  [TicketStatus.CheckedIn]: 'Checked In',
  [TicketStatus.Used]: 'Used',
  [TicketStatus.Transferred]: 'Transferred',
  [TicketStatus.Revoked]: 'Revoked',
};

interface TicketCardProps {
  ticketId: string;
  onTransfer: () => void;
  onRevoke: () => void;
}

const TicketCard: React.FC<TicketCardProps> = ({ ticketId, onTransfer, onRevoke }) => {
  const { data: ticketInfo, isLoading } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getTicketInfo',
    args: [ticketId as `0x${string}`],
  });

  if (isLoading) {
    return (
      <Card className="hover:shadow-lg transition-all duration-200">
        <CardContent className="p-6">
          <Skeleton className="h-4 w-24 mb-3" />
          <Skeleton className="h-8 w-full mb-4" />
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!ticketInfo || !Array.isArray(ticketInfo)) {
    return null;
  }

  const [holder, status, issuedAt, validatedAt, checkedInAt, usedAt, isActive, isTransferable] = ticketInfo;
  const currentStatus = Number(status) as TicketStatus;
  const isActiveTicket = Boolean(isActive);
  const canTransfer = Boolean(isTransferable);

  const formatTimestamp = (timestamp: bigint) => {
    if (!timestamp || timestamp === 0n) return 'N/A';
    const date = new Date(Number(timestamp) * 1000);
    return format(date, 'MMM dd, yyyy HH:mm');
  };

  return (
    <Card className="hover:shadow-lg transition-all duration-200 border-border">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg flex items-center gap-2">
              <Hash className="h-4 w-4 text-muted-foreground" />
              <span className="font-mono text-sm">
                {ticketId.slice(0, 8)}...{ticketId.slice(-6)}
              </span>
            </CardTitle>
            <CardDescription className="text-xs">
              Issued: {formatTimestamp(issuedAt as bigint)}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant={isActiveTicket ? "default" : "secondary"}
              className={`${isActiveTicket ? 'bg-green-500' : ''}`}
            >
              {isActiveTicket ? 'Active' : 'Inactive'}
            </Badge>
            <Badge
              variant="outline"
              className={`${STATUS_COLORS[currentStatus]} bg-opacity-10 border-current`}
            >
              {STATUS_NAMES[currentStatus]}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <Separator />

      <CardContent className="pt-4">
        {/* Status Timeline */}
        <div className="space-y-3 mb-4">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Status Timeline
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {validatedAt && validatedAt !== 0n && (
              <div className="flex items-center gap-1">
                <CheckCircle className="h-3 w-3 text-blue-500" />
                <span className="text-muted-foreground">
                  Validated: {format(new Date(Number(validatedAt) * 1000), 'MMM dd')}
                </span>
              </div>
            )}

            {checkedInAt && checkedInAt !== 0n && (
              <div className="flex items-center gap-1">
                <Activity className="h-3 w-3 text-indigo-500" />
                <span className="text-muted-foreground">
                  Checked In: {format(new Date(Number(checkedInAt) * 1000), 'MMM dd')}
                </span>
              </div>
            )}

            {usedAt && usedAt !== 0n && (
              <div className="flex items-center gap-1">
                <CheckCircle className="h-3 w-3 text-gray-500" />
                <span className="text-muted-foreground">
                  Used: {format(new Date(Number(usedAt) * 1000), 'MMM dd')}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Holder Info */}
        <div className="flex items-center gap-2 mb-4 p-2 bg-muted rounded-md">
          <User className="h-3 w-3 text-muted-foreground" />
          <span className="text-xs font-mono text-muted-foreground">
            {(holder as string).slice(0, 6)}...{(holder as string).slice(-4)}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={onTransfer}
            disabled={!canTransfer || currentStatus !== TicketStatus.Active}
          >
            <Send className="h-3 w-3 mr-1" />
            Transfer
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-red-600 hover:text-red-700"
            onClick={onRevoke}
            disabled={currentStatus === TicketStatus.Revoked || currentStatus === TicketStatus.Used}
          >
            <XCircle className="h-3 w-3 mr-1" />
            Revoke
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

const MyTickets = () => {
  const { address, isConnected } = useAccount();
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    holderTickets,
    isLoadingTickets,
    revokeTicket,
    isRevoking,
    refetchTickets,
  } = useTickets();

  const [selectedTab, setSelectedTab] = useState('all');
  const [filteredTickets, setFilteredTickets] = useState<string[]>([]);

  // Fetch ticket statuses for filtering
  const [ticketStatuses, setTicketStatuses] = useState<Map<string, TicketStatus>>(new Map());

  useEffect(() => {
    const fetchStatuses = async () => {
      const statusMap = new Map<string, TicketStatus>();
      for (const ticketId of holderTickets) {
        // We'll get this from the TicketCard component data
        // For now, we'll show all tickets
        statusMap.set(ticketId, TicketStatus.Active);
      }
      setTicketStatuses(statusMap);
    };

    if (holderTickets.length > 0) {
      fetchStatuses();
    }
  }, [holderTickets]);

  // Filter tickets based on selected tab
  useEffect(() => {
    let filtered = [...holderTickets];

    switch (selectedTab) {
      case 'active':
        // Filter would be based on actual status from contract
        filtered = holderTickets;
        break;
      case 'used':
        filtered = [];
        break;
      case 'transferred':
        filtered = [];
        break;
      default:
        filtered = holderTickets;
    }

    setFilteredTickets(filtered);
  }, [selectedTab, holderTickets, ticketStatuses]);

  const handleTransfer = (ticketId: string) => {
    navigate('/transfer', { state: { ticketId } });
  };

  const handleRevoke = async (ticketId: string) => {
    try {
      await revokeTicket(ticketId);
      toast({
        title: "Revoke Initiated",
        description: "Your ticket revocation request has been submitted.",
      });
      setTimeout(() => refetchTickets(), 3000);
    } catch (error) {
      console.error('Error revoking ticket:', error);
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
              Please connect your wallet to view your tickets
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">My Tickets</h1>
            <p className="text-muted-foreground">
              Manage your privacy-preserved tickets
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Tickets</p>
                    <p className="text-2xl font-bold">{holderTickets.length}</p>
                  </div>
                  <Ticket className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active</p>
                    <p className="text-2xl font-bold text-green-600">
                      {holderTickets.length}
                    </p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Used</p>
                    <p className="text-2xl font-bold text-gray-600">0</p>
                  </div>
                  <Clock className="h-8 w-8 text-gray-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Transferred</p>
                    <p className="text-2xl font-bold text-yellow-600">0</p>
                  </div>
                  <Send className="h-8 w-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tickets Tabs */}
          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
            <TabsList className="grid grid-cols-4 w-full max-w-md">
              <TabsTrigger value="all" className="flex items-center gap-1">
                <Filter className="h-3 w-3" />
                All
              </TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="used">Used</TabsTrigger>
              <TabsTrigger value="transferred">Transferred</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedTab} className="space-y-4">
              {isLoadingTickets ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <Card key={i}>
                      <CardContent className="p-6">
                        <Skeleton className="h-4 w-24 mb-3" />
                        <Skeleton className="h-8 w-full mb-4" />
                        <Skeleton className="h-20 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : filteredTickets.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Ticket className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No tickets found</h3>
                    <p className="text-muted-foreground mb-4">
                      {selectedTab === 'all'
                        ? "You don't have any tickets yet"
                        : `No ${selectedTab} tickets`}
                    </p>
                    <Button onClick={() => navigate('/book')}>
                      Book Your First Ticket
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredTickets.map((ticketId) => (
                    <TicketCard
                      key={ticketId}
                      ticketId={ticketId}
                      onTransfer={() => handleTransfer(ticketId)}
                      onRevoke={() => handleRevoke(ticketId)}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default MyTickets;