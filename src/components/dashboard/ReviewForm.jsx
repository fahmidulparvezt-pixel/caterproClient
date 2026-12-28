"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

function Stars({ value, onSelect }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onSelect}
          onClick={() => onSelect?.(n)}
          aria-label={`${n} star`}
          aria-pressed={value === n}
        >
          <Star className={`size-6 ${n <= value ? "fill-primary text-primary" : "text-muted-foreground"}`} />
        </button>
      ))}
    </div>
  );
}

export default function ReviewForm({ bookingId }) {
  const [state, setState] = useState(null); // { completed, review }
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      api(`/api/bookings/${bookingId}`, { auth: true }),
      api(`/api/reviews/booking/${bookingId}`, { auth: true }),
    ])
      .then(([booking, review]) =>
        setState({ completed: booking.data.status === "completed", review: review.data })
      )
      .catch((e) => toast.error(e.message));
  }, [bookingId]);

  if (!state?.completed) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (comment.trim().length < 5) {
      toast.error("Please write at least 5 characters");
      return;
    }
    setSaving(true);
    try {
      const res = await api(`/api/reviews/${bookingId}`, {
        method: "POST",
        auth: true,
        body: { rating, comment: comment.trim() },
      });
      setState({ completed: true, review: res.data });
      toast.success("Thank you for your review");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  }

  if (state.review) {
    return (
      <section className="space-y-2 rounded-xl border bg-card p-5">
        <h2 className="font-serif text-xl font-bold">Your review</h2>
        <Stars value={state.review.rating} />
        <p className="break-words text-sm text-muted-foreground">{state.review.comment}</p>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border bg-card p-5">
      <h2 className="font-serif text-xl font-bold">Rate this service</h2>
      <Stars value={rating} onSelect={setRating} />
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        maxLength={500}
        aria-label="Your review"
        placeholder="How was the food and service?"
        className="w-full rounded-md border bg-background px-3 py-2 text-sm"
      />
      <Button type="submit" disabled={saving}>
        {saving ? "Submitting..." : "Submit review"}
      </Button>
    </form>
  );
}