import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatProductDisplayName } from '../../utils/formatters';

export default function ToastContainer() {
  const { toasts, removeToast } = useCart();

  if (!toasts.length) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] sm:w-auto pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isInfo = toast.type === 'info';
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-md border text-sm font-medium animate-fade-up ${
              isError
                ? 'bg-rose-950 text-rose-50 border-rose-800'
                : isInfo
                  ? 'bg-[#1C1B18] text-[#FAF9F5] border-[#2E2C27]'
                  : 'bg-[#174332] text-[#FAF9F5] border-[#113326]'
            }`}
          >
            {isError ? (
              <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" strokeWidth={1.5} />
            ) : isInfo ? (
              <Info className="w-4 h-4 text-[#FAF9F5]/80 shrink-0" strokeWidth={1.5} />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#FAF9F5] shrink-0" strokeWidth={1.5} />
            )}
            <span className="flex-1">{formatProductDisplayName(toast.message)}</span>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
