// Personajes de "El galeón San José" (diseño plano, versión de Bosco)
import { conSello, Outfit, SKINS, EPOCA } from "../bridge/toon";
import { ROPA2D, extras } from "../bridge/ropa2d";
const H = { limpio: true, sinMecha: true, nucaPropia: true, hairStyle: "short" };
const M = (o: object): Outfit => conSello(o as Outfit);
/** turista de hoy en la lancha: camisa turquesa, pelo castaño */
export const TURISTA: Outfit = { ...ROPA2D.moderno("#2fa3b8"), pants: "#d9c99d", boots: "#f4f1ea", hat: "hair", hair: "#4a3020", skin: SKINS[1], ...H };
/** marineros españoles de 1708: camisa crema, pantalón azul, gorro rojo */
const MAR = (k: number) => M({ ...EPOCA.campesino, jacket: ["#efe4c8", "#d9cfb4", "#c9b48a"][k], pants: ["#3b4a6b", "#5a4632", "#4a5a7a"][k], boots: "#4a3426",
  hat: "cap", cap: ["#b8342c", "#3a3742", "#b8342c"][k], beard: k === 1 ? undefined : "#3a2a20", beardStyle: "full", moustache: "#3a2a20", skin: SKINS[k % 3] });
export const MARINEROS: Outfit[] = [MAR(0), MAR(1), MAR(2)];
/** cazadores de tesoros (siglo XX): camisa caqui con sombrero de paja, y camisa clara */
export const CAZADOR1: Outfit = { ...ROPA2D.moderno("#b8a46e"), pants: "#6b5a3a", boots: "#4a3426", hat: "straw", hair: "#2e231c", moustache: "#2e231c", skin: SKINS[0] };
export const CAZADOR2: Outfit = { ...ROPA2D.moderno("#e9e5da"), pants: "#3b5ba9", boots: "#4a3426", hat: "hair", hair: "#1f1b1c", skin: SKINS[2], ...H };
/** español de hoy: traje azul oscuro, corbata roja, pelo entrecano */
export const ESPANOL: Outfit = { ...ROPA2D.traje("#2e3550"), hat: "hair", hair: "#7a716c", skin: SKINS[0], ...H };
/** colombiana de hoy: blusa amarilla, melena negra */
export const COLOMBIANA: Outfit = extras({ ...ROPA2D.moderno("#f2c418"), pants: "#2f4f9a", skin: SKINS[2] }, { ropa: "moderno", pelo: "melena", colorPelo: "#1f1b1c" });
/** buzos (búsquedas del siglo XX): traje negro con careta y linterna */
export const BUZO1: Outfit = { ...ROPA2D.moderno("#26252c"), pants: "#26252c", boots: "#f2c418", hat: "hair", hair: "#2e231c", skin: SKINS[1], careta: true, ...H } as Outfit;
export const BUZO2: Outfit = { ...ROPA2D.moderno("#1f3a5a"), pants: "#1f3a5a", boots: "#f2c418", hat: "hair", hair: "#1f1b1c", skin: SKINS[2], careta: true, ...H } as Outfit;
/** marinos de la Armada de Colombia: uniforme blanco y gorra blanca */
export const ARMADA1: Outfit = { ...ROPA2D.moderno("#f4f1ea"), pants: "#f4f1ea", boots: "#1f1d24", hat: "cap", cap: "#f4f1ea", hair: "#2e231c", moustache: "#2e231c", skin: SKINS[1] } as Outfit;
export const ARMADA2: Outfit = { ...ROPA2D.moderno("#f4f1ea"), pants: "#1f2a44", boots: "#1f1d24", hat: "cap", cap: "#1f2a44", hair: "#1f1b1c", skin: SKINS[2] } as Outfit;
