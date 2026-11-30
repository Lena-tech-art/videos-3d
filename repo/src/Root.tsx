import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { PolloShort, POLLO_FRAMES } from "./videos/pollo/Pollo";
import { PolloTexto } from "./videos/pollo/Overlay";
export const Root: React.FC = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PolloShort" component={PolloShort} durationInFrames={POLLO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PolloTexto" component={PolloTexto} durationInFrames={POLLO_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
