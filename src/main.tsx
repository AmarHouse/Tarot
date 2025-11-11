import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./globals.css";

// WORKAROUND PARA LAMEJS: Define variáveis globais que a biblioteca espera
if (typeof window !== 'undefined') {
    // @ts-ignore
    if (typeof window.MPEGMode === 'undefined') {
        // @ts-ignore
        window.MPEGMode = { STEREO: 3, MONO: 1 };
    }
    // @ts-ignore
    if (typeof window.Lame === 'undefined') {
        // @ts-ignore
        window.Lame = {}; // Será preenchido pelo import, mas garantimos a existência
    }
    // @ts-ignore
    if (typeof window.BitStream === 'undefined') {
        // @ts-ignore
        window.BitStream = {};
    }
    // @ts-ignore
    if (typeof window.QuantizePVT === 'undefined') {
        // @ts-ignore
        window.QuantizePVT = {};
    }
}

createRoot(document.getElementById("root")!).render(<App />);