import { LETTERS } from "@/components/shared/OptionList";
import type { ExamQuestion } from "@/types/quiz";
import { bn } from "@/utils/bn";

interface Props {
  questions: ExamQuestion[];
  answers: Record<number, number>;
  onOpen: (index: number) => void;
}

/** Every question with the chosen answer, shown once before handing in. Pressing a row goes back to that question. */
export function ReviewAnswers({ questions, answers, onOpen }: Props) {
  return (
    <ol className="mt-6 border-t border-line">
      {questions.map((question, index) => {
        const choice = answers[question.id];
        return (
          <li key={question.id} className="border-b border-line">
            <button
              type="button" onClick={() => onOpen(index)}
              className="grid w-full grid-cols-[28px_1fr_auto] items-baseline gap-x-3 rounded py-4 text-left transition-colors duration-150 hover:bg-flag/5"
            >
              <span className="text-ink-2">{bn(index + 1)}</span>
              <span>
                <span className="block text-ink-2">{question.text}</span>
                {choice === undefined ? (
                  <span className="mt-1 block text-lg font-semibold text-sun-deep">উত্তর দেননি</span>
                ) : (
                  <span className="mt-1 block text-lg font-semibold">
                    {LETTERS[choice]}. {question.options[choice]}
                  </span>
                )}
              </span>
              <span className="text-flag underline underline-offset-4">{choice === undefined ? "উত্তর দিন" : "বদলান"}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
