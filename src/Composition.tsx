import { Composition } from "remotion";
import { AfterHours } from "./AfterHours";

export const MyComposition = () => {
  return (
    <Composition
      id="AfterHours"
      component={AfterHours}
      durationInFrames={186}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{
        firstQuestion: ["第一次见我，", "你记住了什么？"],
        secondQuestion: ["如果重来，", "你还会选我吗？"],
        audio: true,
      }}
    />
  );
};

