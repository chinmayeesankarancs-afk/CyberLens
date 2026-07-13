interface Props {
  explanation: string;
}

export default function AIAnalysisCard({ explanation }: Props) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid rgba(255,255,255,0.09)',
      borderRadius: 10,
      padding: '12px 14px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 7 }}>
        <span style={{ fontSize: 14, lineHeight: 1 }}>🤖</span>
        <span style={{
          fontSize: 12, fontWeight: 700,
          color: 'rgba(255,255,255,0.85)',
          letterSpacing: '0.01em',
        }}>
          AI Analysis
        </span>
      </div>
      <p style={{
        margin: 0, fontSize: 12,
        color: 'rgba(255,255,255,0.55)',
        lineHeight: 1.6,
      }}>
        {explanation}
      </p>
    </div>
  );
}
