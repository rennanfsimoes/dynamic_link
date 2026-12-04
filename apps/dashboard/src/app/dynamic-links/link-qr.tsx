import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { toast } from 'react-toastify';

export function LinkQr({ url }: { url: string }) {
  const [src, setSrc] = useState('');

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(url, { margin: 1, width: 180 })
      .then((value) => {
        if (!cancelled) setSrc(value);
      })
      .catch(() => {
        if (!cancelled) setSrc('');
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    <div className="mt-4">
      {src && (
        <img src={src} alt="QR code do link" width={180} height={180} />
      )}
      <p className="text-xs text-gray-600 break-all mt-2">{url}</p>
      <button
        type="button"
        className="mt-2 text-sm text-blue-600 hover:text-blue-800"
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          toast.success('Link copiado');
        }}
      >
        Copiar link
      </button>
    </div>
  );
}
