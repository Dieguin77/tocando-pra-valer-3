const NOTAS = ["Dó", "Dó#", "Ré", "Ré#", "Mi", "Fá", "Fá#", "Sol", "Sol#", "Lá", "Lá#", "Si"];
const LETRAS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

// Frequência fundamental por autocorrelação normalizada (método de McLeod).
// Devolve null quando o som está baixo ou não tem uma nota clara.
export function detectarFrequencia(amostras, taxa, { minima = 30, maxima = 1400 } = {}) {
  const tamanho = amostras.length;

  let energia = 0;
  for (let i = 0; i < tamanho; i++) energia += amostras[i] * amostras[i];
  if (Math.sqrt(energia / tamanho) < 0.008) return null;

  const maiorAtraso = Math.min(Math.floor(taxa / minima), tamanho >> 1);
  const menorAtraso = Math.floor(taxa / maxima);
  const semelhanca = new Float32Array(maiorAtraso + 1);

  for (let atraso = 0; atraso <= maiorAtraso; atraso++) {
    let produto = 0;
    let soma = 0;
    for (let i = 0; i < tamanho - atraso; i++) {
      const a = amostras[i];
      const b = amostras[i + atraso];
      produto += a * b;
      soma += a * a + b * b;
    }
    semelhanca[atraso] = soma ? (2 * produto) / soma : 0;
  }

  let i = 1;
  while (i < maiorAtraso && semelhanca[i] > 0) i++;

  const picos = [];
  for (; i < maiorAtraso; i++) {
    const subiu = semelhanca[i] > semelhanca[i - 1] && semelhanca[i] >= semelhanca[i + 1];
    if (i >= menorAtraso && semelhanca[i] > 0 && subiu) picos.push(i);
  }
  if (!picos.length) return null;

  const maior = Math.max(...picos.map((p) => semelhanca[p]));
  if (maior < 0.8) return null;

  // O primeiro pico quase tão alto quanto o maior evita ler uma oitava abaixo
  const pico = picos.find((p) => semelhanca[p] >= maior * 0.9);
  const antes = semelhanca[pico - 1];
  const meio = semelhanca[pico];
  const depois = semelhanca[pico + 1];
  const ajuste = (antes - depois) / (2 * (antes - 2 * meio + depois)) || 0;

  return taxa / (pico + ajuste);
}

export function notaDaFrequencia(frequencia) {
  const exata = 12 * Math.log2(frequencia / 440) + 69;
  const midi = Math.round(exata);
  const indice = ((midi % 12) + 12) % 12;

  return {
    nome: NOTAS[indice],
    letra: LETRAS[indice],
    oitava: Math.floor(midi / 12) - 1,
    cents: Math.round((exata - midi) * 100),
  };
}
