import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { bn } from "@/utils/bn";

interface Props {
  timeUp: boolean;
  unanswered: number;
  submitting: boolean;
  failed: boolean;
  onCancel: () => void;
  onSubmit: () => void;
}

export function SubmitDialog({ timeUp, unanswered, submitting, failed, onCancel, onSubmit }: Props) {
  return (
    <Modal label="পরীক্ষা জমা" onClose={() => !timeUp && !submitting && onCancel()}>
      <h2 className="text-2xl">{timeUp ? "সময় শেষ" : "পরীক্ষা জমা দেবেন?"}</h2>
      <p className="mt-2 text-ink-2" role={failed ? "alert" : undefined}>
        {failed
          ? "জমা দেওয়া যায়নি। সংরক্ষিত উত্তরগুলো নিরাপদ আছে। সংযোগ দেখে আবার চেষ্টা করুন।"
          : timeUp
            ? "আপনার উত্তর জমা হচ্ছে, পাতাটি বন্ধ করবেন না।"
            : unanswered
              ? `${bn(unanswered)}টি প্রশ্নের উত্তর এখনো বাকি। জমা দিলে আর বদলানো যাবে না।`
              : "সব প্রশ্নের উত্তর দিয়েছেন। জমা দিলে আর বদলানো যাবে না।"}
      </p>
      {(!timeUp || failed) && (
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          {!timeUp && (
            <Button variant="outline" onClick={onCancel} disabled={submitting}>
              পরীক্ষায় ফিরুন
            </Button>
          )}
          <Button variant="danger" onClick={onSubmit} disabled={submitting}>
            {submitting ? "জমা হচ্ছে…" : failed ? "আবার জমা দিন" : "জমা দিন"}
          </Button>
        </div>
      )}
    </Modal>
  );
}
