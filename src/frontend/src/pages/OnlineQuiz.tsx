import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CheckCircle, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Question } from "../backend.d";
import Header from "../components/Header";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAllQuizzes,
  useCreateQuiz,
  useIsAdmin,
  useMyQuizSubmissions,
  useSubmitQuiz,
} from "../hooks/useQueries";
import { nsToDateStr } from "../utils/time";

let questionCounter = 0;
function newQuestionId() {
  questionCounter += 1;
  return `q-${questionCounter}`;
}

interface QuizFormQuestion {
  uid: string;
  text: string;
  options: [string, string, string, string];
  correctAnswer: string;
}

function newQuestion(): QuizFormQuestion {
  return {
    uid: newQuestionId(),
    text: "",
    options: ["", "", "", ""],
    correctAnswer: "",
  };
}

function CreateQuizDialog({ onClose }: { onClose: () => void }) {
  const createQuiz = useCreateQuiz();
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState<QuizFormQuestion[]>([
    newQuestion(),
  ]);

  const addQuestion = () => setQuestions((p) => [...p, newQuestion()]);
  const removeQuestion = (uid: string) =>
    setQuestions((p) => p.filter((q) => q.uid !== uid));
  const updateQuestion = (
    uid: string,
    field: keyof QuizFormQuestion,
    value: any,
  ) =>
    setQuestions((p) =>
      p.map((q) => (q.uid === uid ? { ...q, [field]: value } : q)),
    );
  const updateOption = (uid: string, oIdx: number, value: string) =>
    setQuestions((p) =>
      p.map((q) =>
        q.uid === uid
          ? {
              ...q,
              options: q.options.map((o, j) => (j === oIdx ? value : o)) as [
                string,
                string,
                string,
                string,
              ],
            }
          : q,
      ),
    );

  const handleCreate = () => {
    if (!title.trim()) {
      toast.error("Quiz title required");
      return;
    }
    const qs: Question[] = questions.map((q, i) => ({
      id: BigInt(i + 1),
      text: q.text,
      options: q.options,
      correctAnswer: q.correctAnswer,
    }));
    createQuiz.mutate(
      { title, questions: qs },
      {
        onSuccess: () => {
          toast.success("Quiz created!");
          onClose();
        },
        onError: () => toast.error("Failed to create quiz"),
      },
    );
  };

  return (
    <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
      <div className="space-y-1.5">
        <Label>Quiz Title</Label>
        <Input
          data-ocid="quiz.title.input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Grammar Basics"
        />
      </div>
      {questions.map((q, qi) => (
        <Card key={q.uid} className="border">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Question {qi + 1}</CardTitle>
            {questions.length > 1 && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeQuestion(q.uid)}
                data-ocid={`quiz.remove_question.button.${qi + 1}`}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              data-ocid={`quiz.question.input.${qi + 1}`}
              value={q.text}
              onChange={(e) => updateQuestion(q.uid, "text", e.target.value)}
              placeholder="Question text"
            />
            <div className="space-y-2">
              {q.options.map((opt, oi) => (
                <div
                  key={`${q.uid}-opt-${oi}`}
                  className="flex items-center gap-2"
                >
                  <Input
                    value={opt}
                    onChange={(e) => updateOption(q.uid, oi, e.target.value)}
                    placeholder={`Option ${oi + 1}`}
                    className="flex-1"
                  />
                  <input
                    type="radio"
                    name={`correct-${q.uid}`}
                    checked={q.correctAnswer === opt && opt !== ""}
                    onChange={() => updateQuestion(q.uid, "correctAnswer", opt)}
                    title="Mark as correct"
                    className="h-4 w-4 accent-primary"
                  />
                </div>
              ))}
              <p className="text-xs text-muted-foreground">
                Select the radio button next to the correct answer.
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
      <Button
        variant="outline"
        className="w-full"
        onClick={addQuestion}
        data-ocid="quiz.add_question.button"
      >
        <Plus className="h-4 w-4 mr-1" /> Add Question
      </Button>
      <Button
        className="w-full"
        onClick={handleCreate}
        disabled={createQuiz.isPending}
        data-ocid="quiz.create.button"
      >
        {createQuiz.isPending ? "Creating..." : "Create Quiz"}
      </Button>
    </div>
  );
}

function TakeQuizDialog({ quiz, onClose }: { quiz: any; onClose: () => void }) {
  const submitQuiz = useSubmitQuiz();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [score, setScore] = useState<number | null>(null);

  const handleSubmit = () => {
    const answerPairs: Array<[bigint, string]> = quiz.questions.map(
      (q: Question) => [q.id, answers[q.id.toString()] ?? ""],
    );
    submitQuiz.mutate(
      { quizId: quiz.id, answers: answerPairs },
      {
        onSuccess: (sc) => {
          setScore(Number(sc));
          toast.success(
            `Quiz submitted! Score: ${sc}/${quiz.questions.length}`,
          );
        },
        onError: () => toast.error("Failed to submit quiz"),
      },
    );
  };

  if (score !== null) {
    return (
      <div className="text-center py-8 space-y-4" data-ocid="quiz.result.panel">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
        <h3 className="text-2xl font-bold">Quiz Completed!</h3>
        <p className="text-muted-foreground">You scored</p>
        <p className="text-4xl font-bold text-primary">
          {score} / {quiz.questions.length}
        </p>
        <Button onClick={onClose} data-ocid="quiz.close.button">
          Close
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
      {quiz.questions.map((q: Question, i: number) => (
        <div key={q.id.toString()} className="space-y-2">
          <p className="font-medium text-sm">
            {i + 1}. {q.text}
          </p>
          <RadioGroup
            value={answers[q.id.toString()] ?? ""}
            onValueChange={(v) =>
              setAnswers((p) => ({ ...p, [q.id.toString()]: v }))
            }
          >
            {q.options.map((opt) => (
              <div
                key={`${q.id.toString()}-${opt}`}
                className="flex items-center gap-2"
              >
                <RadioGroupItem
                  value={opt}
                  id={`q${q.id}-${opt}`}
                  data-ocid={`quiz.option.radio.${i + 1}`}
                />
                <Label htmlFor={`q${q.id}-${opt}`} className="cursor-pointer">
                  {opt}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      ))}
      <Button
        className="w-full"
        onClick={handleSubmit}
        disabled={submitQuiz.isPending}
        data-ocid="quiz.submit.button"
      >
        {submitQuiz.isPending ? "Submitting..." : "Submit Quiz"}
      </Button>
    </div>
  );
}

export default function OnlineQuiz() {
  const { data: quizzes = [], isLoading } = useAllQuizzes();
  const { data: mySubmissions = [] } = useMyQuizSubmissions();
  const { data: isAdmin } = useIsAdmin();
  const { identity } = useInternetIdentity();
  const [createOpen, setCreateOpen] = useState(false);
  const [takingQuiz, setTakingQuiz] = useState<any>(null);

  const submittedQuizIds = new Set(
    mySubmissions.map((s: any) => s.quizId.toString()),
  );

  return (
    <div>
      <Header title="Online Quiz" subtitle="Test your English skills" />
      <div className="p-6 space-y-4">
        {isAdmin && (
          <div className="flex justify-end">
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <Button data-ocid="quiz.create.open_modal_button">
                  <Plus className="h-4 w-4 mr-1" /> Create Quiz
                </Button>
              </DialogTrigger>
              <DialogContent
                className="max-w-2xl"
                data-ocid="quiz.create.dialog"
              >
                <DialogHeader>
                  <DialogTitle>Create New Quiz</DialogTitle>
                </DialogHeader>
                <CreateQuizDialog onClose={() => setCreateOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
        )}

        {isLoading ? (
          <div
            data-ocid="quiz.loading_state"
            className="py-8 text-center text-muted-foreground"
          >
            Loading quizzes...
          </div>
        ) : quizzes.length === 0 ? (
          <div
            data-ocid="quiz.empty_state"
            className="py-8 text-center text-muted-foreground"
          >
            No quizzes available yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz, i) => {
              const submitted = submittedQuizIds.has(quiz.id.toString());
              const sub = mySubmissions.find(
                (s: any) => s.quizId.toString() === quiz.id.toString(),
              );
              return (
                <Card
                  key={quiz.id.toString()}
                  data-ocid={`quiz.item.${i + 1}`}
                  className="shadow-card"
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-base">{quiz.title}</CardTitle>
                      {submitted && (
                        <Badge className="bg-green-100 text-green-700 border-0">
                          Completed
                        </Badge>
                      )}
                    </div>
                    <CardDescription>
                      {quiz.questions.length} questions
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {submitted && sub && (
                      <p className="text-sm text-muted-foreground mb-3">
                        Score:{" "}
                        <span className="font-semibold text-primary">
                          {Number(sub.score)}/{quiz.questions.length}
                        </span>
                        {" · "}
                        {nsToDateStr(sub.submittedAt)}
                      </p>
                    )}
                    {identity && !submitted && (
                      <Dialog
                        open={takingQuiz?.id === quiz.id}
                        onOpenChange={(open) => !open && setTakingQuiz(null)}
                      >
                        <DialogTrigger asChild>
                          <Button
                            size="sm"
                            className="w-full"
                            onClick={() => setTakingQuiz(quiz)}
                            data-ocid={`quiz.take.button.${i + 1}`}
                          >
                            Take Quiz
                          </Button>
                        </DialogTrigger>
                        <DialogContent
                          className="max-w-lg"
                          data-ocid="quiz.take.dialog"
                        >
                          <DialogHeader>
                            <DialogTitle>{quiz.title}</DialogTitle>
                          </DialogHeader>
                          <TakeQuizDialog
                            quiz={quiz}
                            onClose={() => setTakingQuiz(null)}
                          />
                        </DialogContent>
                      </Dialog>
                    )}
                    {!identity && (
                      <p className="text-xs text-muted-foreground">
                        Sign in to take this quiz
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {mySubmissions.length > 0 && (
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">My Quiz History</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 text-muted-foreground font-medium">
                      Quiz
                    </th>
                    <th className="text-left p-3 text-muted-foreground font-medium">
                      Score
                    </th>
                    <th className="text-left p-3 text-muted-foreground font-medium">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {mySubmissions.map((s: any, i: number) => {
                    const quizItem = quizzes.find(
                      (q) => q.id.toString() === s.quizId.toString(),
                    );
                    return (
                      <tr
                        key={`${s.quizId.toString()}-${s.submittedAt.toString()}`}
                        data-ocid={`quiz.history.item.${i + 1}`}
                        className="border-b last:border-0"
                      >
                        <td className="p-3">
                          {quizItem?.title ?? "Unknown Quiz"}
                        </td>
                        <td className="p-3 font-semibold text-primary">
                          {Number(s.score)}/{quizItem?.questions.length ?? "?"}
                        </td>
                        <td className="p-3 text-muted-foreground">
                          {nsToDateStr(s.submittedAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
