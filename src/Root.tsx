import { GaleonShort, GALEON_FRAMES } from "./videos/galeon/Galeon";
import { GaleonTexto } from "./videos/galeon/Overlay";
import { AngelShort, ANGEL_FRAMES } from "./videos/angel/Angel";
import { AngelTexto } from "./videos/angel/Overlay";
import { FloreroShort, FLORERO_FRAMES } from "./videos/florero/Florero";
import { FloreroTexto } from "./videos/florero/Overlay";
import { RoyShort, ROY_FRAMES } from "./videos/roy/Roy";
import { RoyTexto } from "./videos/roy/Overlay";
import { RoyFotos } from "./videos/roy/Fotos";
import { MonaShort, MONA_FRAMES } from "./videos/monalisa/Mona";
import { MonaTexto } from "./videos/monalisa/Overlay";
import { Sello3DFotos, SELLO3D_FOTOS } from "./videos/personajes3d/Sello3DFotos";
import React from "react";
import { Sello } from "./videos/pruebas/Sello";
import { Composition } from "remotion";
import { PolloShort, POLLO_FRAMES } from "./videos/pollo/Pollo";
import { PolloTexto } from "./videos/pollo/Overlay";
import { CerdoShort, CERDO_FRAMES } from "./videos/cerdo/Cerdo";
import { CerdoTexto } from "./videos/cerdo/Overlay";
import { Vestuario } from "./videos/pruebas/Vestuario";
import { VolumenPlano, Volumen3D } from "./videos/pruebas/Volumen";
import { Fotos3D } from "./videos/personajes3d/Fotos3D";
import { Piezas3D, PIEZAS3D_FRAMES } from "./videos/personajes3d/Piezas3D";
import { Clip3D, CLIP3D_FRAMES } from "./videos/personajes3d/clip/Clip3D";
import { OsoFotos, OSO_FOTOS } from "./videos/personajes3d/OsoFotos";
import { Prueba3D, PRUEBA3D_FRAMES } from "./videos/personajes3d/prueba/Prueba3D";
import { Personajes } from "./videos/byron/Personajes";
import { ByronShort, BYRON_FRAMES } from "./videos/byron/Byron";
import { ByronTexto } from "./videos/byron/Overlay";
import { MuestraShort, MUESTRA_FRAMES } from "./videos/muestra/Muestra";
import { TurcoShort, TURCO_FRAMES } from "./videos/turco/Turco";
import { TurcoTexto } from "./videos/turco/Overlay";
import { EpocaShort, EPOCA_FRAMES } from "./videos/epoca/Epoca";
export const Root: React.FC = () => (
  <>
    <Composition id="GaleonShort" component={GaleonShort} durationInFrames={GALEON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GaleonTexto" component={GaleonTexto} durationInFrames={GALEON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AngelShort" component={AngelShort} durationInFrames={ANGEL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AngelTexto" component={AngelTexto} durationInFrames={ANGEL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FloreroShort" component={FloreroShort} durationInFrames={FLORERO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FloreroTexto" component={FloreroTexto} durationInFrames={FLORERO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="RoyShort" component={RoyShort} durationInFrames={ROY_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="RoyTexto" component={RoyTexto} durationInFrames={ROY_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="RoyFotos" component={RoyFotos} durationInFrames={2} fps={30} width={1080} height={1920} />
    <Composition id="MonaShort" component={MonaShort} durationInFrames={MONA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MonaTexto" component={MonaTexto} durationInFrames={MONA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Sello3D" component={Sello3DFotos} durationInFrames={SELLO3D_FOTOS.length} fps={30} width={600} height={1000} />
    <Composition id="Sello" component={Sello} durationInFrames={4} fps={30} width={1080} height={1920} />
    <Composition id="PolloShort" component={PolloShort} durationInFrames={POLLO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PolloTexto" component={PolloTexto} durationInFrames={POLLO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CerdoShort" component={CerdoShort} durationInFrames={CERDO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CerdoTexto" component={CerdoTexto} durationInFrames={CERDO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ByronShort" component={ByronShort} durationInFrames={BYRON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ByronTexto" component={ByronTexto} durationInFrames={BYRON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MuestraShort" component={MuestraShort} durationInFrames={MUESTRA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Personajes" component={Personajes} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="VolumenPlano" component={VolumenPlano} durationInFrames={1} fps={30} width={1200} height={1000} />
    <Composition id="Clip3D" component={Clip3D} durationInFrames={CLIP3D_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Piezas3D" component={Piezas3D} durationInFrames={PIEZAS3D_FRAMES} fps={30} width={600} height={1000} />
    <Composition id="OsoFotos" component={OsoFotos} durationInFrames={OSO_FOTOS} fps={30} width={900} height={900} />
    <Composition id="Prueba3D" component={Prueba3D} durationInFrames={PRUEBA3D_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Fotos3D" component={Fotos3D} durationInFrames={16} fps={30} width={600} height={1000} />
    <Composition id="Volumen3D" component={Volumen3D} durationInFrames={1} fps={30} width={600} height={1000} />
    <Composition id="Vestuario" component={Vestuario} durationInFrames={2} fps={30} width={1080} height={1920} />
    <Composition id="EpocaShort" component={EpocaShort} durationInFrames={EPOCA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TurcoTexto" component={TurcoTexto} durationInFrames={TURCO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TurcoShort" component={TurcoShort} durationInFrames={TURCO_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
