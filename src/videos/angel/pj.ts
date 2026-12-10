// Personajes de "Jimmie Angel y el Salto Ángel" (diseño plano, versión de Bosco)
import { Outfit, SKINS } from "../bridge/toon";
import { ROPA2D, extras } from "../bridge/ropa2d";
const H = { limpio: true, sinMecha: true, nucaPropia: true, hairStyle: "short" };
/** Jimmie Angel, piloto: chaqueta de cuero café, pantalón caqui, pelo castaño oscuro */
export const JIMMIE: Outfit = { ...ROPA2D.moderno("#7b4b2e"), pants: "#b9a679", boots: "#5a3b2a", hat: "hair", hair: "#3d2a1f", skin: SKINS[0], ...H };
/** Marie, su esposa: blusa verde azulado, falda, melena clara */
export const MARIE: Outfit = extras({ ...ROPA2D.moderno("#3f7f8a"), skin: SKINS[0] }, { ropa: "moderno", pelo: "melena", colorPelo: "#b9783e" });
/** Gustavo Heny, explorador: camisa caqui, sombrero de paja, bigote */
export const HENY: Outfit = { ...ROPA2D.moderno("#a89a6a"), pants: "#6b5a3a", boots: "#4a3426", hat: "straw", hair: "#2e231c", moustache: "#2e231c", skin: SKINS[1] };
/** Miguel Delgado: camisa blanca, pelo negro */
export const DELGADO: Outfit = { ...ROPA2D.moderno("#efe9dc"), pants: "#5a5048", boots: "#4a3426", hat: "hair", hair: "#1f1b1c", skin: SKINS[2], ...H };
