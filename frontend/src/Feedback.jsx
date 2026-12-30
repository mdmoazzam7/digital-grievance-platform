
import { useState } from "react";
import {
  Star,
  MessageSquare,
  Send,
  CheckCircle2,
  Clock,
  History,
} from "lucide-react";

const STORAGE_KEY = "civicflow_feedback";

export default function Feedback() {
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState("Overall experience");
  const [comments, setComments] = useState("");
  const [message, setMessage] = useState("");
  const [feedbackList, setFeedbackList] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  });

  function handleSubmit(e) {
    e.preventDefault();

    if (!rating) {
      setMessage("Please select a star rating.");
      return;
    }

    if (!comments.trim()) {
      setMessage("Please enter your feedback.");
      return;
    }

    const newFeedback = {
      id: `FDB-${Date.now()}`,
      rating,
      category,
      comments: comments.trim(),
      date: new Date().toLocaleString(),
    };

    const updated = [newFeedback, ...feedbackList];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setFeedbackList(updated);
    setRating(0);
    setCategory("Overall experience");
    setComments("");
    setMessage("Your feedback has been submitted successfully!");
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-8 p-5 md:p-8 xl:p-10">
      <div>
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[2px] text-[#83AFFF]">
          CITIZEN SERVICES / FEEDBACK
        </p>

        <h1 className="text-3xl font-semibold text-white">
          Share Your Feedback
        </h1>

        <p className="mt-3 text-sm text-[#91A3BC]">
          Your feedback helps us improve the grievance resolution experience.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-xl border border-[#2B405E] bg-[#162740] p-6 md:p-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-lg bg-[#1C3150] p-3 text-[#83AFFF]">
              <MessageSquare size={21} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-white">
                Feedback Form
              </h2>
              <p className="mt-1 text-xs text-[#91A3BC]">
                Tell us about your experience.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className="text-xs font-semibold text-[#F4F7FC]">
                Rate your experience
              </label>

              <div className="mt-4 flex gap-3">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`Rate ${value} out of 5`}
                    className="transition hover:scale-110"
                  >
                    <Star
                      size={30}
                      fill={value <= rating ? "#EABF61" : "transparent"}
                      color={value <= rating ? "#EABF61" : "#64748B"}
                    />
                  </button>
                ))}
              </div>

              <p className="mt-2 text-[11px] text-[#91A3BC]">
                {rating ? `${rating} out of 5 selected` : "Select a rating"}
              </p>
            </div>

            <div>
              <label className="mb-3 block text-xs font-semibold text-[#F4F7FC]">
                Feedback category
              </label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-[#2B405E] bg-[#111F34] px-4 py-3 text-sm text-white outline-none focus:border-[#568BFF]"
              >
                <option>Overall experience</option>
                <option>Grievance submission</option>
                <option>Complaint tracking</option>
                <option>Response time</option>
                <option>Resolution quality</option>
                <option>Website usability</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label className="mb-3 block text-xs font-semibold text-[#F4F7FC]">
                Your comments
              </label>

              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows={5}
                maxLength={1000}
                placeholder="Share your suggestions or experience..."
                className="w-full resize-none rounded-lg border border-[#2B405E] bg-[#111F34] px-4 py-3 text-sm text-white outline-none placeholder:text-[#64748B] focus:border-[#568BFF]"
              />

              <p className="mt-2 text-right text-[10px] text-[#91A3BC]">
                {comments.length}/1000 characters
              </p>
            </div>

            {message && (
              <div className="flex items-center gap-2 rounded-lg border border-[#2B405E] bg-[#111F34] p-3 text-xs text-[#83AFFF]">
                <CheckCircle2 size={16} />
                {message}
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#3978E8] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#568BFF]"
            >
              <Send size={16} />
              Submit Feedback
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-[#2B405E] bg-[#162740] p-6 md:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-lg bg-[#1C3150] p-3 text-[#83AFFF]">
              <History size={21} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-white">
                Feedback History
              </h2>
              <p className="mt-1 text-xs text-[#91A3BC]">
                Your previously submitted feedback.
              </p>
            </div>
          </div>

          <div className="mb-6 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-[#2B405E] bg-[#111F34] p-4">
              <p className="text-[10px] text-[#91A3BC]">Total feedback</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {feedbackList.length}
              </p>
            </div>

            <div className="rounded-lg border border-[#2B405E] bg-[#111F34] p-4">
              <p className="text-[10px] text-[#91A3BC]">Average rating</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {feedbackList.length
                  ? (
                      feedbackList.reduce(
                        (sum, item) => sum + item.rating,
                        0
                      ) / feedbackList.length
                    ).toFixed(1)
                  : "—"}
                <span className="ml-1 text-xs text-[#91A3BC]">/ 5</span>
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {feedbackList.length === 0 ? (
              <div className="py-12 text-center">
                <MessageSquare
                  size={30}
                  className="mx-auto text-[#64748B]"
                />

                <p className="mt-4 text-sm font-medium text-white">
                  No feedback submitted yet
                </p>

                <p className="mt-2 text-xs text-[#91A3BC]">
                  Your submitted feedback will appear here.
                </p>
              </div>
            ) : (
              feedbackList.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-[#2B405E] bg-[#111F34] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {item.category}
                      </p>

                      <div className="mt-2 flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={13}
                            fill={star <= item.rating ? "#EABF61" : "transparent"}
                            color={star <= item.rating ? "#EABF61" : "#64748B"}
                          />
                        ))}
                      </div>
                    </div>

                    <span className="rounded-md bg-[#1C3150] px-2 py-1 text-[10px] text-[#83AFFF]">
                      Submitted
                    </span>
                  </div>

                  <p className="mt-4 break-words text-xs leading-6 text-[#B2C0D4]">
                    {item.comments}
                  </p>

                  <div className="mt-4 flex items-center gap-2 border-t border-[#2B405E] pt-3 text-[10px] text-[#91A3BC]">
                    <Clock size={12} />
                    {item.date}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <p className="border-t border-[#2B405E] pt-5 text-[10px] text-[#91A3BC]">
        CivicFlow · Citizen Feedback Module
      </p>
    </div>
  );
}
