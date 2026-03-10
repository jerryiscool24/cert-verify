import { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { truncateHash } from '../lib/format';

interface QRCodeCardProps {
  value: string;
  hash: string;
}

export function QRCodeCard({ value, hash }: QRCodeCardProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  function download() {
    if (!svgRef.current) return;
    const svg = svgRef.current;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svg);
    const blob = new Blob([svgStr], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cert-${hash.slice(0, 10)}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <QRCodeSVG
          ref={svgRef}
          value={value}
          size={160}
          level="M"
          includeMargin={false}
        />
      </div>
      <p className="text-xs text-gray-500 font-mono">{truncateHash(hash)}</p>
      <button
        onClick={download}
        className="text-xs text-indigo-600 hover:text-indigo-800 hover:underline transition-colors"
      >
        Download QR
      </button>
    </div>
  );
}
