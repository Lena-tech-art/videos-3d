// Lena, la narradora del canal (aprobada el 14 dic. 2026): gorro negro (cerquillo), flor roja, blusa roja, pantalón negro.
import { Outfit, SKINS } from "../bridge/toon";
import { ROPA2D, extras } from "../bridge/ropa2d";
export const LENA: Outfit = extras({ ...ROPA2D.moderno("#E03A3A"), skin: SKINS[1] }, { ropa: "moderno", pelo: "cerquillo", colorPelo: "#3B2A20", colorCerquillo: "#1E1E24", accesorio: "flor", colorAcc: "#D62828", abajo: "pantalon", colorAbajo: "#2A2A30", cejas: true });
