import React from "react";
import { Composition } from "remotion";
import { PolloShort, POLLO_FRAMES } from "./videos/pollo/Pollo";
import { PolloTexto } from "./videos/pollo/Overlay";
import { CerdoShort, CERDO_FRAMES } from "./videos/cerdo/Cerdo";
import { CerdoTexto } from "./videos/cerdo/Overlay";
export const Root: React.FC = () => (
  <>
    <Composition id="PolloShort" component={PolloShort} durationInFrames={POLLO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PolloTexto" component={PolloTexto} durationInFrames={POLLO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CerdoShort" component={CerdoShort} durationInFrames={CERDO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CerdoTexto" component={CerdoTexto} durationInFrames={CERDO_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
