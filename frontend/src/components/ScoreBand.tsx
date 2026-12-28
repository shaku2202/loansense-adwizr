import ScoreGauge from "./ScoreGauge";
import { Card } from "./ui";

export default function ScoreBand({ score }: Readonly<{ score: number }>) {
  return (
    <Card>
      <h2 className="text-lg font-bold">Where your score stands</h2>
      <div className="mt-3">
        <ScoreGauge score={score} />
      </div>
    </Card>
  );
}
