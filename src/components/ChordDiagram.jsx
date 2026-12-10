const ChordDiagram = ({ chordData, escala = 1.3 }) => {
  if (!chordData) return null;

  const { frets } = chordData;
  // frets vai da 6ª corda (mi grave) para a 1ª, ex.: [-1, 3, 2, 0, 1, 0]
  const width = 100;
  const height = 120;
  const numFrets = 5;
  const numStrings = 6;
  const xOffset = 20;
  const yOffset = 20;
  const stringSpacing = 12;
  const fretSpacing = 18;
  const larguraBraco = stringSpacing * (numStrings - 1);
  const alturaBraco = fretSpacing * numFrets;

  // Acordes além da 5ª casa são desenhados a partir da primeira casa pressionada
  const casaBase = Math.max(...frets) > numFrets ? Math.min(...frets.filter((fret) => fret > 0)) : 1;

  const renderDot = (stringIndex, fret) => {
    const x = xOffset + stringIndex * stringSpacing;
    const y = yOffset + (fret - casaBase + 1) * fretSpacing - fretSpacing / 2;
    return <circle key={`dot-${stringIndex}`} cx={x} cy={y} r="4.5" fill="var(--acorde)" />;
  };

  // X: corda que não se toca. O: corda solta.
  const renderMarker = (stringIndex, type) => {
    const x = xOffset + stringIndex * stringSpacing;
    const y = yOffset - 8;

    if (type === "x") {
      return <text key={`x-${stringIndex}`} x={x} y={y} textAnchor="middle" fill="var(--suave)" fontSize="10">✕</text>;
    }
    return <circle key={`o-${stringIndex}`} cx={x} cy={y - 3} r="3" stroke="var(--suave)" strokeWidth="1" fill="none" />;
  };

  return (
    <svg width={width * escala} height={height * escala} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      {[...Array(numStrings)].map((_, i) => (
        <line
          key={`str-${i}`}
          x1={xOffset + i * stringSpacing}
          y1={yOffset}
          x2={xOffset + i * stringSpacing}
          y2={yOffset + alturaBraco}
          stroke="var(--suave)"
          strokeWidth="1"
        />
      ))}

      {[...Array(numFrets + 1)].map((_, i) => (
        <line
          key={`fret-${i}`}
          x1={xOffset}
          y1={yOffset + i * fretSpacing}
          x2={xOffset + larguraBraco}
          y2={yOffset + i * fretSpacing}
          stroke="var(--suave)"
          strokeWidth="1"
        />
      ))}

      {/* Pestana grossa na primeira casa, ou o número da casa inicial */}
      {casaBase === 1 ? (
        <line x1={xOffset} y1={yOffset} x2={xOffset + larguraBraco} y2={yOffset} stroke="var(--texto)" strokeWidth="3" />
      ) : (
        <text x={xOffset - 5} y={yOffset + fretSpacing - 6} textAnchor="end" fill="var(--suave)" fontSize="10">
          {casaBase}ª
        </text>
      )}

      {frets.map((fret, stringIndex) => {
        if (fret === -1) return renderMarker(stringIndex, "x");
        if (fret === 0) return renderMarker(stringIndex, "o");
        return renderDot(stringIndex, fret);
      })}
    </svg>
  );
};

export default ChordDiagram;
