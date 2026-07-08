import { z } from "zod";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";

// This schema is the contract between Grok's JSON output and the
// Remotion composition. Keep it in sync with REMOTION_SYSTEM_PROMPT
// in backend/core/grok_client.py.
export const videoSchema = z.object({
  title: z.string(),
  durationInFrames: z.number(),
  fps: z.number().default(30),
  backgroundColor: z.string().default("#0b0b0f"),
  textColor: z.string().default("#ffffff"),
  scenes: z.array(
    z.object({
      type: z.enum(["title", "text", "image"]),
      text: z.string(),
      durationInFrames: z.number(),
    }),
  ),
});

type Props = z.infer<typeof videoSchema>;

export const MainVideo: React.FC<Props> = ({
  scenes,
  backgroundColor,
  textColor,
}) => {
  const { fps } = useVideoConfig();
  let frameCursor = 0;

  return (
    <AbsoluteFill style={{ backgroundColor }}>
      {scenes.map((scene, i) => {
        const from = frameCursor;
        frameCursor += scene.durationInFrames;
        return (
          <Sequence key={i} from={from} durationInFrames={scene.durationInFrames}>
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
                padding: 80,
              }}
            >
              <h1
                style={{
                  color: textColor,
                  fontSize: scene.type === "title" ? 90 : 60,
                  fontFamily: "Inter, sans-serif",
                  textAlign: "center",
                }}
              >
                {scene.text}
              </h1>
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
