export default function Divider({ label = 'or' }: { label?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '1rem 0' }}>
      <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--glass-border)' }} />
      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{label}</span>
      <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--glass-border)' }} />
    </div>
  );
}
