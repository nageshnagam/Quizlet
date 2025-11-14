import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import Header from "@/components/Header";
import { toast } from "sonner";
import { Camera } from "lucide-react";

const TakeQuiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<any>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);

  useEffect(() => {
    const quizzes = JSON.parse(localStorage.getItem("quizlet_quizzes") || "[]");
    const foundQuiz = quizzes.find((q: any) => q.id === Number(id));
    
    if (!foundQuiz) {
      toast.error("Quiz not found");
      navigate("/dashboard");
      return;
    }
    
    setQuiz(foundQuiz);
    setAnswers(new Array(foundQuiz.questions.length).fill(-1));
  }, [id, navigate]);

  // Enable webcam
  useEffect(() => {
    const enableWebcam = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: true, 
          audio: false 
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error("Error accessing webcam:", error);
        toast.error("Unable to access webcam. Please allow camera permissions.");
      }
    };

    if (!showResults) {
      enableWebcam();
    }

    return () => {
      // Cleanup: stop webcam when component unmounts or quiz ends
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [showResults]);

  // Detect tab switching
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !showResults) {
        setTabSwitchCount(prev => prev + 1);
        toast.error("⚠️ Warning: Switching tabs is not allowed during the quiz!");
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [showResults]);

  const handleAnswer = (answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answerIndex;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (answers[currentQuestion] === -1) {
      toast.error("Please select an answer");
      return;
    }

    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      saveQuizResult();
      setShowResults(true);
    }
  };

  const saveQuizResult = () => {
    const score = calculateScore();
    const currentUser = JSON.parse(localStorage.getItem("quizlet_current_user") || "{}");
    
    const result = {
      id: Date.now(),
      quizId: quiz.id,
      quizTitle: quiz.title,
      userId: currentUser.email,
      userName: currentUser.fullName,
      score: score.correct,
      total: score.total,
      percentage: score.percentage,
      completedAt: new Date().toISOString(),
    };

    const results = JSON.parse(localStorage.getItem("quizlet_results") || "[]");
    results.push(result);
    localStorage.setItem("quizlet_results", JSON.stringify(results));
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const calculateScore = () => {
    let correct = 0;
    quiz.questions.forEach((question: any, index: number) => {
      if (answers[index] === question.correctAnswer) {
        correct++;
      }
    });
    return {
      correct,
      total: quiz.questions.length,
      percentage: Math.round((correct / quiz.questions.length) * 100),
    };
  };

  if (!quiz) return null;

  if (showResults) {
    const score = calculateScore();
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Card className="max-w-2xl mx-auto text-center">
            <CardHeader>
              <CardTitle className="text-3xl">Quiz Complete!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-6xl font-bold text-primary">
                {score.percentage}%
              </div>
              <p className="text-xl">
                You got {score.correct} out of {score.total} questions correct
              </p>
              
              <div className="space-y-4 mt-8">
                {quiz.questions.map((question: any, index: number) => (
                  <Card
                    key={index}
                    className={`text-left ${
                      answers[index] === question.correctAnswer
                        ? "border-green-500"
                        : "border-red-500"
                    }`}
                  >
                    <CardContent className="pt-6">
                      <p className="font-semibold mb-2">
                        {index + 1}. {question.question}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Your answer: {question.options[answers[index]]}
                      </p>
                      {answers[index] !== question.correctAnswer && (
                        <p className="text-sm text-green-600">
                          Correct answer: {question.options[question.correctAnswer]}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Button onClick={() => navigate("/dashboard")}>
                Back to Dashboard
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex justify-between items-center mb-4">
            <div className="text-sm text-muted-foreground">
              Question {currentQuestion + 1} of {quiz.questions.length}
            </div>
            {tabSwitchCount > 0 && (
              <div className="text-sm text-destructive font-semibold">
                Tab switches: {tabSwitchCount}
              </div>
            )}
          </div>

          {/* Webcam preview */}
          <Card className="mb-4 overflow-hidden">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Camera className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm font-medium">Proctoring Active</span>
              </div>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-32 object-cover rounded-lg mt-3 bg-muted"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{question.question}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <RadioGroup
                value={answers[currentQuestion]?.toString()}
                onValueChange={(value) => handleAnswer(Number(value))}
              >
                {question.options.map((option: string, index: number) => (
                  <div key={index} className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-accent transition-colors">
                    <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>

              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentQuestion === 0}
                >
                  Previous
                </Button>
                <Button onClick={handleNext}>
                  {currentQuestion === quiz.questions.length - 1
                    ? "Finish"
                    : "Next"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default TakeQuiz;
