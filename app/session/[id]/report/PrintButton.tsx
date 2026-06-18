'use client';

export function PrintButton() {
  return (
    <button
      data-novus="print-report"
      onClick={() => window.print()}
      style={{
        background: '#B85C38',
        color: 'white',
        border: 'none',
        borderRadius: 3,
        padding: '10px 20px',
        fontFamily: 'Inter, sans-serif',
        fontWeight: 500,
        fontSize: 14,
        cursor: 'pointer',
      }}
    >
      Print / Save as PDF
    </button>
  );
}
