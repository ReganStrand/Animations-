import React from "react";
import { Composition } from "remotion";
import { TitleCard, TITLE } from "./TitleCard";
import { LowerThird, LOWER, lowerThirdSchema } from "./LowerThird";
import { COLORS } from "./style/tokens";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition {...TITLE} component={TitleCard} />
      <Composition
        {...LOWER}
        component={LowerThird}
        schema={lowerThirdSchema}
        defaultProps={{ name: "Regan Strand", role: "Creative Director · Producer", accent: COLORS.amber, tone: "light" }}
      />
    </>
  );
};
