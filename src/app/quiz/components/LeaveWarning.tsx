import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import type { Enforcement } from "@/types/quiz";
import { bn, bnDuration } from "@/utils/bn";

interface Props {
  count: number;
  max: number;
  awayMs: number;
  enforcement: Enforcement;
  onClose: () => void;
}

export function LeaveWarning({ count, max, awayMs, enforcement, onClose }: Props) {
  const left = max - count;
  return (
    <Modal label="সতর্কতা" onClose={onClose}>
      <h2 className="text-2xl text-sun-deep">আপনি পরীক্ষার পাতা ছেড়েছিলেন</h2>
      <p className="mt-2 text-ink-2">
        {bnDuration(Math.max(1, Math.round(awayMs / 1000)))} বাইরে ছিলেন, আয়োজকদের কাছে তা রেকর্ড হয়েছে।{" "}
        {enforcement === "submit"
          ? left === 1
            ? "আর একবার ছাড়লে পরীক্ষা তখনই জমা হয়ে যাবে।"
            : `আর ${bn(left)} বার ছাড়লে পরীক্ষা জমা হয়ে যাবে।`
          : "এ কারণে ফলাফল বাতিল হতে পারে।"}{" "}
        সময় চলছে।
      </p>
      <div className="mt-6 flex justify-end">
        <Button onClick={onClose}>পরীক্ষায় ফিরুন</Button>
      </div>
    </Modal>
  );
}
