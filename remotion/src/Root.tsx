import { Composition } from "remotion";
import { MainVideo, videoSchema } from "./MainVideo";

// Default props used only by the Remotion Studio preview.
// Real renders always pass --props=<job-id>.props.json (Grok's output),
// which is validated against `videoSchema` before rendering.
const defaultProps = {
  title: "Sample Title",
  durationInFrames: 150,
  fps: 30,
  scenes: [
    { type: "title", text: "Hello from Grok", durationInFrames: 90 },
    { type: "text", text: "Rendered by Remotion + Celery", durationInFrames: 60 },
  ],
  backgroundColor: "#0b0b0f",
  textColor: "#ffffff",
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MainVideo"
      component={MainVideo}
      durationInFrames={defaultProps.durationInFrames}
      fps={defaultProps.fps}
      width={1080}
      height={1920}
      schema={videoSchema}
      defaultProps={defaultProps}
    />
  );
};
