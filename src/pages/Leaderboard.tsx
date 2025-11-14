import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import { Trophy, Medal, Award } from "lucide-react";

interface LeaderboardEntry {
  userName: string;
  userId: string;
  totalQuizzes: number;
  averageScore: number;
  bestScore: number;
}

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    const results = JSON.parse(localStorage.getItem("quizlet_results") || "[]");
    
    // Group results by user
    const userStats = results.reduce((acc: any, result: any) => {
      if (!acc[result.userId]) {
        acc[result.userId] = {
          userName: result.userName,
          userId: result.userId,
          scores: [],
          quizzes: new Set(),
        };
      }
      acc[result.userId].scores.push(result.percentage);
      acc[result.userId].quizzes.add(result.quizId);
      return acc;
    }, {});

    // Calculate stats and sort
    const leaderboardData = Object.values(userStats).map((user: any) => ({
      userName: user.userName,
      userId: user.userId,
      totalQuizzes: user.quizzes.size,
      averageScore: Math.round(
        user.scores.reduce((a: number, b: number) => a + b, 0) / user.scores.length
      ),
      bestScore: Math.max(...user.scores),
    }));

    leaderboardData.sort((a: any, b: any) => b.averageScore - a.averageScore);
    setLeaderboard(leaderboardData);
  }, []);

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="h-5 w-5 text-yellow-500" />;
    if (index === 1) return <Medal className="h-5 w-5 text-gray-400" />;
    if (index === 2) return <Award className="h-5 w-5 text-amber-600" />;
    return null;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Leaderboard</h1>
          <p className="text-muted-foreground">See how you rank against other quiz takers</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Top Performers
            </CardTitle>
          </CardHeader>
          <CardContent>
            {leaderboard.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No quiz results yet. Complete a quiz to appear on the leaderboard!
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">Rank</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="text-center">Quizzes Taken</TableHead>
                    <TableHead className="text-center">Average Score</TableHead>
                    <TableHead className="text-center">Best Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leaderboard.map((entry, index) => (
                    <TableRow key={entry.userId}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {getRankIcon(index) || `#${index + 1}`}
                        </div>
                      </TableCell>
                      <TableCell className="font-semibold">{entry.userName}</TableCell>
                      <TableCell className="text-center">{entry.totalQuizzes}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline">{entry.averageScore}%</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge>{entry.bestScore}%</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Leaderboard;
