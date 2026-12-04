import { Platform } from 'react-native';

// só no navegador: barra de rolagem discreta e fundo escuro
const CSS = `
html, body { background: #0B0E1A; overscroll-behavior: none; }
* { scrollbar-width: thin; scrollbar-color: rgba(201,161,91,0.22) transparent; }
*::-webkit-scrollbar { width: 6px; height: 6px; background: transparent; }
*::-webkit-scrollbar-track { background: transparent; }
*::-webkit-scrollbar-thumb { background: rgba(201,161,91,0.22); border-radius: 6px; }
*:hover::-webkit-scrollbar-thumb { background: rgba(240,213,154,0.45); }
*::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
*::-webkit-scrollbar-corner { background: transparent; }
`;

export function aplicarEstiloWeb(): void {
  if (Platform.OS !== 'web' || typeof document === 'undefined' || document.getElementById('estilo-iara')) return;
  const estilo = document.createElement('style');
  estilo.id = 'estilo-iara';
  estilo.textContent = CSS;
  document.head.appendChild(estilo);
}
