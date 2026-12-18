import React from 'react';
import { generateQrMatrix } from '@/lib/noor-intelligence';

export default function QrPassportMatrix({
    value,
    size = 104,
}: {
    value: string;
    size?: number;
}) {
    const matrix = generateQrMatrix(value);
    const dim = matrix.length;

    return (
        <svg
            width={size}
            height={size}
            viewBox={`0 0 ${dim + 2} ${dim + 2}`}
            role="img"
            aria-label={`QR Passeport Foncier ${value}`}
            style={{ background: '#ffffff', borderRadius: 10, padding: 4, border: '1px solid #e2e8f0' }}
        >
            <rect x="0" y="0" width={dim + 2} height={dim + 2} fill="#ffffff" />
            {matrix.map((row, r) =>
                row.map((on, c) =>
                    on ? (
                        <rect
                            key={`${r}-${c}`}
                            x={c + 1}
                            y={r + 1}
                            width={0.92}
                            height={0.92}
                            rx={0.18}
                            fill="#071e38"
                        />
                    ) : null,
                ),
            )}
        </svg>
    );
}
