import { toast } from "sonner";
import { ExternalLink, CheckCircle, XCircle, Loader2 } from "lucide-react";

const SEPOLIA_EXPLORER = "https://sepolia.etherscan.io/tx";

/**
 * Show transaction pending toast with hash link
 */
export const toastTxPending = (hash: `0x${string}`, message: string = "Transaction submitted") => {
  toast.loading(
    <div className="flex flex-col gap-1">
      <div className="font-medium">{message}</div>
      <div className="text-sm text-muted-foreground">Waiting for confirmation...</div>
      <a
        href={`${SEPOLIA_EXPLORER}/${hash}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-sm text-primary hover:underline mt-1"
        onClick={(e) => e.stopPropagation()}
      >
        View on Etherscan
        <ExternalLink className="h-3 w-3" />
      </a>
    </div>,
    {
      id: hash,
      duration: Infinity,
      position: "bottom-right"
    }
  );
};

/**
 * Show transaction success toast with hash link
 */
export const toastTxSuccess = (hash: `0x${string}`, message: string) => {
  toast.success(
    <div className="flex flex-col gap-1">
      <div className="font-semibold flex items-center gap-2">
        <CheckCircle className="h-4 w-4 text-green-500" />
        {message}
      </div>
      <div className="text-sm text-muted-foreground">Transaction confirmed on-chain</div>
      <a
        href={`${SEPOLIA_EXPLORER}/${hash}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-sm text-primary hover:underline mt-1"
        onClick={(e) => e.stopPropagation()}
      >
        View on Etherscan
        <ExternalLink className="h-3 w-3" />
      </a>
    </div>,
    {
      id: hash,
      duration: 6000,
      position: "bottom-right"
    }
  );
};

/**
 * Show transaction error/failure toast with hash link
 */
export const toastTxError = (hash: `0x${string}` | undefined, error: Error | string) => {
  const errorMessage = typeof error === 'string' ? error : (error.message || "Transaction failed");

  // Parse common error messages
  let displayMessage = errorMessage;
  if (errorMessage.includes("user rejected") || errorMessage.includes("User denied")) {
    displayMessage = "Transaction rejected by user";
  } else if (errorMessage.includes("insufficient funds")) {
    displayMessage = "Insufficient funds for transaction";
  } else if (errorMessage.includes("execution reverted")) {
    displayMessage = "Transaction reverted on-chain";
  }

  toast.error(
    <div className="flex flex-col gap-1">
      <div className="font-semibold flex items-center gap-2">
        <XCircle className="h-4 w-4 text-red-500" />
        Transaction Failed
      </div>
      <div className="text-sm text-muted-foreground">{displayMessage}</div>
      {hash && (
        <a
          href={`${SEPOLIA_EXPLORER}/${hash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-primary hover:underline mt-1"
          onClick={(e) => e.stopPropagation()}
        >
          View on Etherscan
          <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>,
    {
      id: hash || `error-${Date.now()}`,
      duration: 8000,
      position: "bottom-right"
    }
  );
};

/**
 * Show user rejected transaction toast
 */
export const toastUserRejected = () => {
  toast.error(
    <div className="flex items-center gap-2">
      <XCircle className="h-4 w-4 text-red-500" />
      <span>Transaction rejected by user</span>
    </div>,
    {
      duration: 4000,
      position: "bottom-right"
    }
  );
};

/**
 * Show encrypting data toast
 */
export const toastEncrypting = () => {
  return toast.loading(
    <div className="flex items-center gap-2">
      <Loader2 className="h-4 w-4 animate-spin" />
      <span>Encrypting data with FHE...</span>
    </div>,
    {
      duration: Infinity,
      position: "bottom-right"
    }
  );
};

/**
 * Dismiss encrypting toast
 */
export const dismissEncryptingToast = (toastId: string | number) => {
  toast.dismiss(toastId);
};

/**
 * Dismiss transaction toast by hash
 */
export const dismissTxToast = (hash: `0x${string}`) => {
  toast.dismiss(hash);
};

/**
 * Show generic info toast
 */
export const toastInfo = (message: string, description?: string) => {
  toast.info(
    <div className="flex flex-col gap-1">
      <div className="font-medium">{message}</div>
      {description && <div className="text-sm text-muted-foreground">{description}</div>}
    </div>,
    {
      duration: 4000,
      position: "bottom-right"
    }
  );
};

/**
 * Show generic success toast
 */
export const toastSuccess = (message: string, description?: string) => {
  toast.success(
    <div className="flex flex-col gap-1">
      <div className="font-medium">{message}</div>
      {description && <div className="text-sm text-muted-foreground">{description}</div>}
    </div>,
    {
      duration: 4000,
      position: "bottom-right"
    }
  );
};

/**
 * Show generic error toast
 */
export const toastError = (message: string, description?: string) => {
  toast.error(
    <div className="flex flex-col gap-1">
      <div className="font-medium">{message}</div>
      {description && <div className="text-sm text-muted-foreground">{description}</div>}
    </div>,
    {
      duration: 5000,
      position: "bottom-right"
    }
  );
};
