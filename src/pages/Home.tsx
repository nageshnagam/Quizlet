import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import { MessageCircleQuestion, CheckCircle, AlertCircle } from "lucide-react";

const Home = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto">
          <div className="flex justify-center gap-8 mb-8 animate-float">
            <div className="bg-amber-400 p-6 rounded-2xl shadow-lg transform rotate-6">
              <MessageCircleQuestion className="h-12 w-12 text-white" />
            </div>
            <div className="bg-cyan-400 p-6 rounded-2xl shadow-lg transform -rotate-6">
              <CheckCircle className="h-12 w-12 text-white" />
            </div>
            <div className="bg-red-400 p-6 rounded-2xl shadow-lg transform rotate-3">
              <AlertCircle className="h-12 w-12 text-white" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
            Learn Smarter with Quizlet.
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8">
            Join millions of students using Quizlet to study, practice and master what they are learning.
          </p>
          
          <Link to="/register">
            <Button size="lg" className="text-lg px-8 py-6 shadow-lg hover:shadow-xl transition-all">
              Get Started
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <MessageCircleQuestion className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Create Quizzes</h3>
            <p className="text-muted-foreground">
              Build custom quizzes with multiple choice questions to test your knowledge.
            </p>
          </div>

          <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <CheckCircle className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Practice & Learn</h3>
            <p className="text-muted-foreground">
              Take quizzes at your own pace and get instant feedback on your answers.
            </p>
          </div>

          <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <AlertCircle className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Track Progress</h3>
            <p className="text-muted-foreground">
              Monitor your performance and see your improvement over time.
            </p>
          </div>
        </div>
      </main>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default Home;
