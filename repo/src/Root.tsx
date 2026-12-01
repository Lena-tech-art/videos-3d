import React from "react";
import { Composition } from "remotion";
import { PolloShort, POLLO_FRAMES } from "./videos/pollo/Pollo";
import { PolloTexto } from "./videos/pollo/Overlay";
import { CerdoShort, CERDO_FRAMES } from "./videos/cerdo/Cerdo";
import { CerdoTexto } from "./videos/cerdo/Overlay";
import { Vestuario } from "./videos/pruebas/Vestuario";
import { Personajes } from "./videos/byron/Personajes";
import { ByronShort, BYRON_FRAMES } from "./videos/byron/Byron";
import { ByronTexto } from "./videos/byron/Overlay";
import { EpocaShort, EPOCA_FRAMES } from "./videos/epoca/Epoca";
export const Root: React.FC = () => (
  <>
    <Composition id="PolloShort" component={PolloShort} durationInFrames={POLLO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PolloTexto" component={PolloTexto} durationInFrames={POLLO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CerdoShort" component={CerdoShort} durationInFrames={CERDO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CerdoTexto" component={CerdoTexto} durationInFrames={CERDO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ByronShort" component={ByronShort} durationInFrames={BYRON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ByronTexto" component={ByronTexto} durationInFrames={BYRON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Personajes" component={Personajes} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="Vestuario" component={Vestuario} durationInFrames={2} fps={30} width={1080} height={1920} />
    <Composition id="EpocaShort" component={EpocaShort} durationInFrames={EPOCA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
