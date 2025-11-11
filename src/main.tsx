import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./globals.css";
import * as Lamejs from 'lamejs'; // Importando lamejs

// WORKAROUND PARA LAMEJS: Define variáveis globais que a biblioteca espera
if (typeof window !== 'undefined') {
    // @ts-ignore
    if (typeof window.MPEGMode === 'undefined') {
        // @ts-ignore
        window.MPEGMode = { STEREO: 3, MONO: 1 };
    }
    
    // Preenchendo as variáveis globais com as classes corretas do Lamejs
    // @ts-ignore
    if (typeof window.Lame === 'undefined') {
        // @ts-ignore
        window.Lame = Lamejs;
    }
    // @ts-ignore
    if (typeof window.BitStream === 'undefined' && Lamejs.BitStream) {
        // @ts-ignore
        window.BitStream = Lamejs.BitStream;
    }
    // @ts-ignore
    if (typeof window.QuantizePVT === 'undefined' && Lamejs.QuantizePVT) {
        // @ts-ignore
        window.QuantizePVT = Lamejs.QuantizePVT;
    }
}

createRoot(document.getElementById("root")!).render(<App />);